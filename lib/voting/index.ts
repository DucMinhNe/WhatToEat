import { ActivityLog } from "../activity-log/index.ts";

export interface Ballot {
  voter: string;
  rankedDishIds: string[];
}

export interface VotingResult {
  winnerDishId: string;
  scores: Record<string, number>;
  explanation: string;
}

export class VotingEngine {
  activityLog?: ActivityLog;

  constructor(activityLog?: ActivityLog) {
    this.activityLog = activityLog;
  }

  computeWinner(ballots: Ballot[], candidates: string[]): VotingResult {
    // Stub for TDD Red Phase: returns empty dummy result
    return {
      winnerDishId: "",
      scores: {},
      explanation: ""
    };
  }
}
