"use client";
import { useEffect, useRef, useState } from "react";
import { Results } from "@mediapipe/holistic";
import { classifyGesture } from "@/lib/classifier";

interface Props {
landmarks: Results | null;
onSentenceReady: (sentence: string) => void;
}

export default function GestureRecognizer({ landmarks, onSentenceReady }: Props) {
const [currentSign, setCurrentSign] = useState<string>("");
const [sentence, setSentence] = useState<string[]>([]);
const [confidence, setConfidence] = useState<number>(0);

const lastSignRef = useRef<string>("");
const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

// 👉 detection state
const hasHand =
!!landmarks?.rightHandLandmarks || !!landmarks?.leftHandLandmarks;

useEffect(() => {
const hand =
landmarks?.rightHandLandmarks || landmarks?.leftHandLandmarks;


if (!hand) {
  setCurrentSign("");
  setConfidence(0);
  return;
}

classifyGesture(hand).then((result) => {
  if (!result) {
    setCurrentSign("");
    setConfidence(0);
    return;
  }

  const conf = Math.round(result.confidence * 100);

  setCurrentSign(result.label);
  setConfidence(conf);

  // stability logic
  if (result.label !== lastSignRef.current) {
    lastSignRef.current = result.label;

    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

    holdTimerRef.current = setTimeout(() => {
      setSentence((prev) => [...prev, result.label]);
    }, 800);
  }
});


}, [landmarks]);

const handleSubmit = () => {
if (sentence.length === 0) return;
onSentenceReady(sentence.join(" "));
setSentence([]);
lastSignRef.current = "";
};

const handleClear = () => {
setSentence([]);
lastSignRef.current = "";
};

// 👉 dynamic styles
const confidenceColor =
confidence > 80
? "text-green-400"
: confidence > 50
? "text-yellow-400"
: "text-red-400";

const statusText = !hasHand
? "No hands detected"
: confidence < 50
? "Low confidence"
: "Detecting";

return (
  <div className="p-3 space-y-2 bg-[#141414]">
    {/* Current sign */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${currentSign ? "bg-green-500 animate-pulse" : "bg-white/10"}`}></div>
        <span className="text-[11px] text-white/30 uppercase tracking-wider">
          Detecting
        </span>
      </div>
      <div className="flex items-center gap-2">
        {confidence > 0 && (
          <span className="text-[11px] text-blue-400">{confidence}%</span>
        )}
        <span className="text-lg font-bold text-green-400">
          {currentSign || "—"}
        </span>
      </div>
    </div>

    {/* Sentence */}
    <div className="bg-black/20 rounded-xl px-3 py-2 min-h-[2.5rem] flex items-center">
      <p className="text-sm text-white/60">
        {sentence.length > 0 ? sentence.join(" ") : "Start signing..."}
      </p>
    </div>

    {/* Buttons */}
    <div className="flex gap-2">
      <button
        onClick={handleSubmit}
        disabled={sentence.length === 0}
        className="flex-1 bg-green-600/80 hover:bg-green-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-medium px-3 py-2 rounded-xl transition-colors"
      >
        Send to AI →
      </button>
      <button
        onClick={handleClear}
        disabled={sentence.length === 0}
        className="bg-white/[0.06] hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white/60 text-xs px-3 py-2 rounded-xl transition-colors"
      >
        Clear
      </button>
    </div>
  </div>
);
}