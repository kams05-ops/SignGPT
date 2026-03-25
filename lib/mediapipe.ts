// Utility to get the correct CDN path for MediaPipe model files
export function getMediaPipeFile(file: string): string {
  return `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`;
}

// MediaPipe Holistic config options
export const HOLISTIC_CONFIG = {
  modelComplexity: 1 as 0 | 1 | 2,
  smoothLandmarks: true,
  enableSegmentation: false,
  smoothSegmentation: false,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6,
};