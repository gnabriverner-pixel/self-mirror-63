import { describe, expect, test } from "bun:test";
import {
  EDITIONS,
  DIRECTIONS,
  STRUCTURE,
  normalizeEditionSearch,
  workHref,
} from "../src/donor/edition-of-one/edition";
import { composeRelief } from "../src/donor/personal-relief/personalReliefComposition";

describe("Edition of One isolation and authored individuality", () => {
  test("all six works share the exact same manually assigned structural basis", () => {
    const expected = [6, 8, 5, 1, 9];
    expect(STRUCTURE.map((p) => p.archetype)).toEqual(expected);
    const before = JSON.stringify(STRUCTURE);
    for (const direction of DIRECTIONS)
      for (const person of ["marina", "andrey"] as const) {
        expect(composeRelief(STRUCTURE)).toEqual(composeRelief(STRUCTURE.map((p) => ({ ...p }))));
        expect(workHref(direction, person)).toContain("view=work");
      }
    expect(JSON.stringify(STRUCTURE)).toBe(before);
  });
  test("personal staging is grounded in different concrete memories, not names or random hashes", () => {
    expect(EDITIONS.marina.score[0]?.aperture).toBe("open-edge");
    expect(EDITIONS.andrey.score[0]?.aperture).toBe("gathered-light");
    expect(EDITIONS.marina.paragraphs.join(" ")).toContain("железная шайба");
    expect(EDITIONS.andrey.paragraphs.join(" ")).toContain("четыре миллиметра");
    expect(EDITIONS.marina.voices.map((v) => v.name)).toEqual([
      "Занавеска",
      "Железная шайба",
      "Соседка со стулом",
    ]);
    expect(EDITIONS.andrey.voices.map((v) => v.name)).toEqual([
      "Лампа на гвозде",
      "Короткая ножка",
      "Женщина с первого этажа",
    ]);
  });
  test("invalid URL values cannot produce a blank work or unknown stage", () => {
    expect(
      normalizeEditionSearch({
        direction: "unknown",
        person: "nobody",
        step: "oops",
        width: "999",
        view: "other",
      }),
    ).toMatchObject({ direction: "gipsoteca", person: "marina", step: 0, width: 390, view: "lab" });
    expect(normalizeEditionSearch({ step: 99 }).step).toBe(7);
    expect(normalizeEditionSearch({ step: -8 }).step).toBe(0);
  });
  test("structure-only and nameless views are explicit and six links stay distinct", () => {
    const links = DIRECTIONS.flatMap((d) => [workHref(d, "marina"), workHref(d, "andrey")]);
    expect(new Set(links).size).toBe(6);
    expect(normalizeEditionSearch({ structure: "only", nameless: "yes" })).toMatchObject({
      structure: true,
      nameless: true,
    });
  });
});
