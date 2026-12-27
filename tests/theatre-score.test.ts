import { describe, expect, test } from "bun:test";
import {
  THEATRE_SCORES,
  actorReply,
  callActor,
  endingKey,
  initialStage,
  leaveActor,
} from "../src/donor/edition-of-one/theatreScore";

for (const person of ["marina", "andrey"] as const) {
  const score = THEATRE_SCORES[person];
  const [first, second, third] = score.actors;
  if (!first || !second || !third) throw new Error("Three actors required");
  describe(person, () => {
    test("a first call gives the entrance and reversed calls change the connection", () => {
      expect(actorReply(score, callActor(initialStage(), first.id))).toBe(first.entrance);
      expect(actorReply(score, callActor(callActor(initialStage(), first.id), second.id))).toBe(
        second.replies[first.id],
      );
      expect(actorReply(score, callActor(callActor(initialStage(), second.id), first.id))).toBe(
        first.replies[second.id],
      );
    });
    test("a departure takes priority over the previous call and cannot be called back silently", () => {
      const gone = leaveActor(callActor(initialStage(), first.id));
      expect(actorReply(score, callActor(gone, second.id))).toBe(second.absences[first.id]);
      expect(callActor(gone, first.id)).toEqual(gone);
    });
    test("endings distinguish no calls, all present, partial absence and all absent", () => {
      expect(endingKey(score, initialStage())).toBe("untouched");
      let state = callActor(initialStage(), first.id);
      expect(endingKey(score, state)).toBe("present");
      state = leaveActor(state);
      expect(endingKey(score, state)).toBe("partial");
      state = leaveActor(callActor(state, second.id));
      state = leaveActor(callActor(state, third.id));
      expect(endingKey(score, state)).toBe("empty");
    });
    test("recalling a present actor never duplicates the order", () => {
      const state = callActor(callActor(initialStage(), first.id), first.id);
      expect(state.order).toEqual([first.id]);
      expect(state.departed).toEqual([]);
    });
  });
}
