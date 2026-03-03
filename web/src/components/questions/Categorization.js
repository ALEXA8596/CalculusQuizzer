/**
 * Categorization Question Component
 */

import React, { useState, useEffect } from 'react';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const Categorization = ({ question, value = {}, onChange, showResult, isCorrect, disabled }) => {
  const [unassignedItems, setUnassignedItems] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null);
  
  // Initialize unassigned items
  useEffect(() => {
    const allItems = question.items || [];
    const assignedIds = new Set(
      Object.values(value).flat()
    );
    setUnassignedItems(
      allItems.filter(item => !assignedIds.has(item.id))
    );
  }, [question.items, value]);

  const handleDragStart = (item, fromCategory = null) => {
    if (disabled) return;
    setDraggedItem({ item, fromCategory });
  };

  const handleDrop = (toCategory) => {
    if (disabled || !draggedItem) return;
    
    const newValue = { ...value };
    
    // Remove from old category if exists
    if (draggedItem.fromCategory) {
      newValue[draggedItem.fromCategory] = (newValue[draggedItem.fromCategory] || [])
        .filter(id => id !== draggedItem.item.id);
    }
    
    // Add to new category
    if (!newValue[toCategory]) {
      newValue[toCategory] = [];
    }
    if (!newValue[toCategory].includes(draggedItem.item.id)) {
      newValue[toCategory] = [...newValue[toCategory], draggedItem.item.id];
    }
    
    onChange(newValue);
    setDraggedItem(null);
  };

  const handleDropToUnassigned = () => {
    if (disabled || !draggedItem || !draggedItem.fromCategory) return;
    
    const newValue = { ...value };
    newValue[draggedItem.fromCategory] = (newValue[draggedItem.fromCategory] || [])
      .filter(id => id !== draggedItem.item.id);
    
    onChange(newValue);
    setDraggedItem(null);
  };

  const handleItemClick = (item, fromCategory = null) => {
    if (disabled) return;
    setDraggedItem({ item, fromCategory });
  };

  const handleCategoryClick = (categoryId) => {
    if (disabled || !draggedItem) return;
    handleDrop(categoryId);
  };

  const getItemById = (itemId) => {
    return (question.items || []).find(i => i.id === itemId);
  };

  const isItemCorrect = (itemId, categoryId) => {
    const category = question.categories.find(c => c.id === categoryId);
    return category?.correctItems.includes(itemId);
  };

  const promptHasLatex = containsLatex(question.prompt);

  return (
    <div className="question-content categorization">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <p className="instruction-text">
        {draggedItem 
          ? 'Click a category to place the item' 
          : 'Click an item, then click a category to place it'}
      </p>
      
      {/* Unassigned items pool */}
      <div 
        className={`item-pool ${draggedItem?.fromCategory ? 'droppable' : ''}`}
        onClick={handleDropToUnassigned}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropToUnassigned}
      >
        <h4>Items to categorize:</h4>
        <div className="items-container">
          {unassignedItems.map(item => (
            <div
              key={item.id}
              className={`categorization-item ${draggedItem?.item.id === item.id ? 'dragging' : ''}`}
              draggable={!disabled}
              onClick={() => handleItemClick(item)}
              onDragStart={() => handleDragStart(item)}
            >
              {item.text}
            </div>
          ))}
          {unassignedItems.length === 0 && (
            <span className="empty-message">All items categorized</span>
          )}
        </div>
      </div>
      
      {/* Category buckets */}
      <div className="categories-container">
        {question.categories.map(category => (
          <div
            key={category.id}
            className={`category-bucket ${draggedItem ? 'droppable' : ''}`}
            onClick={() => handleCategoryClick(category.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(category.id)}
          >
            <h4 className="category-name">{category.name}</h4>
            <div className="category-items">
              {(value[category.id] || []).map(itemId => {
                const item = getItemById(itemId);
                if (!item) return null;
                
                let itemClass = 'categorization-item in-category';
                if (showResult) {
                  itemClass += isItemCorrect(itemId, category.id) ? ' correct' : ' incorrect';
                }
                
                return (
                  <div
                    key={itemId}
                    className={itemClass}
                    draggable={!disabled}
                    onClick={(e) => { e.stopPropagation(); handleItemClick(item, category.id); }}
                    onDragStart={() => handleDragStart(item, category.id)}
                  >
                    {item.text}
                    {showResult && !isItemCorrect(itemId, category.id) && (
                      <span className="wrong-category">✗</span>
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Show missed items in results mode */}
            {showResult && (
              <div className="missed-items">
                {category.correctItems
                  .filter(itemId => !(value[category.id] || []).includes(itemId))
                  .map(itemId => {
                    const item = getItemById(itemId);
                    return item ? (
                      <div key={itemId} className="missed-item">
                        Missing: {item.text}
                      </div>
                    ) : null;
                  })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categorization;
