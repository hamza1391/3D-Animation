import React from 'react';

export default function AnimationControl({ animationProgress, setAnimationProgress, isAnimating, setIsAnimating }) {
  return (
    <div className="absolute bottom-20 left-20 bg-white p-4 rounded-lg shadow-lg w-64">
      <h3 className="text-lg font-semibold mb-2">Animation Control</h3>
      <label htmlFor="animation-slider" className="block text-sm font-medium text-gray-700">
        Progress: {animationProgress.toFixed(2)}
      </label>
      <input
        id="animation-slider"
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={animationProgress}
        onChange={(e) => {
          const value = parseFloat(e.target.value);
          setAnimationProgress(value);
          setIsAnimating(value < 0.9); // Stop at 1, start below 0.9
        }}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-600"
      />
      <div className="mt-2 flex justify-between">
        <button
          onClick={() => setIsAnimating(true)}
          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Start
        </button>
        <button
          onClick={() => setIsAnimating(false)}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Stop
        </button>
      </div>
    </div>
  );
}