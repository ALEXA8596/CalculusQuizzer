/**
 * Fill Multiple Blanks Question Component
 */

import React from 'react';
import 'mathlive';

const FillMultipleBlanks = ({ question, value = {}, onChange, showResult, isCorrect, disabled }) => {
  const handleBlankChange = (blankId, newValue) => {
    if (disabled) return;
    onChange({
      ...value,
      [blankId]: newValue
    });
  };

  // Parse prompt to insert blanks
  const renderPromptWithBlanks = () => {
    let promptText = question.prompt;
    const parts = [];
    let lastIndex = 0;
    
    // Find all [blankId] patterns
    const blankPattern = /\[(\w+)\]/g;
    let match;
    
    while ((match = blankPattern.exec(promptText)) !== null) {
      // Add text before the blank
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: promptText.slice(lastIndex, match.index)
        });
      }
      
      // Add the blank
      const blankId = match[1];
      const blankDef = question.blanks?.find(b => b.id === blankId);
      parts.push({
        type: 'blank',
        id: blankId,
        label: blankDef?.label || blankId
      });
      
      lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (lastIndex < promptText.length) {
      parts.push({
        type: 'text',
        content: promptText.slice(lastIndex)
      });
    }
    
    return parts;
  };

  const parts = renderPromptWithBlanks();

  return (
    <div className="question-content fill-multiple-blanks">
      <div className="question-prompt-with-blanks">
        {parts.map((part, index) => {
          if (part.type === 'text') {
            return <span key={index}>{part.content}</span>;
          }
          
          const blankValue = value[part.id] || '';
          const isBlankCorrect = showResult && 
            blankValue.toLowerCase().trim() === question.answer.blanks[part.id]?.toLowerCase().trim();
          
          return (
            <span key={index} className="inline-blank-wrapper">
              <input
                type="text"
                className={`inline-blank ${showResult ? (isBlankCorrect ? 'correct' : 'incorrect') : ''}`}
                value={blankValue}
                onChange={(e) => handleBlankChange(part.id, e.target.value)}
                placeholder={part.label}
                disabled={disabled}
              />
              {showResult && !isBlankCorrect && (
                <span className="blank-correct-answer">
                  ({question.answer.blanks[part.id]})
                </span>
              )}
            </span>
          );
        })}
      </div>
      
      {/* Alternative: List blanks separately if prompt doesn't have [blank] markers */}
      {parts.length === 1 && question.blanks && (
        <div className="blanks-list">
          {question.blanks.map(blank => {
            const blankValue = value[blank.id] || '';
            const isBlankCorrect = showResult && 
              blankValue.toLowerCase().trim() === question.answer.blanks[blank.id]?.toLowerCase().trim();
            
            return (
              <div key={blank.id} className="blank-item">
                <label>{blank.label || blank.id}:</label>
                <input
                  type="text"
                  className={showResult ? (isBlankCorrect ? 'correct' : 'incorrect') : ''}
                  value={blankValue}
                  onChange={(e) => handleBlankChange(blank.id, e.target.value)}
                  disabled={disabled}
                />
                {showResult && !isBlankCorrect && (
                  <span className="blank-correct-answer">
                    (Answer: {question.answer.blanks[blank.id]})
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FillMultipleBlanks;
