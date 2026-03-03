/**
 * Matching Question Component
 */

import React, { useState, useEffect } from 'react';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const Matching = ({ question, value = {}, onChange, showResult, isCorrect, disabled }) => {
  const promptHasLatex = containsLatex(question.prompt);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [rightItems, setRightItems] = useState([]);
  
  // Shuffle right items on mount
  useEffect(() => {
    const rights = question.pairs.map(p => ({
      id: p.rightId,
      text: p.rightText
    }));
    // Shuffle
    const shuffled = [...rights].sort(() => Math.random() - 0.5);
    setRightItems(shuffled);
  }, [question.pairs]);

  const handleLeftClick = (leftId) => {
    if (disabled) return;
    setSelectedLeft(leftId === selectedLeft ? null : leftId);
  };

  const handleRightClick = (rightId) => {
    if (disabled || !selectedLeft) return;
    
    // Create new match
    const newValue = { ...value };
    
    // Remove any existing match for this left item
    // Remove any existing match to this right item
    for (const key of Object.keys(newValue)) {
      if (newValue[key] === rightId) {
        delete newValue[key];
      }
    }
    
    newValue[selectedLeft] = rightId;
    onChange(newValue);
    setSelectedLeft(null);
  };

  const clearMatch = (leftId) => {
    if (disabled) return;
    const newValue = { ...value };
    delete newValue[leftId];
    onChange(newValue);
  };

  const getMatchedRight = (leftId) => {
    const rightId = value[leftId];
    return rightItems.find(r => r.id === rightId);
  };

  return (
    <div className="question-content matching">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <p className="instruction-text">Click a left item, then click its match on the right</p>
      
      <div className="matching-container">
        <div className="matching-column left-column">
          {question.pairs.map(pair => {
            const isMatched = !!value[pair.leftId];
            const isActive = selectedLeft === pair.leftId;
            const matchedRight = getMatchedRight(pair.leftId);
            
            let itemClass = 'matching-item left-item';
            if (isActive) itemClass += ' active';
            if (isMatched) itemClass += ' matched';
            
            if (showResult) {
              const correctRightId = pair.rightId;
              const userRightId = value[pair.leftId];
              if (userRightId === correctRightId) {
                itemClass += ' correct';
              } else if (userRightId) {
                itemClass += ' incorrect';
              }
            }
            
            return (
              <div key={pair.leftId} className={itemClass}>
                <div 
                  className="item-content"
                  onClick={() => handleLeftClick(pair.leftId)}
                >
                  {containsLatex(pair.leftText) ? (
                    <math-field read-only style={{ border: 'none', background: 'transparent' }}>
                      {pair.leftText}
                    </math-field>
                  ) : (
                    <span>{pair.leftText}</span>
                  )}
                </div>
                {isMatched && (
                  <div className="match-indicator">
                    → {matchedRight?.text}
                    {!disabled && (
                      <button 
                        className="clear-match" 
                        onClick={(e) => { e.stopPropagation(); clearMatch(pair.leftId); }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}
                {showResult && value[pair.leftId] !== pair.rightId && (
                  <div className="correct-match">
                    Correct: {question.pairs.find(p => p.rightId === pair.rightId)?.rightText}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        <div className="matching-column right-column">
          {rightItems.map(right => {
            const isUsed = Object.values(value).includes(right.id);
            
            let itemClass = 'matching-item right-item';
            if (isUsed) itemClass += ' used';
            if (selectedLeft) itemClass += ' selectable';
            
            return (
              <div 
                key={right.id} 
                className={itemClass}
                onClick={() => handleRightClick(right.id)}
              >
                {containsLatex(right.text) ? (
                  <math-field read-only style={{ border: 'none', background: 'transparent' }}>
                    {right.text}
                  </math-field>
                ) : (
                  <span>{right.text}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Matching;
