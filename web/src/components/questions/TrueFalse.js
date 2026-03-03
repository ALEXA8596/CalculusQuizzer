/**
 * True/False Question Component
 */

import React from 'react';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const TrueFalse = ({ question, value, onChange, showResult, isCorrect, disabled }) => {
  const promptHasLatex = containsLatex(question.prompt);
  const handleSelect = (answer) => {
    if (disabled) return;
    onChange(answer);
  };

  const getButtonClass = (buttonValue) => {
    let className = 'tf-option';
    const isSelected = value === buttonValue;
    
    if (isSelected) className += ' selected';
    
    if (showResult) {
      const isCorrectAnswer = question.answer.correct === buttonValue;
      if (isCorrectAnswer) className += ' correct';
      else if (isSelected && !isCorrect) className += ' incorrect';
    }
    
    return className;
  };

  return (
    <div className="question-content true-false">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <div className="tf-options">
        <button 
          className={getButtonClass(true)}
          onClick={() => handleSelect(true)}
          disabled={disabled}
        >
          <span className="tf-icon">✓</span>
          True
        </button>
        
        <button 
          className={getButtonClass(false)}
          onClick={() => handleSelect(false)}
          disabled={disabled}
        >
          <span className="tf-icon">✗</span>
          False
        </button>
      </div>
    </div>
  );
};

export default TrueFalse;
