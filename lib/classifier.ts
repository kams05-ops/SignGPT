import * as tf from "@tensorflow/tfjs";

let model: tf.LayersModel | null = null;

// All the ISL signs your model is trained to recognize
export const ISL_LABELS = [
  "HELLO","THANK YOU","PLEASE","YES","NO","HELP","WATER","FOOD",
  "GOOD","BAD","NAME","WHAT","WHERE","HOW","WHO","I","YOU","WE",
];

export async function loadModel(): Promise<tf.LayersModel> {
  if (model) return model;
  model = await tf.loadLayersModel("/models/isl_model/model.json");
  return model;
}

// Normalize 21 landmarks relative to wrist (landmark 0)
// Output: 63 numbers (21 points × x, y, z)
export function landmarksToFeatures(landmarks: any[]): number[] {
  const wrist = landmarks[0];
  return landmarks.flatMap((lm) => [
    lm.x - wrist.x,
    lm.y - wrist.y,
    lm.z - wrist.z,
  ]);
}

export async function classifyGesture(
  handLandmarks: any[]
): Promise<{ label: string; confidence: number } | null> {
  if (!handLandmarks || handLandmarks.length !== 21) return null;

  try {
    const mdl = await loadModel();
    const features = landmarksToFeatures(handLandmarks);
    const input = tf.tensor2d([features]); // shape: [1, 63]
    const prediction = mdl.predict(input) as tf.Tensor;
    const probs = Array.from(await prediction.data());

    // Clean up tensors from memory
    input.dispose();
    prediction.dispose();

    const maxIdx = probs.indexOf(Math.max(...probs));
    const confidence = probs[maxIdx];

    // Ignore anything below 75% confidence
    if (confidence < 0.75) return null;

    return {
      label: ISL_LABELS[maxIdx],
      confidence,
    };
  } catch (err) {
    // Model not loaded yet — fail silently
    return null;
  }
}