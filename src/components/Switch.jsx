import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Grid } from '@react-three/drei';

export default function Switch({ isOrtho, cameraPos, cameraRotation, cameraScale, useLookAt }) {
  const { set, size, camera: currentCamera } = useThree();
  const aspect = size.width / size.height;
  const cameraRef = useRef(currentCamera); // Store the current camera instance

  useEffect(() => {
    console.log('Input values:', { isOrtho, cameraPos, cameraRotation, cameraScale, useLookAt });

    let newCamera = cameraRef.current; // Use existing camera to preserve position

    // Update projection type based on isOrtho
    if (isOrtho) {
      const frustumSize = 40;
      newCamera = new THREE.OrthographicCamera(
        (frustumSize * aspect) / -2,
        (frustumSize * aspect) / 2,
        frustumSize / 2,
        frustumSize / -2,
        0.1,
        1000
      );
      newCamera.zoom = cameraScale.x || 1;
    } else {
      newCamera = new THREE.PerspectiveCamera(30, aspect, 0.1, 1000); // Reduced FOV to 30
    }

    // Preserve the current position
    newCamera.position.copy(cameraRef.current.position);

    // Apply world-axis rotations only if intended
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const rotX = clamp(isNaN(cameraRotation.x) ? 0 : cameraRotation.x, -180, 180);
    const rotY = clamp(isNaN(cameraRotation.y) ? 0 : cameraRotation.y, -180, 180);
    const rotZ = clamp(isNaN(cameraRotation.z) ? 0 : cameraRotation.z, -180, 180);

    if (rotX !== 0 || rotY !== 0 || rotZ !== 0) {
      const quaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          THREE.MathUtils.degToRad(rotZ),
          THREE.MathUtils.degToRad(rotY),
          THREE.MathUtils.degToRad(rotX),
          'ZYX'
        )
      );
      newCamera.quaternion.multiply(quaternion); // Apply rotation after position
    }

    // Look at origin to keep objects centered
    newCamera.lookAt(0, 0, 0);

    if (useLookAt) {
      console.log('Applied lookAt with world-axis rotations:', { rotX, rotY, rotZ });
    } else {
      console.log('Applied world-axis rotations without forced lookAt:', { rotX, rotY, rotZ });
    }

    console.log('Camera position:', newCamera.position.toArray());
    console.log('Camera rotation (radians):', [
      newCamera.rotation.x,
      newCamera.rotation.y,
      newCamera.rotation.z
    ]);
    console.log('Camera direction:', newCamera.getWorldDirection(new THREE.Vector3()).toArray());

    newCamera.updateProjectionMatrix();
    set({ camera: newCamera });
    cameraRef.current = newCamera; // Update ref with new camera instance
  }, [isOrtho, aspect, cameraRotation, cameraScale, useLookAt, set]);

  useEffect(() => {
    // Update position only when cameraPos changes
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const posX = clamp(isNaN(cameraPos[0]) ? 20 : cameraPos[0], -1000, 1000);
    const posY = clamp(isNaN(cameraPos[1]) ? 0 : cameraPos[1], -1000, 1000);
    const posZ = clamp(isNaN(cameraPos[2]) ? 20 : cameraPos[2], -1000, 1000);
    console.log('Clamped position from cameraPos:', [posX, posY, posZ]);

    cameraRef.current.position.set(posX, posY, posZ);

    // Apply rotations if any
    const rotX = clamp(isNaN(cameraRotation.x) ? 0 : cameraRotation.x, -180, 180);
    const rotY = clamp(isNaN(cameraRotation.y) ? 0 : cameraRotation.y, -180, 180);
    const rotZ = clamp(isNaN(cameraRotation.z) ? 0 : cameraRotation.z, -180, 180);

    if (rotX !== 0 || rotY !== 0 || rotZ !== 0) {
      const quaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          THREE.MathUtils.degToRad(rotZ),
          THREE.MathUtils.degToRad(rotY),
          THREE.MathUtils.degToRad(rotX),
          'ZYX'
        )
      );
      let position = new THREE.Vector3(posX, posY, posZ);
      position.applyQuaternion(quaternion);
      cameraRef.current.position.copy(position);
    }

    cameraRef.current.lookAt(0, 0, 0);
    cameraRef.current.updateProjectionMatrix();
    set({ camera: cameraRef.current });
  }, [cameraPos, cameraRotation, set]);

  // Conditionally render grid helper in orthographic mode using @react-three/drei Grid
  return isOrtho ? (
    <>
      <Grid args={[400, 40]} position={[0, 0, 0]} cellColor="gray" sectionColor="gray" /> {/* XZ plane */}
      {/* <Grid args={[400, 40]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]} cellColor="gray" sectionColor="gray" /> XY plane */}
      <Grid args={[400, 40]} rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0]} cellColor="gray" sectionColor="gray" /> YZ plane
    </>
  ) : null;
}