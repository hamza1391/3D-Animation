import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRef } from 'react';

function CustomModel({ selectedIdx, onSelectMesh, isAnimating, materials, highlightType }) {
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current && isAnimating) {
      groupRef.current.rotation.y += 0.01;
      groupRef.current.rotation.x += 0.01;
    }
  });

  // Highlight overlay logic
  const vertices = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
    [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
  ];

  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0], // bottom
    [4, 5], [5, 6], [6, 7], [7, 4], // top
    [0, 4], [1, 5], [2, 6], [3, 7], // sides
  ];

  const faceCenters = [
    [0.51, 0, 0], [-0.51, 0, 0], [0, 0.51, 0], [0, -0.51, 0], [0, 0, 0.51], [0, 0, -0.51],
  ];

  const faceRotations = [
    [0, -Math.PI / 2, 0], // Right (+X)
    [0, Math.PI / 2, 0],  // Left (-X)
    [-Math.PI / 2, 0, 0], // Top (+Y)
    [Math.PI / 2, 0, 0],  // Bottom (-Y)
    [0, 0, 0],           // Front (+Z)
    [0, Math.PI, 0],     // Back (-Z)
  ];

  let overlay = null;
  // Highlight overlays for vertex/edge/face (unchanged)
  if (highlightType === 'vertex') {
    overlay = vertices.map((v, i) => (
      <mesh key={i} position={v}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial color="cyan" emissive="cyan" emissiveIntensity={0.8} />
      </mesh>
    ));
  } else if (highlightType === 'edge') {
    overlay = edges.map(([a, b], i) => (
      <line key={i}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([...vertices[a], ...vertices[b]])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="magenta" linewidth={4} />
      </line>
    ));
  } else if (highlightType === 'face') {
    overlay = faceCenters.map((center, i) => (
      <mesh
        key={i}
        position={center}
        rotation={faceRotations[i]}
      >
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={selectedIdx === i ? 'red' : 'yellow'}
          transparent
          opacity={selectedIdx === i ? 0.7 : 0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    ));
  }

  // Always highlight the selected face (red overlay), regardless of highlightType
  let selectedFaceOverlay = null;
  if (typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5) {
    selectedFaceOverlay = (
      <mesh
        position={faceCenters[selectedIdx]}
        rotation={faceRotations[selectedIdx]}
      >
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color="#fff9b1" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    );
  }

  return (
    <group ref={groupRef} position={[0, 2, 0]} scale={[4, 4, 4]}>
      <mesh
        material={materials}
        onClick={(e) => {
          e.stopPropagation();
          if (onSelectMesh && e.face) {
            console.log('Face clicked, materialIndex:', e.face.materialIndex);
            onSelectMesh(e.face.materialIndex);
          }
        }}
      >
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {overlay}
      {selectedFaceOverlay}
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
    </>
  );
}

export default function Text({ selectedIdx, onSelectMesh, orbitEnabled = true, isAnimating, materials, highlightType }) {
  return (
    <>
      <Lights />
      <CustomModel
        selectedIdx={selectedIdx}
        onSelectMesh={onSelectMesh}
        isAnimating={isAnimating}
        materials={materials}
        highlightType={highlightType}
      />
      {orbitEnabled && <OrbitControls />}
    </>
  );
}