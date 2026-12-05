#!/usr/bin/env python3
"""Offline, synthetic-only audit of the five number chains. No API or deploy.
Reference: archived project protocol v1.4; a mismatch is a version conflict,
not permission to change the protected engine. Python 3.10+.
"""
from __future__ import annotations
import argparse
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
from collections import Counter

KEYS = ('chu', 'chv', 'chd', 'chr', 'chi')
ENGINE_KEYS = dict(zip(KEYS, ('mind','expression','action','realization','outcome')))
FIXTURES = Path(__file__).resolve().parent / 'canonical-fixtures.json'


def load_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError('Module could not be loaded')
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def audit(cases, calculate):
    counts = Counter({k:0 for k in KEYS})
    root_counts = Counter({k:0 for k in KEYS})
    errors = []
    for i, case in enumerate(cases):
        actual = calculate(case['date'])
        expected = {p['key']: p['chain'] for p in case['positions']}
        if tuple(expected) != KEYS or len(expected) != 5:
            raise ValueError('Malformed fixture')
        for key in KEYS:
            got, want = actual.get(key), expected[key]
            if got != want:
                counts[key] += 1
                if not isinstance(got, list) or not got or got[-1] != want[-1]:
                    root_counts[key] += 1
                # No dates in evidence receipts, even for synthetic fixtures.
                errors.append({'fixture_index': i, 'position': key, 'expected': want, 'actual': got})
    return {'cases':len(cases),'checks':len(cases)*5,'chain_mismatches':sum(counts.values()),
            'by_position':dict(counts),'root_mismatches':dict(root_counts),'examples':errors[:5]}


def check_checkout(repo: Path, sha: str):
    def git(*args):
        return subprocess.check_output(['git','-C',str(repo),*args], text=True).strip()
    if git('rev-parse','HEAD') != sha:
        raise RuntimeError('Checkout SHA differs from requested SHA')
    if git('status','--porcelain','--untracked-files=all'):
        raise RuntimeError('Checkout is not clean')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--fixtures',type=Path,default=FIXTURES)
    group = p.add_mutually_exclusive_group(required=True)
    group.add_argument('--archive-reference',type=Path,help='Test the audit against the original local archive calculator, not the product')
    group.add_argument('--repo',type=Path,help='Clean local DCS checkout, offline only')
    p.add_argument('--expected-sha')
    p.add_argument('--v41',action='store_true',help='Explicitly test use_v41=True; not a claim of live routing')
    p.add_argument('--self-test-negative',action='store_true',help='Inject one known mismatch to test the audit itself (archive only)')
    args=p.parse_args()
    data=json.loads(args.fixtures.read_text(encoding='utf-8'))
    cases=data['cases']
    if len(cases)!=100 or len({c['date'] for c in cases})!=100:
        raise RuntimeError('Expected 100 unique synthetic fixtures')
    if args.archive_reference:
        import hashlib
        path=args.archive_reference.resolve()
        if hashlib.sha256(path.read_bytes()).hexdigest()!=data['source_sha256']:
            raise RuntimeError('Archive hash does not match fixture provenance')
        mod=load_module(path,'archive_oracle')
        def calculate(d):
            profile=mod.profile(d)
            result={k:mod.chain(profile[k]) for k in KEYS}
            if args.self_test_negative and d==cases[0]['date']:
                result['chv']=[9]
            return result
        mode='archive-oracle-negative-control' if args.self_test_negative else 'archive-oracle'
    else:
        if not args.expected_sha or args.self_test_negative:
            p.error('--repo requires --expected-sha and prohibits --self-test-negative')
        repo=args.repo.resolve()
        check_checkout(repo,args.expected_sha)
        os.chdir(repo)
        sys.path.insert(0,str(repo))
        sys.dont_write_bytecode=True
        mod=load_module(repo/'engine.py','dcs_audit_engine')
        def calculate(d):
            y,m,day=d.split('-')
            result=mod.full_analysis(f'{day}.{m}.{y}',current_year=2026,current_month=12,use_v41=args.v41)
            return {k:result.get(v,{}).get('history') for k,v in ENGINE_KEYS.items()}
        mode='dcs-v41' if args.v41 else 'dcs-default'
    result=audit(cases,calculate)
    result.update({'mode':mode,'checkout_sha':args.expected_sha if args.repo else None,'reference_sha256':data['source_sha256'],
                   'status':'PASS' if result['chain_mismatches']==0 else 'PARITY_CONFLICT'})
    print(json.dumps(result,ensure_ascii=False,indent=2))
    return 1 if result['chain_mismatches'] else 0

if __name__=='__main__':
    raise SystemExit(main())
