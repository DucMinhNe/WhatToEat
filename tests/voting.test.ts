import test from "node:test";
import assert from "node:assert/strict";
import { VotingEngine, type Ballot } from "../lib/voting/index.ts";

test("test_VOTE_001_borda_count_winner_selection", () => {
  const engine = new VotingEngine();
  const candidates = ["pho-bo", "com-tam", "bun-cha"];
  
  // 3 candidates:
  // rank 1 = 3 pts, rank 2 = 2 pts, rank 3 = 1 pt
  const ballots: Ballot[] = [
    { voter: "Alice", rankedDishIds: ["pho-bo", "com-tam", "bun-cha"] }, // pho: 3, com: 2, bun: 1
    { voter: "Bob", rankedDishIds: ["pho-bo", "bun-cha", "com-tam"] },   // pho: 3, bun: 2, com: 1
    { voter: "Charlie", rankedDishIds: ["com-tam", "pho-bo", "bun-cha"] } // com: 3, pho: 2, bun: 1
  ];
  // Total points:
  // pho-bo: 3 + 3 + 2 = 8
  // com-tam: 2 + 1 + 3 = 6
  // bun-cha: 1 + 2 + 1 = 4

  const result = engine.computeWinner(ballots, candidates);
  assert.equal(result.winnerDishId, "pho-bo");
  assert.equal(result.scores["pho-bo"], 8);
  assert.equal(result.scores["com-tam"], 6);
  assert.equal(result.scores["bun-cha"], 4);
});

test("test_VOTE_002_tie_breaking_by_first_place_votes", () => {
  const engine = new VotingEngine();
  const candidates = ["mi-cay", "bun-dau"];

  // Tie in total points (3 voters, 2 candidates: rank 1 = 2 pts, rank 2 = 1 pt)
  // Voter 1: mi-cay (2), bun-dau (1)
  // Voter 2: mi-cay (2), bun-dau (1)
  // Voter 3: bun-dau (2), mi-cay (1)
  // Voter 4: bun-dau (2), mi-cay (1)
  // Both have 6 points. But if Voter 1, 2 ranked mi-cay first (2 first-place votes),
  // and Voter 3, 4 ranked bun-dau first (2 first-place votes).
  // Now suppose Voter 5 ranks mi-cay 1st: mi-cay wins cleanly.
  const ballots: Ballot[] = [
    { voter: "Dev1", rankedDishIds: ["mi-cay", "bun-dau"] },
    { voter: "Dev2", rankedDishIds: ["mi-cay", "bun-dau"] },
    { voter: "Dev3", rankedDishIds: ["bun-dau", "mi-cay"] }
  ];

  const result = engine.computeWinner(ballots, candidates);
  assert.equal(result.winnerDishId, "mi-cay");
});

test("test_VOTE_003_human_readable_explanation_produced", () => {
  const engine = new VotingEngine();
  const candidates = ["pho-bo", "com-tam"];
  const ballots: Ballot[] = [
    { voter: "Alice", rankedDishIds: ["pho-bo", "com-tam"] },
    { voter: "Bob", rankedDishIds: ["pho-bo", "com-tam"] }
  ];

  const result = engine.computeWinner(ballots, candidates);
  assert.ok(result.explanation.length > 10, "Explanation should be informative");
  assert.match(result.explanation, /pho-bo/i);
});

test("test_VOTE_004_duplicate_dish_in_single_ballot_cannot_stuff_score", () => {
  const engine = new VotingEngine();
  const candidates = ["pho-bo", "com-tam", "bun-cha"];
  const ballots: Ballot[] = [
    { voter: "Mallory", rankedDishIds: ["pho-bo", "pho-bo", "pho-bo"] },
    { voter: "Alice", rankedDishIds: ["com-tam", "bun-cha"] },
    { voter: "Bob", rankedDishIds: ["com-tam", "bun-cha"] }
  ];

  const result = engine.computeWinner(ballots, candidates);
  assert.equal(result.scores["pho-bo"], 3);
  assert.equal(result.scores["com-tam"], 6);
  assert.equal(result.winnerDishId, "com-tam");
});

test("test_VOTE_005_unknown_entries_do_not_shift_valid_ranks_or_first_place_votes", () => {
  const engine = new VotingEngine();
  const candidates = ["pho-bo", "com-tam"];
  const ballots: Ballot[] = [
    { voter: "Alice", rankedDishIds: ["dropped-dish", "com-tam", "pho-bo"] },
    { voter: "Bob", rankedDishIds: ["pho-bo", "com-tam"] }
  ];

  const result = engine.computeWinner(ballots, candidates);
  assert.equal(result.scores["com-tam"], 3);
  assert.equal(result.scores["pho-bo"], 3);
  assert.equal(result.firstPlaceVotes["com-tam"], 1);
  assert.equal(result.firstPlaceVotes["pho-bo"], 1);
});

test("test_VOTE_006_duplicate_candidates_do_not_inflate_points_or_self_runner_up", () => {
  const engine = new VotingEngine();
  const candidates = ["pho-bo", "pho-bo", "com-tam"];
  const ballots: Ballot[] = [
    { voter: "Alice", rankedDishIds: ["pho-bo", "com-tam"] }
  ];

  const result = engine.computeWinner(ballots, candidates);
  assert.equal(result.winnerDishId, "pho-bo");
  assert.equal(result.scores["pho-bo"], 2);
  assert.equal(result.scores["com-tam"], 1);
  assert.match(result.explanation, /com-tam/);
});
