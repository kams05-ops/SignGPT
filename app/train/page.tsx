"use client";
import { useEffect, useRef, useState } from "react";

const SIGNS = [
  "HELLO", "THANK YOU", "PLEASE", "YES", "NO",
  "HELP", "WATER", "FOOD", "GOOD", "MY",
  "NAME", "WHAT", "WHERE", "I", "YOU"
];

const SAMPLES_NEEDED = 30;

export default function TrainPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [holisticReady, setHolisticReady] = useState(false);
  const [currentSign, setCurrentSign] = useState(0);
  const [samples, setSamples] = useState<number[][]>([]);
  const [labels, setLabels] = useState<number[]>([]);
  const [isCollecting, setIsCollecting] = useState(false);
  const [sampleCount, setSampleCount] = useState(0);
  const [status, setStatus] = useState("Loading camera...");
  const [trained, setTrained] = useState(false);
  const [progress, setProgress] = useState(0);
  const holisticRef = useRef<any>(null);
  const collectingRef = useRef(false);
  const samplesRef = useRef<number[][]>([]);
  const labelsRef = useRef<number[]>([]);
  const sampleCountRef = useRef(0);
  const currentSignRef = useRef(0);

  useEffect(() => {
    const loadMediaPipe = async () => {
      const Holistic = require("@mediapipe/holistic").Holistic;
      const Camera = require("@mediapipe/camera_utils").Camera;

      const holistic = new Holistic({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`,
      });

      holistic.setOptions({
        modelComplexity: 0,
        smoothLandmarks: true,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });

      holistic.onResults((results: any) => {
        const hand = results.rightHandLandmarks || results.leftHandLandmarks;
        if (!hand || !collectingRef.current) return;

        const wrist = hand[0];
        const features = hand.flatMap((lm: any) => [
          lm.x - wrist.x,
          lm.y - wrist.y,
          lm.z - wrist.z,
        ]);

        if (sampleCountRef.current < SAMPLES_NEEDED) {
          samplesRef.current.push(features);
          labelsRef.current.push(currentSignRef.current);
          sampleCountRef.current += 1;
          setSampleCount(sampleCountRef.current);

          if (sampleCountRef.current >= SAMPLES_NEEDED) {
            collectingRef.current = false;
            setIsCollecting(false);
            setStatus(`✓ "${SIGNS[currentSignRef.current]}" collected! Move to next sign.`);
          }
        }
      });

      holisticRef.current = holistic;

      if (videoRef.current) {
        const camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current) {
              await holistic.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480,
        });
        camera.start();
      }

      setHolisticReady(true);
      setStatus("Ready! Position your hand and click Collect.");
    };

    loadMediaPipe();
  }, []);

  const startCollecting = () => {
    if (!holisticReady) return;
    sampleCountRef.current = 0;
    setSampleCount(0);
    currentSignRef.current = currentSign;
    collectingRef.current = true;
    setIsCollecting(true);
    setStatus(`Collecting "${SIGNS[currentSign]}"... show the sign clearly!`);
  };

  const nextSign = () => {
    if (currentSign < SIGNS.length - 1) {
      setCurrentSign(currentSign + 1);
      currentSignRef.current = currentSign + 1;
      setSampleCount(0);
      sampleCountRef.current = 0;
      setStatus("Ready! Position your hand and click Collect.");
      setProgress(Math.round(((currentSign + 1) / SIGNS.length) * 100));
    }
  };

  const trainModel = async () => {
    if (samplesRef.current.length < SIGNS.length * 10) {
      setStatus("Please collect samples for more signs first!");
      return;
    }

    setStatus("Training model... please wait.");

    const tf = await import("@tensorflow/tfjs");

    const xs = tf.tensor2d(samplesRef.current);
    const ys = tf.oneHot(
      tf.tensor1d(labelsRef.current, "int32"),
      SIGNS.length
    );

    const model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [63], units: 128, activation: "relu" }),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({ units: 64, activation: "relu" }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: SIGNS.length, activation: "softmax" }),
      ],
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: "categoricalCrossentropy",
      metrics: ["accuracy"],
    });

    await model.fit(xs, ys, {
      epochs: 50,
      batchSize: 16,
      validationSplit: 0.2,
      callbacks: {
        onEpochEnd: (epoch: number) => {
          setStatus(`Training... epoch ${epoch + 1}/50`);
        },
      },
    });

    setStatus("Saving model...");
    await model.save("downloads://isl_model");
    setTrained(true);
    setStatus("✓ Model saved! Check your Downloads folder.");

    xs.dispose();
    ys.dispose();
  };

  const signsDone = Math.round((progress / 100) * SIGNS.length);

  return (
    <div className="min-h-screen bg-[#212121] text-white p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">ISL Model Trainer</h1>
        <p className="text-white/50 text-sm mb-6">
          Train your own sign language recognition model
        </p>

        <div className="grid grid-cols-2 gap-6">
          {/* Left - webcam */}
          <div>
            <video
              ref={videoRef}
              className="w-full aspect-video bg-gray-900 rounded-xl object-cover"
              autoPlay
              playsInline
              muted
            />
            <div className="mt-2 text-xs text-white/40 text-center">
              Make sure your hand is clearly visible
            </div>
          </div>

          {/* Right - controls */}
          <div className="space-y-4">
            {/* Current sign */}
            <div className="bg-[#2a2a2a] rounded-xl p-4">
              <p className="text-xs text-white/40 mb-1">Sign to collect now</p>
              <p className="text-4xl font-bold text-green-400">
                {SIGNS[currentSign]}
              </p>
              <p className="text-xs text-white/40 mt-1">
                Sign {currentSign + 1} of {SIGNS.length}
              </p>
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-xs text-white/40 mb-1">
                <span>Overall progress</span>
                <span>{signsDone}/{SIGNS.length} signs</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Sample counter */}
            <div className="bg-[#2a2a2a] rounded-xl p-4">
              <p className="text-xs text-white/40 mb-1">Samples collected</p>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-blue-400">
                  {sampleCount}
                </span>
                <span className="text-white/40 mb-1">/ {SAMPLES_NEEDED}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
                <div
                  className="bg-blue-500 h-1.5 rounded-full transition-all"
                  style={{
                    width: `${(sampleCount / SAMPLES_NEEDED) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Status */}
            <div className="bg-[#1a1a1a] rounded-xl p-3 text-sm text-white/70">
              {status}
            </div>

            {/* Buttons */}
            <div className="space-y-2">
              <button
                onClick={startCollecting}
                disabled={isCollecting || !holisticReady || sampleCount >= SAMPLES_NEEDED}
                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors"
              >
                {isCollecting ? `Collecting... ${sampleCount}/${SAMPLES_NEEDED}` : `Collect "${SIGNS[currentSign]}"`}
              </button>

              <button
                onClick={nextSign}
                disabled={sampleCount < SAMPLES_NEEDED || currentSign >= SIGNS.length - 1}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors"
              >
                Next Sign →
              </button>

              <button
                onClick={trainModel}
                disabled={samplesRef.current.length < 10}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors"
              >
                Train & Download Model
              </button>
            </div>

            {/* Signs list */}
            <div className="flex flex-wrap gap-2">
              {SIGNS.map((sign, i) => (
                <span
                  key={sign}
                  className={`text-xs px-2 py-1 rounded-lg ${
                    i < currentSign
                      ? "bg-green-900 text-green-400"
                      : i === currentSign
                      ? "bg-blue-900 text-blue-400"
                      : "bg-gray-800 text-white/30"
                  }`}
                >
                  {sign}
                </span>
              ))}
            </div>
          </div>
        </div>

        {trained && (
          <div className="mt-6 bg-green-900/30 border border-green-500/30 rounded-xl p-4">
            <p className="text-green-400 font-medium">Model trained and downloaded!</p>
            <p className="text-white/60 text-sm mt-1">
              Go to your Downloads folder. You will find 2 files:
              <code className="text-green-400"> isl_model.json</code> and
              <code className="text-green-400"> isl_model.weights.bin</code>.
              Copy both into <code className="text-white">public/models/isl_model/</code> folder.
              Then rename <code className="text-green-400">isl_model.json</code> to
              <code className="text-white"> model.json</code>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}