"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const SIGN_POSES: Record<string, number[][]> = {
  HELLO:     [[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
  THANK_YOU: [[0.3,0,0],[1.5,1.5,1.5],[1.5,1.5,1.5],[1.5,1.5,1.5],[1.5,1.5,1.5]],
  PLEASE:    [[0.5,0,0],[1.5,1.5,1.5],[1.5,1.5,1.5],[1.5,1.5,1.5],[0,0,0]],
  YES:       [[1.5,0,0],[1.5,1.5,0],[1.5,1.5,0],[1.5,1.5,0],[1.5,1.5,0]],
  NO:        [[0,0,0],[0,0,0],[0,0,0],[1.5,1.5,1.5],[1.5,1.5,1.5]],
  HELP:      [[0,0,0],[1.5,1.5,1.5],[0,0,0],[1.5,1.5,1.5],[1.5,1.5,1.5]],
  WATER:     [[1.2,0,0],[0.3,0.3,0],[0.3,0.3,0],[0.3,0.3,0],[1.5,1.5,1.5]],
  FOOD:      [[0.5,0.3,0],[0.8,0.8,0.5],[0.8,0.8,0.5],[1.5,1.5,1.5],[1.5,1.5,1.5]],
  GOOD:      [[0,0,0],[0,0,0],[1.2,1.5,1.5],[1.2,1.5,1.5],[1.2,1.5,1.5]],
  DEFAULT:   [[0.3,0,0],[0.5,0.5,0.5],[0.5,0.5,0.5],[0.5,0.5,0.5],[0.3,0.3,0.3]],
};

function getPose(word: string): number[][] {
  const key = word.replace(/\s+/g, "_").toUpperCase();
  return SIGN_POSES[key] || SIGN_POSES.DEFAULT;
}

interface FingerBones {
  base: THREE.Mesh;
  mid: THREE.Mesh;
  tip: THREE.Mesh;
}

function createFinger(len: number, mat: THREE.Material): FingerBones {
  const base = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, len * 0.6, 6, 10), mat
  );
  const mid = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.095, len * 0.5, 6, 10), mat
  );
  const tip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.075, len * 0.4, 6, 10), mat
  );
  mid.position.y = len * 0.72;
  tip.position.y = len * 0.62;
  base.add(mid);
  mid.add(tip);
  return { base, mid, tip };
}

function buildHand(
  scene: THREE.Scene,
  mat: THREE.Material,
  offsetX: number,
  isLeft: boolean
): FingerBones[] {
  const group = new THREE.Group();
  group.position.set(offsetX, -1.2, 0);
  if (isLeft) group.scale.x = -1;
  scene.add(group);

  // Palm
  const palm = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 1.7, 0.45), mat
  );
  palm.position.y = 0;
  group.add(palm);

  // Palm bottom round
  const palmBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.55, 0.45, 16), mat
  );
  palmBottom.position.y = -1.0;
  group.add(palmBottom);

  // Knuckle bumps
  [-0.55, -0.18, 0.18, 0.55].forEach((x) => {
    const knuckle = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8), mat
    );
    knuckle.position.set(x, 0.9, 0.12);
    group.add(knuckle);
  });

  const fingers: FingerBones[] = [];

  // Thumb
  const thumb = createFinger(0.65, mat);
  thumb.base.position.set(-0.95, 0.2, 0.15);
  thumb.base.rotation.z = 0.45;
  group.add(thumb.base);
  fingers.push(thumb);

  // 4 main fingers
  const xPos   = [-0.55, -0.18, 0.18, 0.55];
  const lengths = [0.85,  0.95,  0.85, 0.70];
  xPos.forEach((x, i) => {
    const f = createFinger(lengths[i], mat);
    f.base.position.set(x, 1.05, 0);
    group.add(f.base);
    fingers.push(f);
  });

  return fingers;
}

interface Props {
  text: string;
}

export default function AvatarPlayer({ text }: Props) {
  const mountRef   = useRef<HTMLDivElement>(null);
  const leftRef    = useRef<FingerBones[]>([]);
  const rightRef   = useRef<FingerBones[]>([]);
  const animRef    = useRef<number>(0);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const [currentWord, setCurrentWord] = useState("");
  const [isSigning,   setIsSigning]   = useState(false);
  const [signedWords, setSignedWords] = useState<string[]>([]);

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;
    const w = container.clientWidth  || 400;
    const h = container.clientHeight || 400;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0d0d);

    // Subtle floor grid
    const grid = new THREE.GridHelper(14, 14, 0x1a1a1a, 0x1a1a1a);
    grid.position.y = -2.8;
    scene.add(grid);

    // Camera
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, -0.5, 14);
    camera.lookAt(0, -0.5, 0);
    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting — warm skin tones
    scene.add(new THREE.AmbientLight(0xfff5e6, 0.7));

    const key = new THREE.DirectionalLight(0xfff0d0, 1.4);
    key.position.set(3, 6, 5);
    key.castShadow = true;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xd0e8ff, 0.5);
    fill.position.set(-4, 2, 3);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffe0c0, 0.3);
    rim.position.set(0, -2, -3);
    scene.add(rim);

    // Skin material — realistic tone
    const skinMat = new THREE.MeshStandardMaterial({
      color:     0xc68642,
      roughness: 0.55,
      metalness: 0.05,
    });

    // Build hands
    rightRef.current = buildHand(scene, skinMat,  1.6, false);
    leftRef.current  = buildHand(scene, skinMat, -1.6, true);

    // Animate loop
    let t = 0;
    const loop = () => {
      animRef.current = requestAnimationFrame(loop);
      t += 0.008;
      scene.position.y  = Math.sin(t) * 0.06;
      scene.rotation.y  = Math.sin(t * 0.4) * 0.05;
      renderer.render(scene, camera);
    };
    loop();

    // Handle resize
    const onResize = () => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Smooth finger animation
  const animateFingers = (
    fingers: FingerBones[],
    pose: number[][],
    duration = 450
  ): Promise<void> =>
    new Promise((resolve) => {
      if (!fingers.length) { resolve(); return; }

      const start = fingers.map((f) => ({
        base: f.base.rotation.x,
        mid:  f.mid.rotation.x,
        tip:  f.tip.rotation.x,
      }));

      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min((now - t0) / duration, 1);
        // Smooth cubic ease in-out
        const e = p < 0.5 ? 4*p*p*p : 1 - Math.pow(-2*p+2, 3)/2;

        fingers.forEach((f, i) => {
          const target = pose[i] || [0, 0, 0];
          f.base.rotation.x = start[i].base + (target[0] - start[i].base) * e;
          f.mid.rotation.x  = start[i].mid  + (target[1] - start[i].mid)  * e;
          f.tip.rotation.x  = start[i].tip  + (target[2] - start[i].tip)  * e;
          // Natural slight spread during transition
          f.base.rotation.z = Math.sin(e * Math.PI) * 0.04;
        });

        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });

  // Play sign sequence when AI replies
  useEffect(() => {
    if (!text) return;

    const words = text.toUpperCase().split(/\s+/).filter(Boolean);
    if (!words.length) return;

    setIsSigning(true);
    setSignedWords([]);

    const play = async () => {
      for (const word of words) {
        setCurrentWord(word);
        setSignedWords((prev) => [...prev, word]);

        const pose = getPose(word);

        // Reset to default first for clear separation
        await Promise.all([
          animateFingers(rightRef.current, SIGN_POSES.DEFAULT, 300),
          animateFingers(leftRef.current,  SIGN_POSES.DEFAULT, 300),
        ]);

        // Hold briefly
        await new Promise((r) => setTimeout(r, 100));

        // Move to target pose
        await Promise.all([
          animateFingers(rightRef.current, pose, 500),
          animateFingers(leftRef.current,  pose, 500),
        ]);

        // Hold the sign
        await new Promise((r) => setTimeout(r, 600));
      }

      // Return to rest
      await Promise.all([
        animateFingers(rightRef.current, SIGN_POSES.DEFAULT, 400),
        animateFingers(leftRef.current,  SIGN_POSES.DEFAULT, 400),
      ]);

      setIsSigning(false);
      setCurrentWord("");
    };

    play();
  }, [text]);

  return (
    <div className="h-full flex flex-col bg-[#0d0d0d]">

      {/* Three.js canvas — fills available space */}
      <div
        ref={mountRef}
        className="flex-1 w-full"
        style={{ minHeight: "200px" }}
      />

      {/* Status bar */}
      <div className="shrink-0 px-4 py-2 bg-[#0d0d0d] border-t border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isSigning ? (
            <>
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400 font-medium">
                Signing: {currentWord}
              </span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-white/10" />
              <span className="text-xs text-white/30">Aria · ready</span>
            </>
          )}
        </div>

        {/* Recently signed words */}
        <div className="flex gap-1 overflow-hidden max-w-[55%]">
          {signedWords.slice(-4).map((w, i) => (
            <span
              key={i}
              className="text-[10px] bg-white/[0.06] text-white/40 px-2 py-0.5 rounded-full shrink-0"
            >
              {w}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}