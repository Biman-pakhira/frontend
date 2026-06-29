'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Text, Box, Environment, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import Link from 'next/link';
import { ChevronLeft, Move } from 'lucide-react';

interface ShowroomProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  images: string[];
}

function ShelfProduct({ position, product }: { position: [number, number, number]; product?: ShowroomProduct }) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 1.5;
    }
  });

  return (
    <group position={position}>
      {/* Product display box */}
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial
          color={hovered ? '#7C3AED' : '#1a1f36'}
          roughness={0.2}
          metalness={0.8}
          emissive={hovered ? '#3b0ca8' : '#000000'}
          emissiveIntensity={hovered ? 0.4 : 0}
        />
      </mesh>

      {/* Product HUD */}
      {product && hovered && (
        <Html position={[0, 1, 0]} center distanceFactor={4}>
          <div className="glassmorphism border border-white/20 rounded-xl px-4 py-3 text-center max-w-[180px] pointer-events-auto shadow-2xl">
            <p className="text-white font-bold text-sm leading-tight">{product.name}</p>
            <p className="text-cyan-400 text-xs font-bold mt-1">${product.price.toFixed(2)}</p>
            <Link
              href={`/products/${product.slug}`}
              className="mt-2 block text-[10px] px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-full font-semibold transition-all"
            >
              View Details →
            </Link>
          </div>
        </Html>
      )}

      {/* Product label */}
      {product && (
        <Text
          position={[0, -0.45, 0]}
          fontSize={0.08}
          color="#9CA3AF"
          anchorX="center"
          anchorY="top"
          maxWidth={0.8}
        >
          {product.name.substring(0, 20)}
        </Text>
      )}
    </group>
  );
}

function Shelf({ position, products }: { position: [number, number, number]; products: ShowroomProduct[] }) {
  return (
    <group position={position}>
      {/* Shelf plank */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[3.5, 0.08, 0.7]} />
        <meshStandardMaterial color="#0d1424" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Product slots */}
      {products.slice(0, 3).map((prod, idx) => (
        <ShelfProduct
          key={prod._id}
          position={[(-1.2 + idx * 1.2) as number, 0.4, 0]}
          product={prod}
        />
      ))}
    </group>
  );
}

function ShowroomEnvironment({ products }: { products: ShowroomProduct[] }) {
  const chunks = Array.from({ length: 4 }, (_, i) =>
    products.slice(i * 3, i * 3 + 3)
  );

  return (
    <>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#080c18" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0a0e1a" />
      </mesh>

      {/* Back walls */}
      {[-1, 1].map((side, idx) => (
        <mesh key={idx} position={[0, 3, side * -18]} receiveShadow>
          <planeGeometry args={[40, 15]} />
          <meshStandardMaterial color="#0c1120" roughness={0.9} />
        </mesh>
      ))}

      {/* Shelves arranged on both sides of an aisle */}
      {chunks.map((chunk, idx) => (
        <Shelf
          key={idx}
          position={[
            (idx % 2 === 0 ? -4 : 4) as number,
            0 as number,
            (-4 + Math.floor(idx / 2) * 6) as number,
          ]}
          products={chunk}
        />
      ))}

      {/* Ambient lighting grid on ceiling */}
      {[-10, -5, 0, 5, 10].map((x, xi) =>
        [-10, -5, 0, 5, 10].map((z, zi) => (
          <pointLight
            key={`${xi}-${zi}`}
            position={[x, 6, z]}
            intensity={0.4}
            color="#7C3AED"
            distance={8}
          />
        ))
      )}

      {/* Store entrance glowing sign */}
      <Text
        position={[0, 3.5, -14]}
        fontSize={0.6}
        color="#06B6D4"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.08}
      >
        IMMERSASHOP
      </Text>
      <Text
        position={[0, 2.8, -14]}
        fontSize={0.2}
        color="#9CA3AF"
        anchorX="center"
        anchorY="middle"
      >
        Premium AR/VR Showroom
      </Text>
    </>
  );
}

// WASD Camera Controller
function WASDController() {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const speed = 0.06;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { keys.current[e.code] = true; };
    const onKeyUp = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame(() => {
    direction.current.set(0, 0, 0);
    const forward = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
    const right = new THREE.Vector3(Math.cos(camera.rotation.y), 0, -Math.sin(camera.rotation.y));

    if (keys.current['KeyW'] || keys.current['ArrowUp']) direction.current.add(forward);
    if (keys.current['KeyS'] || keys.current['ArrowDown']) direction.current.sub(forward);
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) direction.current.sub(right);
    if (keys.current['KeyD'] || keys.current['ArrowRight']) direction.current.add(right);

    if (direction.current.length() > 0) {
      direction.current.normalize().multiplyScalar(speed);
      camera.position.add(direction.current);
      // Keep Y locked
      camera.position.y = 0.5;
    }
  });

  return null;
}

export default function VRShowroomPage() {
  const [products, setProducts] = useState<ShowroomProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050/api'}/products?limit=12`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="relative w-full h-[calc(100vh-64px)] bg-[#0A0E1A] overflow-hidden">
      {/* Back button */}
      <Link
        href="/"
        className="absolute top-4 left-4 z-20 flex items-center gap-2 px-4 py-2 glassmorphism border border-white/15 rounded-full text-sm font-semibold text-gray-300 hover:text-white transition-all hover:border-white/30"
      >
        <ChevronLeft className="w-4 h-4" />
        Exit Showroom
      </Link>

      {/* Entry overlay */}
      {!entered && (
        <div className="absolute inset-0 z-20 bg-[#0A0E1A]/90 backdrop-blur-md flex flex-col items-center justify-center gap-6">
          <div className="text-center flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Virtual Reality</span>
            <h1 className="text-5xl font-extrabold tracking-tight">VR Showroom</h1>
            <p className="text-gray-400 max-w-md text-sm leading-relaxed">
              Walk through our 3D virtual store. Navigate with <kbd className="px-2 py-0.5 rounded bg-white/10 text-white text-xs font-mono">WASD</kbd> keys. Hover over products to inspect them.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center text-xs text-gray-400 mt-2">
            <div className="glassmorphism px-4 py-3 rounded-xl border border-white/10">
              <kbd className="font-mono font-bold text-white">W A S D</kbd>
              <p className="mt-1">Move Around</p>
            </div>
            <div className="glassmorphism px-4 py-3 rounded-xl border border-white/10">
              <Move className="w-5 h-5 mx-auto mb-1 text-white" />
              <p>Hover Products to Inspect</p>
            </div>
          </div>

          <button
            onClick={() => setEntered(true)}
            id="enter-vr-showroom-btn"
            className="mt-4 px-10 py-4 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-extrabold rounded-full tracking-wide shadow-2xl shadow-violet-600/20 hover:scale-105 transition-all text-base"
          >
            Enter Showroom
          </button>
        </div>
      )}

      {/* Controls hint */}
      {entered && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 glassmorphism border border-white/10 rounded-full px-4 py-2 text-xs text-gray-400">
          <kbd className="font-mono font-bold text-white">WASD</kbd> to move · Hover products to inspect
        </div>
      )}

      {loading ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
        </div>
      ) : (
        <Canvas
          shadows
          camera={{ position: [0, 0.5, 10], fov: 70 }}
          gl={{ antialias: true }}
        >
          <PerspectiveCamera makeDefault position={[0, 0.5, 10]} fov={70} />
          <ambientLight intensity={0.3} />
          <directionalLight position={[10, 20, 5]} intensity={1} castShadow />
          <Suspense fallback={null}>
            <ShowroomEnvironment products={products} />
            <Environment preset="night" />
          </Suspense>
          {entered && <WASDController />}
        </Canvas>
      )}
    </div>
  );
}
