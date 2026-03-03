/**
 * Region Config Panel Component
 * Configure text template and styling for a selected region
 */

import React from 'react';
import './ImageEditor.css';

const RegionConfigPanel = ({ region, onChange, onDelete }) => {
  if (!region) {
    return (
      <div className="region-config-panel empty">
        <p>Select a region to configure its properties</p>
      </div>
    );
  }

  const handleChange = (field, value) => {
    if (field.startsWith('style.')) {
      const styleField = field.replace('style.', '');
      onChange({
        ...region,
        style: {
          ...region.style,
          [styleField]: value
        }
      });
    } else {
      onChange({
        ...region,
        [field]: value
      });
    }
  };

  return (
    <div className="region-config-panel">
      <h4>Region Settings</h4>
      
      <div className="config-group">
        <label>Text Template</label>
        <input
          type="text"
          value={region.template || ''}
          onChange={(e) => handleChange('template', e.target.value)}
          placeholder="e.g., v = {{velocity}} m/s"
        />
        <span className="config-hint">
          Use {'{{varName}}'} for variables
        </span>
      </div>
      
      <div className="config-row">
        <div className="config-group half">
          <label>X Position</label>
          <input
            type="number"
            value={region.x || 0}
            onChange={(e) => handleChange('x', parseInt(e.target.value) || 0)}
          />
        </div>
        <div className="config-group half">
          <label>Y Position</label>
          <input
            type="number"
            value={region.y || 0}
            onChange={(e) => handleChange('y', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>
      
      <div className="config-row">
        <div className="config-group half">
          <label>Width</label>
          <input
            type="number"
            value={region.width || 100}
            onChange={(e) => handleChange('width', parseInt(e.target.value) || 100)}
          />
        </div>
        <div className="config-group half">
          <label>Height</label>
          <input
            type="number"
            value={region.height || 30}
            onChange={(e) => handleChange('height', parseInt(e.target.value) || 30)}
          />
        </div>
      </div>
      
      <h5>Text Style</h5>
      
      <div className="config-group">
        <label>Font Size (px)</label>
        <input
          type="number"
          value={region.style?.fontSize || 16}
          onChange={(e) => handleChange('style.fontSize', parseInt(e.target.value) || 16)}
          min={8}
          max={72}
        />
      </div>
      
      <div className="config-group">
        <label>Font Family</label>
        <select
          value={region.style?.fontFamily || 'Arial'}
          onChange={(e) => handleChange('style.fontFamily', e.target.value)}
        >
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Courier New">Courier New</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
        </select>
      </div>
      
      <div className="config-group">
        <label>Text Color</label>
        <input
          type="color"
          value={region.style?.color || '#000000'}
          onChange={(e) => handleChange('style.color', e.target.value)}
        />
      </div>
      
      <div className="config-group">
        <label>Alignment</label>
        <select
          value={region.style?.align || 'left'}
          onChange={(e) => handleChange('style.align', e.target.value)}
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>
      
      <div className="config-group">
        <label>Background Color (optional)</label>
        <div className="color-with-clear">
          <input
            type="color"
            value={region.style?.backgroundColor || '#ffffff'}
            onChange={(e) => handleChange('style.backgroundColor', e.target.value)}
          />
          <button 
            className="clear-color-btn"
            onClick={() => handleChange('style.backgroundColor', null)}
          >
            Clear
          </button>
        </div>
      </div>
      
      <button className="delete-region-btn" onClick={() => onDelete(region.id)}>
        Delete Region
      </button>
    </div>
  );
};

export default RegionConfigPanel;
