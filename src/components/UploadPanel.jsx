import React, { useEffect, useState } from 'react';

export default function UploadPanel({ selectedIdx, onUpload, animationProgress, setAnimationProgress, isAnimating, setIsAnimating, svgFaceProps, onSvgPropsChange, highlightType, setHighlightType }) {
  const [file, setFile] = useState(null);
  const [svgTransform, setSvgTransform] = useState(svgFaceProps.transform);
  const [svgRotation, setSvgRotation] = useState(svgFaceProps.rotation);
  const [svgScale, setSvgScale] = useState(svgFaceProps.scale);
  const [svgColor, setSvgColor] = useState(svgFaceProps.color || '#ffffff');

  // Update local state when selectedIdx or svgFaceProps change
  useEffect(() => {
    setSvgTransform(svgFaceProps.transform);
    setSvgRotation(svgFaceProps.rotation);
    setSvgScale(svgFaceProps.scale);
    setSvgColor(svgFaceProps.color || '#ffffff');
  }, [selectedIdx, svgFaceProps]);

  console.log('UploadPanel.jsx: selectedIdx =', selectedIdx, 'svgTransform =', svgTransform, 'svgRotation =', svgRotation, 'svgScale =', svgScale, 'svgColor =', svgColor, 'highlightType =', highlightType);

  const faceNames = ['Right', 'Left', 'Top', 'Bottom', 'Front', 'Back'];
  const selectedFace = typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5 ? faceNames[selectedIdx] : 'None';

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (file && typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5) {
      onUpload(selectedIdx, file, svgTransform, svgRotation, svgScale, svgColor);
      setFile(null);
    } else {
      alert('Please select a valid cube face and upload an image file (SVG, PNG, or JPG).');
    }
  };

  const handleHighlight = (type) => {
    setHighlightType(type === highlightType ? null : type); // Toggle off if clicked again
  };

  const handleSvgTransformChange = (axis, value) => {
    const parsedValue = parseFloat(value);
    const newValue = isNaN(parsedValue) ? 0 : Math.max(-1, Math.min(1, parsedValue));
    const newTransform = { ...svgTransform, [axis]: newValue };
    setSvgTransform(newTransform);
    if (typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5) {
      onSvgPropsChange(selectedIdx, { transform: newTransform });
    }
  };

  const handleSvgRotationChange = (axis, value) => {
    const parsedValue = parseFloat(value);
    const newValue = isNaN(parsedValue) ? 0 : parsedValue;
    const newRotation = { ...svgRotation, [axis]: newValue };
    setSvgRotation(newRotation);
    if (typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5) {
      onSvgPropsChange(selectedIdx, { rotation: newRotation });
    }
  };

  const handleSvgScaleChange = (axis, value) => {
    const parsedValue = parseFloat(value);
    const newValue = isNaN(parsedValue) || parsedValue <= 0 ? 1 : parsedValue;
    const newScale = { ...svgScale, [axis]: newValue };
    setSvgScale(newScale);
    if (typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5) {
      onSvgPropsChange(selectedIdx, { scale: newScale });
    }
  };

  const handleSvgColorChange = (value) => {
    setSvgColor(value);
    if (typeof selectedIdx === 'number' && selectedIdx >= 0 && selectedIdx <= 5) {
      onSvgPropsChange(selectedIdx, { color: value });
    }
  };

  return (
    <div className="fixed left-0 top-0 h-full w-72 bg-gray-900 text-white p-4 shadow-lg overflow-y-auto z-50 flex flex-col justify-between">
      {/* Highlight Controls */}
      <div className="flex justify-between mb-4">
        <button
          className={`px-3 py-1 rounded ${highlightType === 'vertex' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'} text-white font-semibold transition-colors`}
          onClick={() => handleHighlight('vertex')}
        >
          Vertex
        </button>
        <button
          className={`px-3 py-1 rounded ${highlightType === 'edge' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'} text-white font-semibold transition-colors`}
          onClick={() => handleHighlight('edge')}
        >
          Edges
        </button>
        <button
          className={`px-3 py-1 rounded ${highlightType === 'face' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'} text-white font-semibold transition-colors`}
          onClick={() => handleHighlight('face')}
        >
          Face
        </button>
      </div>
      {/* Upload Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Upload Image to Face</h2>
        {/* SVG Transform Controls */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">SVG Transform</h3>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {['x', 'y', 'z'].map((axis) => (
              <input
                key={axis}
                type="number"
                step="0.1"
                value={svgTransform[axis]}
                onChange={(e) => handleSvgTransformChange(axis, e.target.value)}
                placeholder={axis.toUpperCase()}
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700"
              />
            ))}
          </div>
          <h3 className="text-lg font-semibold mb-2">SVG Rotation</h3>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {['x', 'y', 'z'].map((axis) => (
              <input
                key={axis}
                type="number"
                step="1"
                value={svgRotation[axis]}
                onChange={(e) => handleSvgRotationChange(axis, e.target.value)}
                placeholder={axis.toUpperCase()}
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700"
              />
            ))}
          </div>
          <h3 className="text-lg font-semibold mb-2">SVG Scale</h3>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {['x', 'y', 'z'].map((axis) => (
              <input
                key={axis}
                type="number"
                step="0.1"
                value={svgScale[axis]}
                onChange={(e) => handleSvgScaleChange(axis, e.target.value)}
                placeholder={axis.toUpperCase()}
                className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700"
              />
            ))}
          </div>
          <h3 className="text-lg font-semibold mb-2">SVG Color</h3>
          <input
            type="color"
            value={svgColor}
            onChange={(e) => handleSvgColorChange(e.target.value)}
            className="w-full h-10 rounded bg-gray-800 border border-gray-700 cursor-pointer"
          />
        </div>
        <p className="mb-4">Selected Face: {selectedFace}</p>
        <input
          type="file"
          accept="image/svg+xml, image/png, image/jpeg"
          onChange={handleFileChange}
          className="mb-4 w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700"
        />
        <button
          onClick={handleSubmit}
          disabled={!file || selectedIdx === null || selectedIdx < 0 || selectedIdx > 5}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-600 w-full"
        >
          Upload
        </button>
      </div>
      {/* Animation Control Section */}
      <div className="mt-6">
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
            setIsAnimating(value < 1);
          }}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-600 mb-2"
        />
        <div className="flex justify-between">
          <button
            onClick={() => setIsAnimating(true)}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 flex-1 mr-1"
          >
            Start
          </button>
          <button
            onClick={() => setIsAnimating(false)}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 flex-1 ml-1"
          >
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}