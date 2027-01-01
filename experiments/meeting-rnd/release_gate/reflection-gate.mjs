// Research contract only. Checks structural grounding, not semantic truth or safety.
export function validateReflection(chart, scene, allowedSources) {
  const errors=[];
  const expectedKeys=['chu','chv','chd','chr','chi'];
  const ps=chart?.positions;
  if(!Array.isArray(ps)||ps.length!==5||ps.some((p,i)=>p.key!==expectedKeys[i]||!Array.isArray(p.chain)||!p.chain.length||!p.chain.every(Number.isInteger)))errors.push('chart_contract');
  const claims=scene?.code?.claims;
  if(!Array.isArray(claims)||!claims.length){errors.push('claims_missing');return errors;}
  const ids=new Set();
  for(const c of claims){
    if(typeof c.id!=='string'||!c.id||ids.has(c.id))errors.push('claim_id'); ids.add(c.id);
    const position=ps?.find(p=>p.key===c.position);
    if(!position||c.raw!==position.chain[0])errors.push('claim_position');
    const allowed=allowedSources?.[c.source];
    if(!allowed||allowed.class!==c.class||allowed.position!==c.position||allowed.raw!==c.raw)errors.push('source_contract');
    if(typeof c.text!=='string'||!c.text.trim())errors.push('empty_claim');
  }
  const m=scene?.meeting;
  if(!m||!['possible','no_link'].includes(m.status)||!Array.isArray(m.links)){errors.push('meeting_contract');return errors;}
  if(m.status==='no_link'&&m.links.length)errors.push('forced_link');
  if(m.status==='possible'&&!m.links.length)errors.push('ungrounded_link');
  const linked=new Set();
  for(const l of m.links){
    const answer=scene.answers?.[l.answer];
    if(!ids.has(l.claim_id))errors.push('unknown_claim');
    if(typeof answer!=='string'||typeof l.quote!=='string'||l.quote.trim().length<4||!answer.includes(l.quote))errors.push('quote_not_in_answer');
    if(typeof l.reason!=='string'||!l.reason.trim())errors.push('missing_reason');
    const key=JSON.stringify([l.claim_id,l.answer,l.quote]);if(linked.has(key))errors.push('duplicate_link');linked.add(key);
  }
  for(const f of ['title','text','alternative','practice','marker','avoid','question'])if(typeof m[f]!=='string'||!m[f].trim())errors.push('missing_'+f);
  return errors;
}
