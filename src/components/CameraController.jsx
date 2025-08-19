
import { useEffect } from 'react';

export default function CameraController({ isOrtho, onCameraMove }) {
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (!isOrtho) return;
			if (e.key === '1') {
				onCameraMove([20, 0, 0]); // Move camera to x=20
			} else if (e.key === '7') {
				onCameraMove([20, 90, 0]); // Move camera to y=90, x=20 for top-down view
			} else if (e.key === '3') {
				onCameraMove([-20, 0, 0]); // Move camera to -x axis at 45
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isOrtho, onCameraMove]);
	return null;
}
