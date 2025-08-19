import { Canvas } from '@react-three/fiber';
import { useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import Text from './components/Text.jsx';
import Switch from './components/Switch.jsx';
import CameraController from './components/CameraController.jsx';
import Panel from './components/Panel.jsx';
import UploadPanel from './components/UploadPanel.jsx';

function App() {
  const [orbitEnabled, setOrbitEnabled] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isOrtho, setIsOrtho] = useState(false);
  const [useLookAt, setUseLookAt] = useState(false);

  const [transform, setTransform] = useState([20, 20, 20]);
  const [rotation, setRotation] = useState({ x: 0, y: 0, z: 0 });
  const [scale, setScale] = useState({ x: 1, y: 1, z: 1 });

  const [appliedTransform, setAppliedTransform] = useState([20, 20, 20]);
  const [appliedRotation, setAppliedRotation] = useState({ x: 0, y: 0, z: 0 });
  const [appliedScale, setAppliedScale] = useState({ x: 1, y: 1, z: 1 });

  const [animationProgress, setAnimationProgress] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);
  const [faceTextures, setFaceTextures] = useState({});
  const [svgFaceProps, setSvgFaceProps] = useState({});
  const [highlightType, setHighlightType] = useState(null); // 'vertex', 'edge', 'face'

  const materials = useMemo(() => [
    new THREE.MeshStandardMaterial({ color: 'orange' }), // right (0)
    new THREE.MeshStandardMaterial({ color: 'blue' }),   // left (1)
    new THREE.MeshStandardMaterial({ color: 'green' }),  // top (2)
    new THREE.MeshStandardMaterial({ color: 'red' }),    // bottom (3)
    new THREE.MeshStandardMaterial({ color: 'purple' }), // front (4)
    new THREE.MeshStandardMaterial({ color: 'yellow' }), // back (5)
  ], []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === '5') {
        setIsOrtho((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCameraMove = (newPos) => {
    console.log('Camera move requested:', newPos);
    setTransform(newPos);
    setAppliedTransform(newPos);
    console.log('Applied transform updated to:', newPos);
  };

  const handlePanelChange = (type, axis, value) => {
    if (type === 'transform') {
      setTransform((prev) => {
        const newTransform = [...prev];
        if (axis === 'x') newTransform[0] = value;
        else if (axis === 'y') newTransform[1] = value;
        else if (axis === 'z') newTransform[2] = value;
        setAppliedTransform(newTransform);
        return newTransform;
      });
    } else if (type === 'rotation') {
      const newRotation = { ...rotation, [axis]: value };
      setRotation(newRotation);
      setAppliedRotation(newRotation);
    } else if (type === 'scale') {
      const newScale = { ...scale, [axis]: value };
      setScale(newScale);
      setAppliedScale(newScale);
    }
  };

  // Function to create or update texture with color
  const createTextureWithColor = (faceIdx, img, transform, rotation, scale, color) => {
    const size = Math.max(img.width, img.height);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Apply color as background
    ctx.fillStyle = color || '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, (size - img.width) / 2, (size - img.height) / 2, img.width, img.height);

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.center.set(0.5, 0.5);

    // Validate inputs
    const offsetX = isNaN(transform.x) ? 0 : Math.max(-1, Math.min(1, transform.x));
    const offsetY = isNaN(transform.y) ? 0 : Math.max(-1, Math.min(1, transform.y));
    const rotationZ = isNaN(rotation.z) ? 0 : rotation.z * Math.PI / 180;
    const scaleX = isNaN(scale.x) || scale.x <= 0 ? 1 : scale.x;
    const scaleY = isNaN(scale.y) || scale.y <= 0 ? 1 : scale.y;

    texture.offset.set(offsetX, offsetY);
    texture.rotation = rotationZ;
    texture.repeat.set(scaleX, scaleY);

    return texture;
  };

  // Updated function to update texture properties with color
  const updateTextureProperties = (faceIdx, transform, rotation, scale, color) => {
    if (typeof faceIdx !== 'number' || faceIdx < 0 || faceIdx > 5) {
      console.error('Invalid faceIdx:', faceIdx);
      return;
    }

    if (!materials[faceIdx] || !materials[faceIdx].map) {
      console.warn(`No texture found for faceIdx ${faceIdx}`);
      return;
    }

    // Recreate texture with updated properties and color
    const currentTexture = materials[faceIdx].map;
    const img = currentTexture.image; // Use the existing texture's image

    const texture = createTextureWithColor(faceIdx, img, transform, rotation, scale, color);

    // Update material
    materials[faceIdx].map = texture;
    materials[faceIdx].color.set('white'); // Keep white to avoid additional tinting
    materials[faceIdx].needsUpdate = true;

    console.log(`Updated texture for face ${faceIdx}: offset=(${texture.offset.x}, ${texture.offset.y}), rotation=${texture.rotation}, scale=(${texture.repeat.x}, ${texture.repeat.y}), color=${color}`);
  };

  // Handle changes to SVG transform, rotation, scale, and color from UploadPanel
  const handleSvgPropsChange = (faceIdx, newProps) => {
    if (typeof faceIdx !== 'number' || faceIdx < 0 || faceIdx > 5) {
      console.error('Invalid faceIdx in handleSvgPropsChange:', faceIdx);
      return;
    }

    setSvgFaceProps((prev) => {
      const updatedProps = {
        ...prev,
        [faceIdx]: {
          ...prev[faceIdx],
          transform: newProps.transform || prev[faceIdx]?.transform || { x: 0, y: 0, z: 0 },
          rotation: newProps.rotation || prev[faceIdx]?.rotation || { x: 0, y: 0, z: 0 },
          scale: newProps.scale || prev[faceIdx]?.scale || { x: 1, y: 1, z: 1 },
          color: newProps.color || prev[faceIdx]?.color || '#ffffff',
        },
      };
      updateTextureProperties(
        faceIdx,
        updatedProps[faceIdx].transform,
        updatedProps[faceIdx].rotation,
        updatedProps[faceIdx].scale,
        updatedProps[faceIdx].color
      );
      return updatedProps;
    });
  };

  const handleUpload = (faceIdx, file, transform, rotation, scale, color) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const texture = createTextureWithColor(faceIdx, img, transform, rotation, scale, color);

        materials[faceIdx].map = texture;
        materials[faceIdx].color.set('white');
        materials[faceIdx].needsUpdate = true;

        setFaceTextures((prev) => ({ ...prev, [faceIdx]: true }));
        setSvgFaceProps((prev) => ({
          ...prev,
          [faceIdx]: {
            transform: { x: texture.offset.x, y: texture.offset.y, z: 0 },
            rotation: { x: 0, y: 0, z: rotation.z },
            scale: { x: texture.repeat.x, y: texture.repeat.y, z: 1 },
            color: color || '#ffffff',
          },
        }));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  console.log('App.jsx: transform =', transform, 'selectedIdx =', selectedIdx, 'svgFaceProps =', svgFaceProps);

  return (
    <div className="w-screen h-screen bg-gray-500 relative">
      <button
        onClick={() => setIsOrtho((prev) => !prev)}
        className="absolute top-5 right-5 px-3 py-2 bg-gray-800 text-white rounded cursor-pointer z-10"
      >
        Switch to {isOrtho ? 'Perspective' : 'Orthographic'} View
      </button>

      <Canvas
        style={{ width: '100vw', height: '100vh' }}
        camera={{ position: appliedTransform, fov: 50 }}
      >
        <Switch
          isOrtho={isOrtho}
          cameraPos={appliedTransform}
          cameraRotation={appliedRotation}
          cameraScale={appliedScale}
          useLookAt={useLookAt}
          animationProgress={animationProgress}
          isAnimating={isAnimating}
        />
        <CameraController isOrtho={isOrtho} onCameraMove={handleCameraMove} />
        <Text
          rotationX={appliedRotation.x}
          rotationY={appliedRotation.y}
          rotationZ={appliedRotation.z}
          selectedIdx={selectedIdx}
          onSelectMesh={setSelectedIdx}
          orbitEnabled={orbitEnabled}
          animationProgress={animationProgress}
          isAnimating={isAnimating}
          materials={materials}
          highlightType={highlightType}
        />
      </Canvas>

      <Panel
        transform={transform}
        rotation={rotation}
        scale={scale}
        onChange={handlePanelChange}
        onReset={() => {
          setTransform([20, 20, 20]);
          setRotation({ x: 0, y: 0, z: 0 });
          setScale({ x: 1, y: 1, z: 1 });
          setAppliedTransform([20, 20, 20]);
          setAppliedRotation({ x: 0, y: 0, z: 0 });
          setAppliedScale({ x: 1, y: 1, z: 1 });
          setOrbitEnabled(true);
          setUseLookAt(true);
          setAnimationProgress(0);
          setIsAnimating(true);
          materials.forEach((mat, idx) => {
            mat.map = null;
            mat.color.set(['orange', 'blue', 'green', 'red', 'purple', 'yellow'][idx]);
            mat.needsUpdate = true;
          });
          setFaceTextures({});
          setSvgFaceProps({});
        }}
        selectedIdx={selectedIdx}
        useLookAt={useLookAt}
        setUseLookAt={setUseLookAt}
        faceTextures={faceTextures}
      />
      <UploadPanel
        selectedIdx={selectedIdx}
        onUpload={handleUpload}
        animationProgress={animationProgress}
        setAnimationProgress={setAnimationProgress}
        isAnimating={isAnimating}
        setIsAnimating={setIsAnimating}
        svgFaceProps={svgFaceProps[selectedIdx] || { transform: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 }, color: '#ffffff' }}
        onSvgPropsChange={handleSvgPropsChange}
        highlightType={highlightType}
        setHighlightType={setHighlightType}
      />
    </div>
  );
}

export default App;