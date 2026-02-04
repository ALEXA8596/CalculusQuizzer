import React, { useEffect, useRef } from 'react';
import 'mathlive';

const RX_KEYBOARD = [
  { label: 'x', latex: 'x' },
  { label: 'h', latex: 'h' },
  { label: 'n', latex: 'n' },
  { label: '+', latex: '+' },
  { label: '-', latex: '-' },
  { label: '=', latex: '=' },
  { label: '/', latex: '\\frac{#@}{#?}' },
  { label: '^', latex: '#@^{#?}' },
  { label: '√', latex: '\\sqrt{#@}' },
  { label: 'lim', latex: '\\lim_{x \\to \\infty}' },
  { label: 'sin', latex: '\\sin' },
  { label: 'cos', latex: '\\cos' },
  { label: '∫', latex: '\\int' },
  { label: '∞', latex: '\\infty' },
  { label: 'd/dx', latex: '\\frac{d}{dx}' },
];

const MathInput = ({ value, onChange, onSubmit }) => {
  const mfRef = useRef(null);

  // Sync value changes from React to MathField
  useEffect(() => {
    if (mfRef.current && mfRef.current.value !== value) {
        mfRef.current.value = value; 
    }
  }, [value]);

  // Listen to changes from MathField
  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;

    const onInput = (evt) => {
      onChange(evt.target.value);
    };
    
    // Customize the keyboard or behavior if needed
    // mf.mathVirtualKeyboardPolicy = "manual"; 
    
    mf.addEventListener('input', onInput);
    return () => {
      mf.removeEventListener('input', onInput);
    };
  }, [onChange]);

  const insertLatex = (latex) => {
    if (mfRef.current) {
        mfRef.current.executeCommand(['insert', latex]);
        mfRef.current.focus();
    }
  };

  return (
    <div className="math-input-container">
      <math-field 
        ref={mfRef} 
        style={{
          fontSize: '1.5em',
          padding: '8px',
          borderRadius: '4px',
          border: '1px solid #ccc',
          width: '100%',
          display: 'block'
        }}
      >
        {value}
      </math-field>
      
      <div className="custom-keypad">
        {RX_KEYBOARD.map((btn) => (
          <button 
            key={btn.label} 
            onClick={() => insertLatex(btn.latex)}
            className="keypad-btn"
            type="button"
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MathInput;
