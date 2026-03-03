/**
 * Interactive Image Editor Component
 * Combined editor for uploading images and defining variable regions
 * with live preview, drag-to-move, resize handles, and keyboard shortcuts
 */

import React, { useState, useMemo, useCallback } from 'react';
import ImageUploader from './ImageUploader';
import RegionSelector from './RegionSelector';
import RegionConfigPanel from './RegionConfigPanel';
import { addRegion, updateRegion, removeRegion } from '../../utils/imageRenderer';
import './ImageEditor.css';

const ImageEditor = ({ imageConfig, onChange }) => {
  const [selectedRegionId, setSelectedRegionId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [testVariables, setTestVariables] = useState({});
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const selectedRegion = imageConfig?.regions?.find(r => r.id === selectedRegionId);

  // Extract variable names from all region templates
  const variableNames = useMemo(() => {
    if (!imageConfig?.regions) return [];
    const vars = new Set();
    imageConfig.regions.forEach(region => {
      const matches = region.template?.matchAll(/\{\{(\w+)\}\}/g);
      if (matches) {
        for (const match of matches) {
          vars.add(match[1]);
        }
      }
    });
    return Array.from(vars);
  }, [imageConfig?.regions]);

  // Save state for undo
  const saveToHistory = useCallback((newConfig) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.stringify(newConfig));
    // Keep last 20 states
    if (newHistory.length > 20) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const handleImageLoad = (newConfig) => {
    saveToHistory(newConfig);
    onChange(newConfig);
    setSelectedRegionId(null);
  };

  const handleAddRegion = (region) => {
    const updated = addRegion(imageConfig, region);
    saveToHistory(updated);
    onChange(updated);
    setSelectedRegionId(region.id);
  };

  const handleUpdateRegion = (updatedRegion) => {
    const updated = updateRegion(imageConfig, updatedRegion.id, updatedRegion);
    onChange(updated);
  };

  const handleUpdateRegionFinal = (updatedRegion) => {
    const updated = updateRegion(imageConfig, updatedRegion.id, updatedRegion);
    saveToHistory(updated);
    onChange(updated);
  };

  const handleDeleteRegion = (regionId) => {
    const updated = removeRegion(imageConfig, regionId);
    saveToHistory(updated);
    onChange(updated);
    setSelectedRegionId(null);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      onChange(JSON.parse(history[newIndex]));
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      onChange(JSON.parse(history[newIndex]));
    }
  };

  const handleTestVariableChange = (varName, value) => {
    setTestVariables(prev => ({
      ...prev,
      [varName]: value
    }));
  };

  return (
    <div className="image-editor">
      <div className="editor-section">
        <h4>1. Upload Base Image</h4>
        <ImageUploader 
          currentImage={imageConfig}
          onImageLoad={handleImageLoad}
        />
      </div>
      
      {imageConfig?.src && (
        <>
          <div className="editor-section">
            <div className="section-header">
              <h4>2. Define Variable Regions</h4>
              <div className="editor-controls">
                <button 
                  onClick={handleUndo} 
                  disabled={historyIndex <= 0}
                  className="icon-btn"
                  title="Undo (Ctrl+Z)"
                >
                  ↩
                </button>
                <button 
                  onClick={handleRedo} 
                  disabled={historyIndex >= history.length - 1}
                  className="icon-btn"
                  title="Redo (Ctrl+Y)"
                >
                  ↪
                </button>
                <label className="toggle-control">
                  <input 
                    type="checkbox" 
                    checked={snapToGrid} 
                    onChange={(e) => setSnapToGrid(e.target.checked)}
                  />
                  <span>Snap to grid</span>
                </label>
                <label className="toggle-control">
                  <input 
                    type="checkbox" 
                    checked={showPreview} 
                    onChange={(e) => setShowPreview(e.target.checked)}
                  />
                  <span>Live preview</span>
                </label>
              </div>
            </div>
            <RegionSelector
              imageConfig={imageConfig}
              onRegionAdd={handleAddRegion}
              onRegionUpdate={handleUpdateRegion}
              onRegionSelect={setSelectedRegionId}
              onRegionDelete={handleDeleteRegion}
              selectedRegionId={selectedRegionId}
              testVariables={testVariables}
              showPreview={showPreview}
              snapToGrid={snapToGrid}
              gridSize={10}
            />
          </div>
          
          {showPreview && variableNames.length > 0 && (
            <div className="editor-section preview-vars-section">
              <h4>Test Variables</h4>
              <p className="section-hint">Enter values to preview how they appear in regions</p>
              <div className="test-variables-grid">
                {variableNames.map(varName => (
                  <div key={varName} className="test-var-input">
                    <label>{`{{${varName}}}`}</label>
                    <input
                      type="text"
                      value={testVariables[varName] || ''}
                      onChange={(e) => handleTestVariableChange(varName, e.target.value)}
                      placeholder={`Value for ${varName}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="editor-section">
            <h4>3. Configure Selected Region</h4>
            <RegionConfigPanel
              region={selectedRegion}
              onChange={handleUpdateRegionFinal}
              onDelete={handleDeleteRegion}
            />
          </div>
          
          {imageConfig.regions?.length > 0 && (
            <div className="editor-section">
              <h4>All Regions ({imageConfig.regions.length})</h4>
              <ul className="regions-list">
                {imageConfig.regions.map(r => (
                  <li 
                    key={r.id}
                    className={`region-list-item ${r.id === selectedRegionId ? 'selected' : ''}`}
                    onClick={() => setSelectedRegionId(r.id)}
                  >
                    <span className="region-name">{r.template || r.id}</span>
                    <span className="region-dims">
                      {r.width}×{r.height} at ({r.x}, {r.y})
                    </span>
                    <button 
                      className="delete-region-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRegion(r.id);
                      }}
                      title="Delete region"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ImageEditor;

// Also export individual components
export { ImageUploader, RegionSelector, RegionConfigPanel };
