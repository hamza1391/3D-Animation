export default function Panel({ transform, rotation, scale, onChange, onApply, selectedIdx, useLookAt, setUseLookAt }) {
  // Map face indices to their corresponding colors (based on Text.jsx materials)
  const faceColors = {
    0: 'Orange (Right)',
    1: 'Blue (Left)',
    2: 'Green (Top)',
    3: 'Red (Bottom)',
    4: 'Purple (Front)',
    5: 'Yellow (Back)',
  };

  const faceDirections = {
    0: '+X',  // Right (+X)
    1: '-X',  // Left (-X)
    2: '+Y',  // Top (+Y)
    3: '-Y',  // Bottom (-Y)
    4: '+Z',  // Front (+Z)
    5: '-Z',  // Back (-Z)
  };

  return (
    <div className="fixed right-0 top-0 h-full w-72 bg-gray-900 text-white p-4 shadow-lg overflow-y-auto z-50">
      <h2 className="text-xl font-semibold mb-4">Object Controls</h2>

      {/* LookAt Toggle */}
      <div className="mb-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={useLookAt}
            onChange={(e) => setUseLookAt(e.target.checked)}
            className="mr-2"
          />
          <span>Look at Origin</span>
        </label>
      </div>

      <Section title="Transform">
        {['x', 'y', 'z'].map((axis) => (
          <InputField
            key={`transform-${axis}`}
            label={axis.toUpperCase()}
            value={transform[axis === 'x' ? 0 : axis === 'y' ? 1 : 2]}
            onChange={(e) => onChange('transform', axis, parseFloat(e.target.value))}
          />
        ))}
      </Section>

      <Section title="Rotation">
        {['x', 'y', 'z'].map((axis) => (
          <InputField
            key={`rotation-${axis}`}
            label={axis.toUpperCase()}
            value={rotation[axis]}
            onChange={(e) => onChange('rotation', axis, parseFloat(e.target.value))}
          />
        ))}
      </Section>

      <Section title="Scale">
        {['x', 'y', 'z'].map((axis) => (
          <InputField
            key={`scale-${axis}`}
            label={axis.toUpperCase()}
            value={scale[axis]}
            onChange={(e) => onChange('scale', axis, parseFloat(e.target.value))}
          />
        ))}
      </Section>
     

      {typeof selectedIdx === 'number' && (
        <div className="mt-6 p-3 bg-gray-800 rounded">
          <h3 className="text-lg font-medium mb-2">Selected Cube Properties</h3>
          <div className="text-sm">
            <div><strong>Face Color:</strong> {faceColors[selectedIdx] || 'None'}</div>
            <div><strong>Direction:</strong> {faceDirections[selectedIdx] || 'None'}</div>
            <div><strong>Edges:</strong> 12</div>
            <div><strong>Vertices:</strong> 8</div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <div className="grid grid-cols-3 gap-2">{children}</div>
    </div>
  );
}

function InputField({ label, value, onChange }) {
  return (
    <div className="flex flex-col items-start">
      <label className="text-sm mb-1">{label}</label>
      <input
        type="number"
        value={value}
        onChange={onChange}
        className="w-full px-2 py-1 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}