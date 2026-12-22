"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import { CanvasTexture, Group, RepeatWrapping, SRGBColorSpace } from "three";

function createCrochetTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the crochet texture.");
  context.fillStyle = "#fffaf0";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = -1; row < 5; row += 1) {
    for (let column = -1; column < 5; column += 1) {
      const x = column * 32 + (row % 2 ? 16 : 0);
      const y = row * 32;
      context.beginPath();
      context.ellipse(x, y, 12, 16, 0, 0, Math.PI * 2);
      context.strokeStyle = "rgba(177, 137, 100, 0.86)";
      context.lineWidth = 4;
      context.stroke();
      context.beginPath();
      context.ellipse(x - 2, y - 2, 8, 11, 0, Math.PI, Math.PI * 2);
      context.strokeStyle = "rgba(255, 255, 255, 0.95)";
      context.lineWidth = 2.5;
      context.stroke();
      context.beginPath();
      context.moveTo(x + 4, y + 6);
      context.lineTo(x + 8, y + 10);
      context.strokeStyle = "rgba(156, 112, 82, 0.7)";
      context.lineWidth = 2;
      context.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function Blossom({ position, scale = 1, texture }: { position: [number, number, number]; scale?: number; texture: CanvasTexture }) {
  return (
    <group position={position} scale={scale}>
      {Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2;
        return <mesh key={index} position={[Math.cos(angle) * 0.085, Math.sin(angle) * 0.085, 0]} rotation={[0, 0, angle]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.105, 12, 10]} />
          <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={0.055} color={index % 2 ? "#fffdf3" : "#f8f2dd"} roughness={0.94} />
        </mesh>;
      })}
      <mesh position={[0, 0, 0.055]}><sphereGeometry args={[0.055, 14, 14]} /><meshStandardMaterial map={texture} bumpMap={texture} bumpScale={0.012} color="#d3ab64" roughness={0.84} /></mesh>
    </group>
  );
}

function Gajra() {
  const group = useRef<Group>(null);
  const dragX = useRef<number | null>(null);
  const crochetTexture = useMemo(() => createCrochetTexture(), []);
  useFrame((_, delta) => { if (group.current && dragX.current === null) group.current.rotation.y += delta * 0.14; });
  const blossoms = Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2;
    const radius = 1.05 + Math.sin(index * 2.4) * 0.045;
    return <Blossom key={index} position={[Math.cos(angle) * radius, Math.sin(angle) * radius * 0.83, Math.sin(angle * 2) * 0.12]} scale={0.76 + Math.sin(index) * 0.1} texture={crochetTexture} />;
  });
  return <group
    ref={group}
    rotation={[0.3, 0, -0.18]}
    onPointerDown={(event) => { dragX.current = event.clientX; event.stopPropagation(); }}
    onPointerMove={(event) => {
      if (dragX.current === null || !group.current) return;
      group.current.rotation.y += (event.clientX - dragX.current) * 0.012;
      dragX.current = event.clientX;
    }}
    onPointerUp={() => { dragX.current = null; }}
    onPointerLeave={() => { dragX.current = null; }}
  >{blossoms}</group>;
}

export function GajraScene() {
  return (
    <div className="gajra-canvas" aria-label="A gently rotating 3D crochet jasmine gajra with visible yarn stitches">
      <div className="gajra-halo" />
      <Canvas camera={{ position: [0, 0, 4.5], fov: 40 }} dpr={[1, 1.5]} fallback={<div className="gajra-fallback">✿　✿　✿<br />A crochet circle of jasmine</div>}>
        <Suspense fallback={null}>
          <ambientLight intensity={2.2} />
          <directionalLight position={[3, 4, 5]} intensity={3} />
          <pointLight position={[-3, -2, 3]} color="#f4cfac" intensity={2} />
          <Gajra />
        </Suspense>
      </Canvas>
      <div className="gajra-caption">CROCHETED · STITCH BY STITCH</div>
    </div>
  );
}
