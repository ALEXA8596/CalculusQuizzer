/**
 * Multiple Dropdowns Question Component
 */

import React from 'react';
import 'mathlive';

const MultipleDropdowns = ({ question, value = {}, onChange, showResult, isCorrect, disabled }) => {
  const handleDropdownChange = (dropdownId, selectedOptionId) => {
    if (disabled) return;
    onChange({
      ...value,
      [dropdownId]: selectedOptionId
    });
  };

  // Parse prompt to find dropdown placeholders
  const renderPromptWithDropdowns = () => {
    let promptText = question.prompt;
    const parts = [];
    let lastIndex = 0;
    
    // Find all [dropdownId] patterns
    const dropdownPattern = /\[(\w+)\]/g;
    let match;
    
    while ((match = dropdownPattern.exec(promptText)) !== null) {
      // Add text before the dropdown
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: promptText.slice(lastIndex, match.index)
        });
      }
      
      // Add the dropdown
      const dropdownId = match[1];
      const dropdownConfig = question.dropdowns?.find(d => d.id === dropdownId);
      parts.push({
        type: 'dropdown',
        id: dropdownId,
        config: dropdownConfig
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

  const parts = renderPromptWithDropdowns();

  return (
    <div className="question-content multiple-dropdowns">
      <div className="question-prompt-with-dropdowns">
        {parts.map((part, index) => {
          if (part.type === 'text') {
            return <span key={index}>{part.content}</span>;
          }
          
          const dropdown = part.config;
          if (!dropdown) {
            return <span key={index}>[Unknown dropdown: {part.id}]</span>;
          }
          
          const selectedValue = value[part.id] || '';
          const isDropdownCorrect = showResult && selectedValue === dropdown.correctOptionId;
          
          return (
            <span key={index} className="inline-dropdown-wrapper">
              <select
                className={`inline-dropdown ${showResult ? (isDropdownCorrect ? 'correct' : 'incorrect') : ''}`}
                value={selectedValue}
                onChange={(e) => handleDropdownChange(part.id, e.target.value)}
                disabled={disabled}
              >
                <option value="">{dropdown.placeholder || 'Select...'}</option>
                {dropdown.options.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {opt.text}
                  </option>
                ))}
              </select>
              {showResult && !isDropdownCorrect && (
                <span className="dropdown-correct-answer">
                  ({dropdown.options.find(o => o.id === dropdown.correctOptionId)?.text})
                </span>
              )}
            </span>
          );
        })}
      </div>
      
      {/* List dropdowns if not embedded in prompt */}
      {parts.length === 1 && question.dropdowns && (
        <div className="dropdowns-list">
          {question.dropdowns.map(dropdown => {
            const selectedValue = value[dropdown.id] || '';
            const isDropdownCorrect = showResult && selectedValue === dropdown.correctOptionId;
            
            return (
              <div key={dropdown.id} className="dropdown-item">
                <label>{dropdown.placeholder || dropdown.id}:</label>
                <select
                  className={showResult ? (isDropdownCorrect ? 'correct' : 'incorrect') : ''}
                  value={selectedValue}
                  onChange={(e) => handleDropdownChange(dropdown.id, e.target.value)}
                  disabled={disabled}
                >
                  <option value="">Select...</option>
                  {dropdown.options.map(opt => (
                    <option key={opt.id} value={opt.id}>
                      {opt.text}
                    </option>
                  ))}
                </select>
                {showResult && !isDropdownCorrect && (
                  <span className="dropdown-correct-answer">
                    (Answer: {dropdown.options.find(o => o.id === dropdown.correctOptionId)?.text})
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

export default MultipleDropdowns;
