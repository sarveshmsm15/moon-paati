"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  getSiteExtractionSpec,
  type ResourceSiteDef,
} from "@moon-paati/game-core";
import { CheckCircle2, Radio, ShieldAlert, Wrench, X } from "lucide-react";

interface ExtractionMinigameModalProps {
  site: ResourceSiteDef;
  collectedCount?: number;
  onPartialCollect?: (units: number) => void;
  onComplete: (passed: boolean) => void;
  onClose: () => void;
}

export default function ExtractionMinigameModal({
  site,
  collectedCount = 0,
  onPartialCollect,
  onComplete,
  onClose,
}: ExtractionMinigameModalProps) {
  const { meta, method } = useMemo(() => getSiteExtractionSpec(site), [site]);
  const [alreadyCollected] = useState(() =>
    Math.min(site.quantity, Math.max(0, Math.floor(collectedCount)))
  );
  const [sessionBatch, setSessionBatch] = useState(0);
  const remainingQty = Math.max(0, site.quantity - Math.min(site.quantity, alreadyCollected + sessionBatch));

  // Shared state across the 4 reusable minigame mechanics
  const [freq, setFreq] = useState(50);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [hitIds, setHitIds] = useState<number[]>([]);
  const [seqStep, setSeqStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<"playing" | "success" | "fail">("playing");
  const submittedRef = useRef(false);

  const sequenceSteps = useMemo(
    () => ["Verify Containment", "Calibrate Sensor", "Scan Serial Tag", "Seal Batch Crate"],
    []
  );
  const targetNodes = useMemo(
    () => Array.from({ length: meta.targetCount }, (_, i) => i),
    [meta.targetCount]
  );

  const handleSuccess = (msg: string) => {
    if (submittedRef.current || outcome !== "playing") return;
    submittedRef.current = true;
    setFeedback(msg);
    setOutcome("success");
    onComplete(true);
  };

  const handleFailAttempt = (msg: string) => {
    if (submittedRef.current || outcome !== "playing") return;
    const next = attemptsLeft - 1;
    setAttemptsLeft(next);
    setFeedback(msg);
    if (next <= 0) {
      submittedRef.current = true;
      setOutcome("fail");
      onComplete(false);
    }
  };

  const checkScannerLock = () => {
    if (submittedRef.current || outcome !== "playing") return;
    const diff = Math.abs(freq - meta.targetFreq);
    if (diff <= 7) {
      handleSuccess(`Frequency locked (±${diff} Hz)! Batch verified.`);
    } else {
      handleFailAttempt(
        diff > 20
          ? `Signal too weak (${freq < meta.targetFreq ? "tune higher" : "tune lower"}).`
          : `Close! (${freq < meta.targetFreq ? "slightly higher" : "slightly lower"}).`
      );
    }
  };

  const awardStepBatch = (stepsRemaining: number) => {
    if (!onPartialCollect || remainingQty <= 1 || stepsRemaining <= 0) return 0;
    const chunk = Math.min(
      remainingQty - 1,
      Math.max(1, Math.floor(site.quantity / meta.targetCount))
    );
    if (chunk > 0) {
      setSessionBatch((b) => b + chunk);
      onPartialCollect(chunk);
    }
    return chunk;
  };

  const tapNode = (id: number) => {
    if (submittedRef.current || outcome !== "playing" || hitIds.includes(id)) return;
    const next = [...hitIds, id];
    setHitIds(next);
    if (next.length >= meta.targetCount) {
      handleSuccess(`All ${meta.targetCount} targets verified cleanly!`);
    } else {
      const gained = awardStepBatch(meta.targetCount - next.length);
      setFeedback(
        gained > 0
          ? `${next.length} / ${meta.targetCount} confirmed (+${gained} units recovered).`
          : `${next.length} / ${meta.targetCount} targets confirmed.`
      );
    }
  };

  const tapSequence = (idx: number) => {
    if (submittedRef.current || outcome !== "playing") return;
    if (idx === seqStep) {
      const next = seqStep + 1;
      setSeqStep(next);
      if (next >= sequenceSteps.length) {
        handleSuccess("Diagnostic sequence complete! Crate cleared for transport.");
      } else {
        const gained = awardStepBatch(sequenceSteps.length - next);
        setFeedback(
          gained > 0
            ? `Step ${next} verified (+${gained} units). Next: ${sequenceSteps[next]}.`
            : `Step ${next} verified. Next: ${sequenceSteps[next]}.`
        );
      }
    } else {
      handleFailAttempt(`Out of order — select "${sequenceSteps[seqStep]}" next.`);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="w-full max-w-md rounded-3xl border border-amber-400/50 bg-[#070f1f] p-5 text-white shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" /> {method.label} • {method.toolName}
            </div>
            <h3 className="text-sm font-extrabold mt-0.5">{site.name}</h3>
            <p className="text-[11px] text-white/65 font-mono">
              Remaining: {remainingQty} / {site.quantity}× {site.componentId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close extraction"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-xs text-white/85">
          {method.instruction}
        </div>

        {outcome === "playing" && meta.minigame === "scanner_alignment" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span>Frequency: <strong className="text-sky-300">{freq} Hz</strong></span>
              <span className="text-amber-300">Target Band: {meta.targetFreq - 7}–{meta.targetFreq + 7} Hz</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              value={freq}
              onChange={(e) => setFreq(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <button
              type="button"
              onClick={checkScannerLock}
              className="w-full py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5" /> Lock Scan ({attemptsLeft} tries left)
            </button>
          </div>
        )}

        {outcome === "playing" &&
          (meta.minigame === "signal_detection" || meta.minigame === "precision_fracture") && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {targetNodes.map((id) => {
                  const done = hitIds.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={done}
                      onClick={() => tapNode(id)}
                      className={`py-4 rounded-2xl border text-xs font-extrabold transition cursor-pointer ${
                        done
                          ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                          : "border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/30 text-amber-200"
                      }`}
                    >
                      {done
                        ? "Verified ✓"
                        : meta.minigame === "signal_detection"
                        ? `Ping Beacon ${id + 1}`
                        : `Fracture Node ${id + 1}`}
                    </button>
                  );
                })}
              </div>
              <div className="text-[10px] text-center font-mono text-white/60">
                Progress: {hitIds.length} / {meta.targetCount}
              </div>
            </div>
          )}

        {outcome === "playing" && meta.minigame === "calibration_sequence" && (
          <div className="space-y-2">
            {sequenceSteps.map((label, idx) => {
              const done = idx < seqStep;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={done}
                  onClick={() => tapSequence(idx)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between cursor-pointer ${
                    done
                      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300"
                      : "border-white/15 bg-white/5 hover:bg-white/15 text-white"
                  }`}
                >
                  <span>{idx + 1}. {label}</span>
                  <span>{done ? "✓" : idx === seqStep ? "Tap Next" : "Locked"}</span>
                </button>
              );
            })}
            <div className="text-[10px] text-center font-mono text-white/60">
              Attempts remaining: {attemptsLeft}
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`rounded-xl border px-3 py-2 text-xs flex items-center gap-2 ${
              outcome === "success"
                ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                : outcome === "fail"
                ? "border-rose-400/45 bg-rose-500/15 text-rose-200"
                : "border-sky-400/35 bg-sky-500/15 text-sky-100"
            }`}
          >
            {outcome === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : outcome === "fail" ? (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            ) : null}
            <span>{feedback}</span>
          </div>
        )}

        <div className="flex gap-2">
          {outcome === "playing" ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              Cancel (No Reward)
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-full bg-sky-400 hover:bg-sky-300 text-black text-xs font-extrabold cursor-pointer"
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
