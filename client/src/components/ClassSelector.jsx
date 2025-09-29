/* ClassSelector.jsx */
// Component for selecting train car class with custom SVG buttons

/* Train Car button */
import './TrainCarButton.css';

const TrainCarButton = ({ selected, onClick, label, className = "" }) => {
  return (
    <div 
      className={`train-car-button ${selected ? 'selected' : ''} ${className}`}
      onClick={onClick}
      style={{ 
        cursor: 'pointer',
        display: 'inline-block',
        margin: '0 5px'
      }}
    >
      <svg width="100" height="60" viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg">
        {/* Main train car body */}
        <rect 
          x="5" y="15" width="90" height="30" 
          rx="3" ry="3"
          fill={selected ? "#8b5cf6" : "#f8f9fa"}
          stroke={selected ? "#7c3aed" : "#6c757d"}
          strokeWidth="2"
        />
        {/* Windows */}
        <rect x="12" y="22" width="12" height="8" rx="1" fill="#fff" stroke="#333" strokeWidth="1"/>
        <rect x="28" y="22" width="12" height="8" rx="1" fill="#fff" stroke="#333" strokeWidth="1"/>
        <rect x="44" y="22" width="12" height="8" rx="1" fill="#fff" stroke="#333" strokeWidth="1"/>
        <rect x="60" y="22" width="12" height="8" rx="1" fill="#fff" stroke="#333" strokeWidth="1"/>
        <rect x="76" y="22" width="12" height="8" rx="1" fill="#fff" stroke="#333" strokeWidth="1"/>
        {/* Wheels */}
        <circle cx="20" cy="50" r="6" fill="#333" stroke="#666" strokeWidth="1"/>
        <circle cx="80" cy="50" r="6" fill="#333" stroke="#666" strokeWidth="1"/>
        {/* Wheel centers */}
        <circle cx="20" cy="50" r="3" fill="#666"/>
        <circle cx="80" cy="50" r="3" fill="#666"/>
        {/* Coupling connections */}
        <rect x="0" y="28" width="8" height="4" fill="#666"/>
        <rect x="92" y="28" width="8" height="4" fill="#666"/>
      </svg>
      <div 
        className="car-label" 
        style={{ 
          textAlign: 'center', 
          fontSize: '12px', 
          marginTop: '5px',
          fontWeight: selected ? '600' : '400',
          color: selected ? '#7c3aed' : '#333'
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ClassSelector component
const ClassSelector = ({ selectedClass, onSelect }) => {
  const classes = [
    { key: 'first', label: 'First Class' },
    { key: 'second', label: 'Second Class' },
    { key: 'economy', label: 'Economy Class' }
  ];
  
  return (
    <div className="class-selector">
      <div className="train-cars-container mb-3">
        {classes.map((cls) => (
          <TrainCarButton
            key={cls.key}
            selected={cls.key === selectedClass}
            onClick={() => onSelect(cls.key)}
            label={cls.label}
          />
        ))}
      </div>
    </div>
  );
};

export default ClassSelector;
