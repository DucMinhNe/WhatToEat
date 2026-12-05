import { ActivityLog } from "../activity-log/index.ts";

export interface Ballot {
  voter: string;
  rankedDishIds: string[];
}

export interface VotingResult {
  winnerDishId: string;
  scores: Record<string, number>;
  firstPlaceVotes: Record<string, number>;
  explanation: string;
}

export class VotingEngine {
  activityLog?: ActivityLog;

  constructor(activityLog?: ActivityLog) {
    this.activityLog = activityLog;
  }

  computeWinner(ballots: Ballot[], candidates: string[]): VotingResult {
    if (!candidates || candidates.length === 0) {
      return {
        winnerDishId: "",
        scores: {},
        firstPlaceVotes: {},
        explanation: "No candidates provided for voting."
      };
    }

    const uniqueCandidates = Array.from(new Set(candidates));

    if (!ballots || ballots.length === 0) {
      return {
        winnerDishId: uniqueCandidates[0],
        scores: Object.fromEntries(uniqueCandidates.map((c) => [c, 0])),
        firstPlaceVotes: Object.fromEntries(uniqueCandidates.map((c) => [c, 0])),
        explanation: "No ballots cast. Defaulted to first candidate."
      };
    }

    const n = uniqueCandidates.length;
    const scores: Record<string, number> = {};
    const firstPlaceVotes: Record<string, number> = {};

    for (const c of uniqueCandidates) {
      scores[c] = 0;
      firstPlaceVotes[c] = 0;
    }

    for (const ballot of ballots) {
      const seen = new Set<string>();
      const validRanked: string[] = [];
      for (const dishId of ballot.rankedDishIds) {
        if (scores[dishId] !== undefined && !seen.has(dishId)) {
          seen.add(dishId);
          validRanked.push(dishId);
        }
      }

      if (this.activityLog) {
        this.activityLog.record(ballot.voter, "submit_ballot", {
          rankedCount: validRanked.length,
          topChoice: validRanked[0]
        });
      }

      validRanked.forEach((dishId, rankIdx) => {
        const points = n - rankIdx;
        scores[dishId] += points > 0 ? points : 0;
        if (rankIdx === 0) {
          firstPlaceVotes[dishId] += 1;
        }
      });
    }

    // Sort candidates by score descending, then first-place votes descending
    const ranked = [...uniqueCandidates].sort((a, b) => {
      const diff = (scores[b] ?? 0) - (scores[a] ?? 0);
      if (diff !== 0) return diff;
      return (firstPlaceVotes[b] ?? 0) - (firstPlaceVotes[a] ?? 0);
    });

    const winner = ranked[0];
    const runnerUp = ranked[1];

    let explanation = "";
    if (runnerUp) {
      const winnerPts = scores[winner] ?? 0;
      const runnerUpPts = scores[runnerUp] ?? 0;
      const firsts = firstPlaceVotes[winner] ?? 0;
      const margin = winnerPts - runnerUpPts;

      if (margin > 0) {
        explanation = `${winner} won with ${winnerPts} points (${firsts} first-place votes), topping ${runnerUp} by ${margin} points.`;
      } else {
        explanation = `${winner} won via tie-breaker (${winnerPts} points, ${firsts} first-place votes) over ${runnerUp}.`;
      }
    } else {
      explanation = `${winner} won uncontested with ${scores[winner]} points.`;
    }

    if (this.activityLog) {
      this.activityLog.record("system", "pick_winner", {
        winner,
        winnerPoints: scores[winner],
        explanation
      });
    }

    return {
      winnerDishId: winner,
      scores,
      firstPlaceVotes,
      explanation
    };
  }
}
