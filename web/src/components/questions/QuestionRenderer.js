/**
 * QuestionRenderer
 * Delegates rendering to type-specific question components
 */

import React from 'react';
import MultipleChoice from './MultipleChoice';
import TrueFalse from './TrueFalse';
import FillBlank from './FillBlank';
import FillMultipleBlanks from './FillMultipleBlanks';
import MultipleAnswers from './MultipleAnswers';
import MultipleDropdowns from './MultipleDropdowns';
import Matching from './Matching';
import Categorization from './Categorization';
import Ordering from './Ordering';
import './questions.css';

const RENDERERS = {
  'multiple-choice': MultipleChoice,
  'true-false': TrueFalse,
  'fill-blank': FillBlank,
  'fill-multiple-blanks': FillMultipleBlanks,
  'multiple-answers': MultipleAnswers,
  'multiple-dropdowns': MultipleDropdowns,
  'matching': Matching,
  'categorization': Categorization,
  'ordering': Ordering
};

/**
 * QuestionRenderer Component
 * @param {Object} props
 * @param {Object} props.question - Question object
 * @param {*} props.value - Current answer value
 * @param {Function} props.onChange - Callback when answer changes
 * @param {boolean} props.showResult - Whether to show if answer is correct
 * @param {boolean} props.isCorrect - Whether the answer is correct
 * @param {boolean} props.disabled - Whether inputs should be disabled
 */
const QuestionRenderer = ({ 
  question, 
  value, 
  onChange, 
  showResult = false, 
  isCorrect = false,
  disabled = false 
}) => {
  const Component = RENDERERS[question.type];
  
  if (!Component) {
    return (
      <div className="question-error">
        <p>Unknown question type: {question.type}</p>
      </div>
    );
  }
  
  return (
    <div className={`question-wrapper question-type-${question.type}`}>
      <Component 
        question={question}
        value={value}
        onChange={onChange}
        showResult={showResult}
        isCorrect={isCorrect}
        disabled={disabled}
      />
    </div>
  );
};

export default QuestionRenderer;
