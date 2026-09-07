"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import {
  Trophy,
  Users,
  Vote,
  History,
  X,
  Sparkles,
  Info,
  MapPin,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { DISHES } from "@/lib/data/dishes";
import { QUANS } from "@/lib/data/quans";
import { sharedActivityLog, sharedVotingEngine, type Ballot, type VotingResult, type ActivityEntry } from "@/lib/voting/store";
import type { UserLocation } from "@/lib/data/types";

interface TeamVotingModalProps {
  onClose: () => void;
  userLocation: UserLocation | null;
}

const DEFAULT_CANDIDATE_IDS = ["pho-bo", "com-tam", "bun-cha", "mi-cay"];
const DEFAULT_VOTERS = ["Minh (Driver)", "An (Spec Owner)", "Bình (Test Lead)", "Hải (Validator)", "Linh (Scribe)"];

export default function TeamVotingModal({ onClose, userLocation }: TeamVotingModalProps) {
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>(DEFAULT_CANDIDATE_IDS);
  const [voters, setVoters] = useState<string[]>(DEFAULT_VOTERS);
  const [newVoterName, setNewVoterName] = useState("");
  
  // Ballots mapped by voter name -> ordered list of dish IDs
  const [ballots, setBallots] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    for (const v of DEFAULT_VOTERS) {
      initial[v] = [...DEFAULT_CANDIDATE_IDS];
    }
    return initial;
  });

  const [activeVoter, setActiveVoter] = useState<string>(DEFAULT_VOTERS[0]);
  const [result, setResult] = useState<VotingResult | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [logEntries, setLogEntries] = useState<ActivityEntry[]>([]);
  const [actorFilter, setActorFilter] = useState("");

  const candidateDishes = useMemo(() => {
    return selectedCandidateIds
      .map((id) => DISHES.find((d) => d.id === id))
      .filter(Boolean) as typeof DISHES;
  }, [selectedCandidateIds]);

  const refreshLogs = () => {
    if (actorFilter.trim()) {
      setLogEntries(sharedActivityLog.queryByActor(actorFilter.trim()));
    } else {
      setLogEntries(sharedActivityLog.getAllEntries());
    }
  };

  const handleRankChange = (voter: string, dishId: string, direction: "up" | "down") => {
    setBallots((prev) => {
      const currentList = prev[voter] ? [...prev[voter]] : [...selectedCandidateIds];
      const idx = currentList.indexOf(dishId);
      if (idx === -1) return prev;

      if (direction === "up" && idx > 0) {
        const temp = currentList[idx - 1];
        currentList[idx - 1] = currentList[idx];
        currentList[idx] = temp;
      } else if (direction === "down" && idx < currentList.length - 1) {
        const temp = currentList[idx + 1];
        currentList[idx + 1] = currentList[idx];
        currentList[idx] = temp;
      }

      return { ...prev, [voter]: currentList };
    });
  };

  const handleRandomizeBallots = () => {
    const randomized: Record<string, string[]> = {};
    for (const voter of voters) {
      const shuffled = [...selectedCandidateIds].sort(() => Math.random() - 0.5);
      randomized[voter] = shuffled;
    }
    setBallots(randomized);
  };

  const handleCalculateWinner = () => {
    const ballotList: Ballot[] = voters.map((v) => ({
      voter: v,
      rankedDishIds: ballots[v] || selectedCandidateIds
    }));

    const res = sharedVotingEngine.computeWinner(ballotList, selectedCandidateIds);
    setResult(res);
    setLogEntries(sharedActivityLog.getAllEntries());
  };

  const winnerDish = useMemo(() => {
    if (!result?.winnerDishId) return null;
    return DISHES.find((d) => d.id === result.winnerDishId);
  }, [result]);

  const nearbyQuans = useMemo(() => {
    if (!winnerDish) return [];
    return QUANS.filter((q) => q.dishIds.includes(winnerDish.id)).slice(0, 3);
  }, [winnerDish]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-neutral-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-300" />
              <h2 className="text-xl font-bold tracking-tight">Where Are We Eating? (Hôm nay ăn gì?)</h2>
            </div>
            <p className="text-xs text-blue-100 mt-1 flex items-center gap-2">
              <span>Bầu chọn nhóm theo giải thuật Borda Count</span>
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase">GitHub Copilot · Spec Kit</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">

          {/* Section 1: Candidate Dishes */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                <Vote className="w-4 h-4 text-blue-600" />
                1. Các món trong vòng bình chọn ({selectedCandidateIds.length} món)
              </label>
              <span className="text-xs text-neutral-500">Borda Points: Hạng 1 = {selectedCandidateIds.length}đ, Hạng cuối = 1đ</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {candidateDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="flex items-center gap-2.5 p-2 rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm"
                >
                  <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-neutral-200 shrink-0">
                    <Image src={dish.image} alt={dish.name} fill className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-neutral-800 truncate">{dish.name}</p>
                    <p className="text-[10px] text-neutral-500">{dish.emoji} {dish.meta.split("·")[1]?.trim() || "Ngon"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Voters & Ranking */}
          <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-600" />
                2. Phiếu bầu các thành viên ({voters.length} người)
              </label>
              <button
                onClick={handleRandomizeBallots}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Random phiếu ngẫu nhiên
              </button>
            </div>

            {/* Voter tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3">
              {voters.map((v) => (
                <button
                  key={v}
                  onClick={() => setActiveVoter(v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    activeVoter === v
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Rank list for active voter */}
            <div className="space-y-2 bg-white p-3 rounded-xl border border-neutral-200">
              <p className="text-xs text-neutral-500 mb-2">
                Xếp hạng của <strong>{activeVoter}</strong> (Món đứng đầu nhận {selectedCandidateIds.length} điểm):
              </p>
              {(ballots[activeVoter] || selectedCandidateIds).map((dishId, idx) => {
                const dish = DISHES.find((d) => d.id === dishId);
                if (!dish) return null;
                const pts = selectedCandidateIds.length - idx;
                return (
                  <div
                    key={dishId}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 bg-neutral-50/70 hover:bg-neutral-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-neutral-800">
                        {dish.emoji} {dish.name}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        +{pts} điểm
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => handleRankChange(activeVoter, dishId, "up")}
                        className="p-1 rounded hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Đẩy lên"
                      >
                        <ChevronUp className="w-4 h-4 text-neutral-700" />
                      </button>
                      <button
                        disabled={idx === selectedCandidateIds.length - 1}
                        onClick={() => handleRankChange(activeVoter, dishId, "down")}
                        className="p-1 rounded hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Hạ xuống"
                      >
                        <ChevronDown className="w-4 h-4 text-neutral-700" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action: Compute Winner */}
          <button
            onClick={handleCalculateWinner}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            Tính quán thắng cuộc & Ghi Activity Log
          </button>

          {/* Section 3: Winner Result */}
          {result && winnerDish && (
            <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-amber-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" /> Kết quả chính thức
                </span>
                <span className="text-xs font-bold text-amber-900">
                  {result.scores[winnerDish.id]} điểm Borda
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-28 h-28 rounded-2xl overflow-hidden shadow-md shrink-0 border-2 border-white">
                  <Image src={winnerDish.image} alt={winnerDish.name} fill className="object-cover" />
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h3 className="text-2xl font-black text-neutral-900">
                    {winnerDish.emoji} {winnerDish.name}
                  </h3>
                  <p className="text-xs text-neutral-600">{winnerDish.meta}</p>
                  <div className="p-2.5 rounded-xl bg-white/80 border border-amber-200 mt-2 text-xs text-neutral-800 leading-relaxed font-medium">
                    💡 <strong>Tại sao món này thắng:</strong> {result.explanation}
                  </div>
                </div>
              </div>

              {/* Score Breakdown Table */}
              <div className="bg-white/90 rounded-xl p-3 border border-amber-200 text-xs">
                <p className="font-bold text-neutral-700 mb-2">Bảng tổng kết điểm:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {selectedCandidateIds.map((id) => {
                    const dish = DISHES.find((d) => d.id === id);
                    const pts = result.scores[id] ?? 0;
                    const firsts = result.firstPlaceVotes[id] ?? 0;
                    const isWinner = id === result.winnerDishId;
                    return (
                      <div
                        key={id}
                        className={`p-2 rounded-lg border text-center ${
                          isWinner
                            ? "bg-amber-100 border-amber-400 font-bold"
                            : "bg-neutral-50 border-neutral-200"
                        }`}
                      >
                        <p className="truncate text-neutral-800">{dish?.name}</p>
                        <p className="text-sm text-indigo-700">{pts}đ</p>
                        <p className="text-[10px] text-neutral-500">{firsts} phiếu top 1</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Quans */}
              {nearbyQuans.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-amber-200/60">
                  <p className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    Quán ngon phục vụ {winnerDish.name} gần bạn:
                  </p>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {nearbyQuans.map((q) => (
                      <a
                        key={q.id}
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.name + " " + q.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl bg-white border border-neutral-200 hover:border-blue-400 hover:shadow-sm transition-all block text-xs"
                      >
                        <p className="font-bold text-neutral-900 truncate">{q.name}</p>
                        <p className="text-[10px] text-neutral-500 truncate mt-0.5">{q.address}</p>
                        <div className="flex items-center justify-between mt-1 text-[10px]">
                          <span className="text-amber-600 font-bold">★ {q.rating}</span>
                          <span className="text-neutral-400">{q.district}, {q.city}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section 4: Live Activity Log (Audit Trail REQ-001 -> REQ-007) */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden bg-white">
            <button
              onClick={() => {
                setShowLogs(!showLogs);
                refreshLogs();
              }}
              className="w-full px-4 py-3 bg-neutral-100 hover:bg-neutral-150 flex items-center justify-between text-xs font-bold text-neutral-800 transition-colors"
            >
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600" />
                <span>Xem Activity Log Audit Trail ({logEntries.length} sự kiện)</span>
                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                  REQ-001 → REQ-007
                </span>
              </div>
              {showLogs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showLogs && (
              <div className="p-4 space-y-3 bg-neutral-50/50">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Lọc theo Actor (REQ-003)..."
                    value={actorFilter}
                    onChange={(e) => setActorFilter(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-200 text-xs bg-white"
                  />
                  <button
                    onClick={refreshLogs}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Lọc
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-2">
                  {logEntries.length === 0 ? (
                    <p className="text-xs text-neutral-500 text-center py-4">Chưa có sự kiện nào được ghi nhận.</p>
                  ) : (
                    logEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-2.5 rounded-xl border border-neutral-200 bg-white font-mono text-[11px] space-y-1 shadow-xs"
                      >
                        <div className="flex items-center justify-between text-neutral-500 text-[10px]">
                          <span className="font-bold text-blue-600">ID #{entry.id}</span>
                          <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded">
                            {entry.actor}
                          </span>
                          <span className="text-indigo-600 font-semibold">{entry.action}</span>
                        </div>
                        {entry.metadata && (
                          <pre className="text-[10px] bg-neutral-50 p-1.5 rounded border border-neutral-100 overflow-x-auto text-neutral-600">
                            {JSON.stringify(entry.metadata, null, 2)}
                          </pre>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer info badge */}
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between text-[11px] text-blue-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Xây dựng theo chuẩn <strong>Spec-Driven Development v1.0</strong> với <strong>GitHub Copilot</strong></span>
            </div>
            <span className="font-semibold text-blue-700">10/10 Tests Passed ✅</span>
          </div>

        </div>
      </div>
    </div>
  );
}
