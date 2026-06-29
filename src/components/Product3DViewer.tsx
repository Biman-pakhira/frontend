'use client';

import React, { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Html, useProgress } from '@react-three/drei';
import { useGLTF } from '@react-three/drei';

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
        <span className="text-white text-sm font-medium">{Math.round(progress)}%</span>
      </div>
    </Html>
  );
}

function ProductModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={1.5} position={[0, -0.5, 0]} />;
}

interface Annotation {
  position: [number, number, number];
  label: string;
  description: string;
}

const DEFAULT_ANNOTATIONS: Annotation[] = [
  { position: [0, 0.8, 0.8], label: 'Premium Material', description: 'High-quality craftsmanship with durable finish' },
  { position: [0.8, 0, 0.5], label: 'Ergonomic Design', description: 'Engineered for comfort and long-term use' },
];

export default function Product3DViewer({ modelUrl }: { modelUrl?: string }) {
  const [activeAnnotation, setActiveAnnotation] = useState<number | null>(null);

  const fallbackModelUrl = 'https://modelviewer.dev/shared-assets/models/Astronaut.glb';
  const url = modelUrl || fallbackModelUrl;

  return (
    <div className="relative w-full h-[400px] md:h-[500px] glassmorphism rounded-2xl border border-white/10 overflow-hidden">
      <Canvas
        shadows
        camera={{ position: [0, 1, 4], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-5, -5, -5]} intensity={1} color="#06B6D4" />

        <Suspense fallback={<Loader />}>
          <ProductModel url={url} />
          <ContactShadows
            position={[0, -1.5, 0]}
            opacity={0.6}
            scale={8}
            blur={2.5}
            far={6}
          />
          <Environment preset="city" />

          {/* Annotation Hotspots */}
          {DEFAULT_ANNOTATIONS.map((ann, idx) => (
            <Html key={idx} position={ann.position} distanceFactor={5} occlude>
              <button
                onClick={() => setActiveAnnotation(activeAnnotation === idx ? null : idx)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-white text-xs font-bold shadow-lg transition-all cursor-pointer select-none ${
                  activeAnnotation === idx
                    ? 'bg-cyan-500 border-cyan-300 scale-125'
                    : 'bg-violet-600 border-violet-400'
                }`}
              >
                {idx + 1}
              </button>
            </Html>
          ))}
        </Suspense>

        <OrbitControls
          enablePan={false}
          minDistance={2}
          maxDistance={8}
          autoRotate
          autoRotateSpeed={0.6}
        />
      </Canvas>

      {/* Annotation Panel */}
      {activeAnnotation !== null && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glassmorphism border border-white/15 rounded-xl px-5 py-3 text-center max-w-xs shadow-xl z-10">
          <p className="text-sm font-bold text-cyan-400">{DEFAULT_ANNOTATIONS[activeAnnotation].label}</p>
          <p className="text-xs text-gray-300 mt-1 leading-relaxed">{DEFAULT_ANNOTATIONS[activeAnnotation].description}</p>
        </div>
      )}

      {/* Controls hint */}
      <div className="absolute top-4 right-4 text-[10px] text-gray-500 font-medium tracking-wide bg-black/40 px-2.5 py-1.5 rounded-full">
        Drag to rotate · Scroll to zoom
      </div>
    </div>
  );
}
