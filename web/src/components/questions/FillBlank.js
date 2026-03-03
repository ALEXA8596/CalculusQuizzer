/**
 * Fill in the Blank Question Component
 */

import React from 'react';
import MathInput from '../MathInput';
import { containsLatex } from '../../utils/promptUtils';
import 'mathlive';

const FillBlank = ({ question, value, onChange, showResult, isCorrect, disabled }) => {
  const promptHasLatex = containsLatex(question.prompt);
  
  return (
    <div className="question-content fill-blank">
      <div className="question-prompt">
        {promptHasLatex ? (
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.prompt}
          </math-field>
        ) : (
          <p className="text-prompt">{question.prompt}</p>
        )}
      </div>
      
      <div className="fill-blank-input">
        <MathInput 
          value={value || ''} 
          onChange={onChange}
          disabled={disabled}
        />
      </div>
      
      {showResult && (
        <div className={`result-indicator ${isCorrect ? 'correct' : 'incorrect'}`}>
          {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
        </div>
      )}
      
      {showResult && !isCorrect && (
        <div className="correct-answer">
          <span>Expected: </span>
          <math-field read-only style={{ border: 'none', background: 'transparent' }}>
            {question.answer.value}
          </math-field>
        </div>
      )}
    </div>
  );
};

export default FillBlank;
