/**
 * Multiple Choice Question Component
 */

import React from 'react';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const MultipleChoice = ({ question, value, onChange, showResult, isCorrect, disabled }) => {
  const promptHasLatex = containsLatex(question.prompt);
  const handleSelect = (index) => {
    if (disabled) return;
    onChange(index);
  };

  return (
    <div className="question-content multiple-choice">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <div className="options-list">
        {question.options.map((option, index) => {
          const isSelected = value === index;
          const isCorrectOption = showResult && question.answer.correctIndex === index;
          
          let optionClass = 'option-item';
          if (isSelected) optionClass += ' selected';
          if (showResult) {
            if (isCorrectOption) optionClass += ' correct';
            else if (isSelected && !isCorrect) optionClass += ' incorrect';
          }
          
          return (
            <div
              key={option.id}
              className={optionClass}
              onClick={() => handleSelect(index)}
            >
              <span className="option-marker">
                {String.fromCharCode(65 + index)}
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
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MultipleChoice;
