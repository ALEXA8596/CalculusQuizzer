/**
 * Ordering Question Component
 */

import React, { useState, useEffect } from 'react';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const Ordering = ({ question, value = [], onChange, showResult, isCorrect, disabled }) => {
  const promptHasLatex = containsLatex(question.prompt);
  const [items, setItems] = useState([]);
  const [draggedIndex, setDraggedIndex] = useState(null);
  
  // Initialize with shuffled order or user's current order
  useEffect(() => {
    if (value.length > 0) {
      // Use existing order
      const orderedItems = value.map(id => 
        question.orderItems.find(item => item.id === id)
      ).filter(Boolean);
      setItems(orderedItems);
    } else {
      // Shuffle for initial display
      const shuffled = [...question.orderItems].sort(() => Math.random() - 0.5);
      setItems(shuffled);
      // Initialize value with shuffled order
      onChange(shuffled.map(item => item.id));
    }
  }, [question.orderItems]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDragStart = (index) => {
    if (disabled) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (disabled || draggedIndex === null || draggedIndex === index) return;
    
    // Reorder items
    const newItems = [...items];
    const draggedItem = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, draggedItem);
    
    setItems(newItems);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    if (disabled) return;
    setDraggedIndex(null);
    onChange(items.map(item => item.id));
  };

  const moveItem = (fromIndex, direction) => {
    if (disabled) return;
    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= items.length) return;
    
    const newItems = [...items];
    const temp = newItems[fromIndex];
    newItems[fromIndex] = newItems[toIndex];
    newItems[toIndex] = temp;
    
    setItems(newItems);
    onChange(newItems.map(item => item.id));
  };

  return (
    <div className="question-content ordering">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <p className="instruction-text">Drag items to reorder, or use the arrows</p>
      
      <div className="ordering-list">
        {items.map((item, index) => {
          const correctPosition = question.answer.correctOrder.indexOf(item.id);
          const isInCorrectPosition = showResult && correctPosition === index;
          
          let itemClass = 'ordering-item';
          if (draggedIndex === index) itemClass += ' dragging';
          if (showResult) {
            itemClass += isInCorrectPosition ? ' correct' : ' incorrect';
          }
          
          return (
            <div
              key={item.id}
              className={itemClass}
              draggable={!disabled}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
            >
              <span className="position-number">{index + 1}</span>
              
              <div className="item-content">
                {containsLatex(item.text) ? (
                  <math-field read-only style={{ border: 'none', background: 'transparent' }}>
                    {item.text}
                  </math-field>
                ) : (
                  <span>{item.text}</span>
                )}
              </div>
              
              {!disabled && (
                <div className="move-buttons">
                  <button 
                    className="move-btn"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button 
                    className="move-btn"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1}
                  >
                    ↓
                  </button>
                </div>
              )}
              
              {showResult && !isInCorrectPosition && (
                <span className="correct-position">
                  (Should be #{correctPosition + 1})
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Ordering;
