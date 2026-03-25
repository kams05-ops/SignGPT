"use client";
import { useEffect, useRef, useCallback, useState,} from "react";

const Holistic = require("@mediapipe/holistic").Holistic;
const Camera = require("@mediapipe/camera_utils").Camera;

type Results = any;

interface Props {
  onLandmarks: (landmarks: Results) => void;
}

export default function WebcamCapture({ onLandmarks }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onLandmarksRef = useRef(onLandmarks);

  const [status, setStatus] = useState("Initializing...");
  const [leftHand, setLeftHand] = useState(false);
  const [rightHand, setRightHand] = useState(false);

  onLandmarksRef.current = onLandmarks;

  const drawLandmarks = useCallback((results: Results) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

const ctx = canvas.getContext("2d")!;
ctx.clearRect(0, 0, canvas.width, canvas.height);

// Mirror video
ctx.save();
ctx.scale(-1, 1);
ctx.translate(-canvas.width, 0);
if (results.image) {
  ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
}
ctx.restore();

const hasRight = !!results.rightHandLandmarks;
const hasLeft = !!results.leftHandLandmarks;

setRightHand(hasRight);
setLeftHand(hasLeft);

// Update status
if (hasLeft || hasRight) {
  setStatus("Hands detected");
} else {
  setStatus("No hands detected");
}

// Draw RIGHT hand (blue)
if (hasRight) {
  results.rightHandLandmarks.forEach((lm: any) => {
    const x = (1 - lm.x) * canvas.width;
    const y = lm.y * canvas.height;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#2979FF";
    ctx.fill();
  });
}

// Draw LEFT hand (green)
if (hasLeft) {
  results.leftHandLandmarks.forEach((lm: any) => {
    const x = (1 - lm.x) * canvas.width;
    const y = lm.y * canvas.height;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#00E676";
    ctx.fill();
  });
}

onLandmarksRef.current(results);


  }, []);

  useEffect(() => {
    const holistic = new Holistic({
      locateFile: (file: string) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`,
    });

  
holistic.setOptions({
  modelComplexity: 1,
  smoothLandmarks: true,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6,
});

holistic.onResults(drawLandmarks);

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
  setStatus("Detecting...");
}

return () => {
  holistic.close();
};
}, 
[drawLandmarks]);
  return(

   <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden">

    <video ref={videoRef} className="hidden" playsInline />

    <canvas
      ref={canvasRef}
      width={640}
      height={480}
      className="w-full h-full"
    />

    {/* Top Left: Live + Status */}
    <div className="absolute top-3 left-3 flex items-center gap-2">
      <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
        LIVE
      </span>
      <span className="bg-black/60 backdrop-blur px-2 py-1 text-xs rounded text-white/80">
        {status}
      </span>
    </div>

    {/* Top Right: Hand indicators */}
    <div className="absolute top-3 right-3 flex gap-2 text-xs">
      <span
        className={`px-2 py-1 rounded ${rightHand ? "bg-blue-600 text-white" : "bg-white/10 text-white/40"
          }`}
      >
        Right
      </span>
      <span
        className={`px-2 py-1 rounded ${leftHand ? "bg-green-600 text-white" : "bg-white/10 text-white/40"
          }`}
      >
        Left
      </span>
    </div>

    {/* Bottom Info */}
    <div className="absolute bottom-3 right-3 text-xs text-white/40">
      Blue = right · Green = left
    </div>
  </div>
  );
}
