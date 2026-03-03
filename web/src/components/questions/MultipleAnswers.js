/**
 * Multiple Answers Question Component (Select all that apply)
 */

import React from 'react';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const MultipleAnswers = ({ question, value = [], onChange, showResult, isCorrect, disabled }) => {
  const promptHasLatex = containsLatex(question.prompt);
  const handleToggle = (index) => {
    if (disabled) return;
    
    const newValue = [...value];
    const existingIdx = newValue.indexOf(index);
    
    if (existingIdx >= 0) {
      newValue.splice(existingIdx, 1);
    } else {
      newValue.push(index);
    }
    
    onChange(newValue);
  };

  return (
    <div className="question-content multiple-answers">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <p className="instruction-text">Select all that apply:</p>
      
      <div className="options-list checkboxes">
        {question.options.map((option, index) => {
          const isSelected = value.includes(index);
          const isCorrectOption = showResult && question.answer.correctIndices.includes(index);
          
          let optionClass = 'option-item checkbox';
          if (isSelected) optionClass += ' selected';
          if (showResult) {
            if (isCorrectOption) optionClass += ' correct';
            else if (isSelected && !isCorrectOption) optionClass += ' incorrect';
          }
          
          return (
            <div
              key={option.id}
              className={optionClass}
              onClick={() => handleToggle(index)}
            >
              <span className="checkbox-marker">
                {isSelected ? '☑' : '☐'}
              </span>
              <span className="option-text">
                {containsLatex(option.text) ? (
                  <math-field read-only style={{ border: 'none', background: 'transparent', display: 'inline' }}>
                    {option.text}
                  </math-field>
                ) : (
                  option.text
                )}
              </span>
              {showResult && isCorrectOption && !isSelected && (
                <span className="missed-indicator">(missed)</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MultipleAnswers;
