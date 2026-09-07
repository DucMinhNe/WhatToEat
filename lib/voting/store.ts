import { ActivityLog, type ActivityEntry, type Clock } from "../activity-log/index.ts";
import { VotingEngine, type Ballot, type VotingResult } from "./index.ts";

class SystemClock implements Clock {
  now(): number {
    return Date.now();
  }
}

export const sharedClock = new SystemClock();
export const sharedActivityLog = new ActivityLog(sharedClock);
export const sharedVotingEngine = new VotingEngine(sharedActivityLog);

export type { ActivityEntry, Ballot, VotingResult };
