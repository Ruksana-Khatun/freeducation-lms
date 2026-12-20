import test from "node:test";
import assert from "node:assert/strict";
import { getCompletion } from "../utils/courseCompletion.js";

const course = {
  lectures: [{ _id: "one" }, { _id: "two" }, { _id: "three" }, { _id: "four" }],
};

test("a course without saved progress is not eligible", () => {
  assert.deepEqual(getCompletion(course, null), {
    completedCount: 0, totalLessons: 4, percentage: 0, requiredPercentage: 100, eligible: false,
  });
});

test("only distinct lessons belonging to the course count", () => {
  const result = getCompletion(course, { completedLectureIds: ["one", "one", "removed", "two"] });
  assert.equal(result.completedCount, 2);
  assert.equal(result.percentage, 50);
  assert.equal(result.eligible, false);
});

test("eligibility follows the configured completion requirement", () => {
  const result = getCompletion({ ...course, certificateCompletionPercentage: 75 }, {
    completedLectureIds: ["one", "two", "three"],
  });
  assert.equal(result.percentage, 75);
  assert.equal(result.eligible, true);
});

test("an empty course is not eligible", () => {
  const result = getCompletion({ lectures: [], certificateCompletionPercentage: 1 }, null);
  assert.equal(result.percentage, 0);
  assert.equal(result.eligible, false);
});

test("all lessons meet the default requirement", () => {
  const result = getCompletion(course, { completedLectureIds: ["one", "two", "three", "four"] });
  assert.equal(result.percentage, 100);
  assert.equal(result.eligible, true);
});
