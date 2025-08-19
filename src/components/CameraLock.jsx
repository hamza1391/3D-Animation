import { useThree, useFrame } from '@react-three/fiber';

function CameraLock({ lockCamera }) {
  const { camera } = useThree();

  useFrame(() => {
    if (lockCamera && camera?.position) {
      camera.position.set(2, 0, 45); // Centered over plot, Z=45 for view
      camera.up.set(0, 1, 0); // Standard Y-up for rotation
      camera.lookAt(2, 30, 0); // Center of the plot
    }
  });

  return null;
}

export default CameraLock;