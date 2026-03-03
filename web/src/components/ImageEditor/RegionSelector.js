/**
 * Interactive Region Selector Component
 * Canvas overlay for drawing, moving, resizing, and selecting text regions
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import './ImageEditor.css';

const HANDLE_SIZE = 10;
const MIN_REGION_SIZE = 20;

const RegionSelector = ({ 
  imageConfig, 
  onRegionAdd, 
  onRegionUpdate,
  onRegionSelect, 
  onRegionDelete,
  selectedRegionId,
  testVariables = {},
  showPreview = false,
  snapToGrid = false,
  gridSize = 10
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  
  // Interaction state
  const [mode, setMode] = useState('idle'); // 'idle', 'drawing', 'moving', 'resizing'
  const [startPoint, setStartPoint] = useState(null);
  const [currentRect, setCurrentRect] = useState(null);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [hoveredRegionId, setHoveredRegionId] = useState(null);
  const [hoveredHandle, setHoveredHandle] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Calculate scale to fit container
  useEffect(() => {
    if (!containerRef.current || !imageConfig?.src) return;
    
    const containerWidth = containerRef.current.clientWidth;
    const maxWidth = Math.min(containerWidth - 20, 800);
    const newScale = Math.min(1, maxWidth / imageConfig.width);
    setScale(newScale);
  }, [imageConfig]);

  const effectiveScale = scale * zoom;

  // Snap value to grid if enabled
  const snap = useCallback((value) => {
    if (!snapToGrid) return value;
    return Math.round(value / gridSize) * gridSize;
  }, [snapToGrid, gridSize]);

  // Get resize handles for a region
  const getHandles = useCallback((region) => {
    const handleOffset = HANDLE_SIZE / 2 / effectiveScale;
    return [
      { id: 'nw', x: region.x - handleOffset, y: region.y - handleOffset, cursor: 'nwse-resize' },
      { id: 'n', x: region.x + region.width / 2 - handleOffset, y: region.y - handleOffset, cursor: 'ns-resize' },
      { id: 'ne', x: region.x + region.width - handleOffset, y: region.y - handleOffset, cursor: 'nesw-resize' },
      { id: 'e', x: region.x + region.width - handleOffset, y: region.y + region.height / 2 - handleOffset, cursor: 'ew-resize' },
      { id: 'se', x: region.x + region.width - handleOffset, y: region.y + region.height - handleOffset, cursor: 'nwse-resize' },
      { id: 's', x: region.x + region.width / 2 - handleOffset, y: region.y + region.height - handleOffset, cursor: 'ns-resize' },
      { id: 'sw', x: region.x - handleOffset, y: region.y + region.height - handleOffset, cursor: 'nesw-resize' },
      { id: 'w', x: region.x - handleOffset, y: region.y + region.height / 2 - handleOffset, cursor: 'ew-resize' },
    ];
  }, [effectiveScale]);

  // Draw regions on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageConfig?.src) return;
    
    const ctx = canvas.getContext('2d');
    const scaledWidth = imageConfig.width * effectiveScale;
    const scaledHeight = imageConfig.height * effectiveScale;
    
    canvas.width = scaledWidth;
    canvas.height = scaledHeight;
    
    // Load and draw image
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
      
      // Draw grid if snap is enabled
      if (snapToGrid) {
        drawGrid(ctx, scaledWidth, scaledHeight);
      }
      
      // Draw existing regions
      if (imageConfig.regions) {
        imageConfig.regions.forEach(region => {
          const isSelected = region.id === selectedRegionId;
          const isHovered = region.id === hoveredRegionId;
          drawRegion(ctx, region, effectiveScale, isSelected, isHovered, showPreview, testVariables);
          
          // Draw resize handles for selected region
          if (isSelected) {
            drawHandles(ctx, region, effectiveScale, hoveredHandle);
          }
        });
      }
      
      // Draw current drawing rectangle
      if (currentRect && mode === 'drawing') {
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(
          currentRect.x * effectiveScale,
          currentRect.y * effectiveScale,
          currentRect.width * effectiveScale,
          currentRect.height * effectiveScale
        );
        ctx.setLineDash([]);
        
        // Show dimensions while drawing
        ctx.fillStyle = '#007bff';
        ctx.font = '12px Arial';
        ctx.fillText(
          `${Math.round(currentRect.width)} × ${Math.round(currentRect.height)}`,
          (currentRect.x + currentRect.width / 2) * effectiveScale,
          (currentRect.y + currentRect.height + 15) * effectiveScale
        );
      }
    };
    img.src = imageConfig.src;
  }, [imageConfig, currentRect, selectedRegionId, hoveredRegionId, hoveredHandle, effectiveScale, mode, snapToGrid, showPreview, testVariables]);

  const drawGrid = (ctx, width, height) => {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 0.5;
    
    for (let x = 0; x <= width; x += gridSize * effectiveScale) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = 0; y <= height; y += gridSize * effectiveScale) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const drawRegion = (ctx, region, scale, isSelected, isHovered, showPreview, vars) => {
    const x = region.x * scale;
    const y = region.y * scale;
    const width = region.width * scale;
    const height = region.height * scale;
    
    // Determine colors based on state
    let strokeColor = '#28a745';
    let fillColor = 'rgba(40, 167, 69, 0.1)';
    
    if (isSelected) {
      strokeColor = '#007bff';
      fillColor = 'rgba(0, 123, 255, 0.2)';
    } else if (isHovered) {
      strokeColor = '#17a2b8';
      fillColor = 'rgba(23, 162, 184, 0.15)';
    }
    
    // Draw region border
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.setLineDash([]);
    ctx.strokeRect(x, y, width, height);
    
    // Draw semi-transparent fill
    ctx.fillStyle = fillColor;
    ctx.fillRect(x, y, width, height);
    
    // Draw label or preview
    if (showPreview && region.template) {
      // Replace variables and show preview text
      const previewText = region.template.replace(/\{\{(\w+)\}\}/g, (_, key) => 
        vars[key] !== undefined ? vars[key] : `[${key}]`
      );
      
      const style = region.style || {};
      ctx.fillStyle = style.color || '#000';
      ctx.font = `${(style.fontSize || 16) * scale}px ${style.fontFamily || 'Arial'}`;
      ctx.textAlign = style.align || 'left';
      ctx.textBaseline = 'top';
      
      let textX = x + 4;
      if (style.align === 'center') textX = x + width / 2;
      else if (style.align === 'right') textX = x + width - 4;
      
      ctx.fillText(previewText, textX, y + 4);
    } else {
      // Show template label
      ctx.fillStyle = strokeColor;
      ctx.font = `${12 * scale}px Arial`;
      ctx.textAlign = 'left';
      ctx.fillText(region.template || region.id, x + 4, y + 14 * scale);
    }
  };

  const drawHandles = (ctx, region, scale, hoveredHandle) => {
    const handles = getHandles(region);
    const handleSize = HANDLE_SIZE;
    
    handles.forEach(handle => {
      const x = handle.x * scale;
      const y = handle.y * scale;
      const isHovered = hoveredHandle === handle.id;
      
      ctx.fillStyle = isHovered ? '#007bff' : 'white';
      ctx.strokeStyle = '#007bff';
      ctx.lineWidth = 2;
      
      ctx.fillRect(x, y, handleSize, handleSize);
      ctx.strokeRect(x, y, handleSize, handleSize);
    });
  };

  const getMousePosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / effectiveScale,
      y: (e.clientY - rect.top) / effectiveScale
    };
  };

  const findRegionAtPoint = (pos) => {
    if (!imageConfig.regions) return null;
    // Check in reverse order to get topmost region
    for (let i = imageConfig.regions.length - 1; i >= 0; i--) {
      const region = imageConfig.regions[i];
      if (pos.x >= region.x && pos.x <= region.x + region.width &&
          pos.y >= region.y && pos.y <= region.y + region.height) {
        return region;
      }
    }
    return null;
  };

  const findHandleAtPoint = (pos, region) => {
    if (!region) return null;
    const handles = getHandles(region);
    const handleSize = HANDLE_SIZE / effectiveScale;
    
    for (const handle of handles) {
      if (pos.x >= handle.x && pos.x <= handle.x + handleSize &&
          pos.y >= handle.y && pos.y <= handle.y + handleSize) {
        return handle;
      }
    }
    return null;
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    
    const pos = getMousePosition(e);
    const selectedRegion = imageConfig.regions?.find(r => r.id === selectedRegionId);
    
    // Check if clicking on a resize handle of selected region
    if (selectedRegion) {
      const handle = findHandleAtPoint(pos, selectedRegion);
      if (handle) {
        setMode('resizing');
        setResizeHandle(handle.id);
        setStartPoint(pos);
        return;
      }
    }
    
    // Check if clicking on a region
    const clickedRegion = findRegionAtPoint(pos);
    if (clickedRegion) {
      onRegionSelect(clickedRegion.id);
      setMode('moving');
      setDragOffset({
        x: pos.x - clickedRegion.x,
        y: pos.y - clickedRegion.y
      });
      return;
    }
    
    // Start drawing new region
    setMode('drawing');
    setStartPoint(pos);
    setCurrentRect(null);
    onRegionSelect(null);
  };

  const handleMouseMove = (e) => {
    const pos = getMousePosition(e);
    const selectedRegion = imageConfig.regions?.find(r => r.id === selectedRegionId);
    
    // Update cursor and hover state when idle
    if (mode === 'idle') {
      // Check for handle hover on selected region
      if (selectedRegion) {
        const handle = findHandleAtPoint(pos, selectedRegion);
        setHoveredHandle(handle?.id || null);
        if (handle) {
          canvasRef.current.style.cursor = handle.cursor;
          return;
        }
      }
      
      // Check for region hover
      const hoveredRegion = findRegionAtPoint(pos);
      setHoveredRegionId(hoveredRegion?.id || null);
      canvasRef.current.style.cursor = hoveredRegion ? 'move' : 'crosshair';
      return;
    }
    
    if (mode === 'drawing' && startPoint) {
      const rect = {
        x: snap(Math.min(startPoint.x, pos.x)),
        y: snap(Math.min(startPoint.y, pos.y)),
        width: snap(Math.abs(pos.x - startPoint.x)),
        height: snap(Math.abs(pos.y - startPoint.y))
      };
      setCurrentRect(rect);
    }
    
    if (mode === 'moving' && selectedRegion && onRegionUpdate) {
      const newX = snap(pos.x - dragOffset.x);
      const newY = snap(pos.y - dragOffset.y);
      
      // Constrain to image bounds
      const constrainedX = Math.max(0, Math.min(newX, imageConfig.width - selectedRegion.width));
      const constrainedY = Math.max(0, Math.min(newY, imageConfig.height - selectedRegion.height));
      
      onRegionUpdate({
        ...selectedRegion,
        x: Math.round(constrainedX),
        y: Math.round(constrainedY)
      });
    }
    
    if (mode === 'resizing' && selectedRegion && resizeHandle && onRegionUpdate) {
      const newRegion = { ...selectedRegion };
      
      // Calculate new dimensions based on handle being dragged
      switch (resizeHandle) {
        case 'nw':
          newRegion.width = snap(selectedRegion.x + selectedRegion.width - pos.x);
          newRegion.height = snap(selectedRegion.y + selectedRegion.height - pos.y);
          newRegion.x = snap(pos.x);
          newRegion.y = snap(pos.y);
          break;
        case 'n':
          newRegion.height = snap(selectedRegion.y + selectedRegion.height - pos.y);
          newRegion.y = snap(pos.y);
          break;
        case 'ne':
          newRegion.width = snap(pos.x - selectedRegion.x);
          newRegion.height = snap(selectedRegion.y + selectedRegion.height - pos.y);
          newRegion.y = snap(pos.y);
          break;
        case 'e':
          newRegion.width = snap(pos.x - selectedRegion.x);
          break;
        case 'se':
          newRegion.width = snap(pos.x - selectedRegion.x);
          newRegion.height = snap(pos.y - selectedRegion.y);
          break;
        case 's':
          newRegion.height = snap(pos.y - selectedRegion.y);
          break;
        case 'sw':
          newRegion.width = snap(selectedRegion.x + selectedRegion.width - pos.x);
          newRegion.height = snap(pos.y - selectedRegion.y);
          newRegion.x = snap(pos.x);
          break;
        case 'w':
          newRegion.width = snap(selectedRegion.x + selectedRegion.width - pos.x);
          newRegion.x = snap(pos.x);
          break;
        default:
          break;
      }
      
      // Enforce minimum size
      if (newRegion.width >= MIN_REGION_SIZE && newRegion.height >= MIN_REGION_SIZE) {
        onRegionUpdate({
          ...newRegion,
          x: Math.round(newRegion.x),
          y: Math.round(newRegion.y),
          width: Math.round(newRegion.width),
          height: Math.round(newRegion.height)
        });
      }
    }
  };

  const handleMouseUp = () => {
    if (mode === 'drawing' && currentRect && currentRect.width > MIN_REGION_SIZE && currentRect.height > MIN_REGION_SIZE) {
      const newRegion = {
        id: `region_${Date.now()}`,
        x: Math.round(currentRect.x),
        y: Math.round(currentRect.y),
        width: Math.round(currentRect.width),
        height: Math.round(currentRect.height),
        template: '',
        style: {
          fontSize: 16,
          fontFamily: 'Arial',
          color: '#000000',
          align: 'left'
        }
      };
      onRegionAdd(newRegion);
    }
    
    setMode('idle');
    setStartPoint(null);
    setCurrentRect(null);
    setResizeHandle(null);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedRegionId) return;
      
      const selectedRegion = imageConfig.regions?.find(r => r.id === selectedRegionId);
      if (!selectedRegion) return;
      
      // Delete key
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
          e.preventDefault();
          onRegionDelete?.(selectedRegionId);
        }
      }
      
      // Arrow keys to nudge
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (document.activeElement.tagName !== 'INPUT') {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const newRegion = { ...selectedRegion };
          
          switch (e.key) {
            case 'ArrowUp': newRegion.y = Math.max(0, newRegion.y - step); break;
            case 'ArrowDown': newRegion.y = Math.min(imageConfig.height - newRegion.height, newRegion.y + step); break;
            case 'ArrowLeft': newRegion.x = Math.max(0, newRegion.x - step); break;
            case 'ArrowRight': newRegion.x = Math.min(imageConfig.width - newRegion.width, newRegion.x + step); break;
            default: break;
          }
          
          onRegionUpdate?.(newRegion);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRegionId, imageConfig, onRegionUpdate, onRegionDelete]);

  if (!imageConfig?.src) {
    return (
      <div className="region-selector-empty">
        <p>Upload an image to define variable regions</p>
      </div>
    );
  }

  return (
    <div className="region-selector" ref={containerRef}>
      <div className="selector-toolbar">
        <span className="selector-instructions">
          Draw to create • Drag to move • Corners to resize • Delete to remove
        </span>
        <div className="zoom-controls">
          <button 
            onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
            disabled={zoom <= 0.5}
            title="Zoom out"
          >
            −
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button 
            onClick={() => setZoom(z => Math.min(2, z + 0.25))}
            disabled={zoom >= 2}
            title="Zoom in"
          >
            +
          </button>
          <button 
            onClick={() => setZoom(1)}
            title="Reset zoom"
          >
            ⟲
          </button>
        </div>
      </div>
      
      <div className="canvas-container" style={{ overflow: 'auto', maxHeight: '500px' }}>
        <canvas
          ref={canvasRef}
          className="region-canvas"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          tabIndex={0}
        />
      </div>
      
      {selectedRegionId && (
        <div className="selection-info">
          Selected: {imageConfig.regions?.find(r => r.id === selectedRegionId)?.template || selectedRegionId}
          <span className="keyboard-hints">
            Arrow keys: nudge • Shift+Arrow: nudge 10px • Delete: remove
          </span>
        </div>
      )}
    </div>
  );
};

export default RegionSelector;
