import React, { useState, useEffect } from 'react';
import MathInput from './MathInput';
import { generateProblem } from '../utils/problemGen';
import 'mathlive';

// Duplicated normalization (refactor into util in real app)
const normalizeLatex = (latex) => {
  if (!latex) return '';
  return latex
    .replace(/\s/g, '')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '');
};

const PracticeQuiz = ({ topic, onExit }) => {
  const [currentProblem, setCurrentProblem] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  
  // Stats
  const [count, setCount] = useState(0);

  const nextProblem = () => {
    if (!topic.problems || topic.problems.length === 0) {
        alert("No practice problems available for this topic.");
        onExit();
        return;
    }

    // Pick a random problem template
    const template = topic.problems[Math.floor(Math.random() * topic.problems.length)];
    const instance = generateProblem(template);
    
    setCurrentProblem({
        templateName: template.name,
        ...instance
    });
    setUserAnswer('');
    setFeedback(null);
    setShowAnswer(false);
    setCount(prev => prev + 1);
  };

  useEffect(() => {
    nextProblem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);

  const handleCheck = () => {
    if (!currentProblem) return;
    
    const normalizedUser = normalizeLatex(userAnswer);
    const normalizedExpected = normalizeLatex(currentProblem.expectedAnswer);

    // Simple string match - in reality, "2x" and "2*x" might differ in latex
    if (normalizedUser === normalizedExpected) {
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
  };

  if (!currentProblem) return <div>Generating...</div>;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <button onClick={onExit} className="secondary-btn">← Back</button>
        <span>Practice Mode - Problem #{count}</span>
      </div>

      <div className="quiz-card">
        <h3>{currentProblem.templateName}</h3>
        
        <div className="prompt-name">
           {/* Display LaTeX prompt using math-field in read-only mode */}
           <div style={{fontSize: '1.5rem', textAlign: 'center'}}>
             Solve: <math-field read-only style={{border:'none', background:'transparent', display:'inline-block'}}>{currentProblem.prompt}</math-field>
           </div>
        </div>

        <div className="input-section">
            <MathInput value={userAnswer} onChange={setUserAnswer} />
        </div>

        <div className="actions">
            {!feedback && (
                <button onClick={handleCheck} className="primary-btn">Check Answer</button>
            )}
            
            {feedback === 'correct' && (
                <div className="result success">
                    <span>✅ Correct!</span>
                    <button onClick={nextProblem} className="primary-btn">Next Problem</button>
                </div>
            )}

            {feedback === 'incorrect' && (
                <div className="result error">
                    <span>❌ Incorrect.</span>
                    <button onClick={() => setFeedback(null)} className="secondary-btn">Try Again</button>
                    <button onClick={() => setShowAnswer(true)} className="text-btn">Show Answer</button>
                </div>
            )}
        </div>

        {showAnswer && (
            <div className="answer-reveal">
                <p>Correct Answer:</p>
                <math-field read-only style={{border: 'none', background: 'transparent'}}>
                    {currentProblem.expectedAnswer}
                </math-field>
            </div>
        )}
      </div>
    </div>
  );
};

export default PracticeQuiz;
