import React, { useState, useEffect } from 'react';
import MathInput from './MathInput';
import 'mathlive';

// Simple LaTeX normalization for comparison
// In a real app, use a Compute Engine to compare symbolic equivalence.
const normalizeLatex = (latex) => {
  if (!latex) return '';
  return latex
    .replace(/\s/g, '') // remove spaces
    .replace(/\\left/g, '') // remove \left
    .replace(/\\right/g, ''); // remove \right
};

const Quiz = ({ topic, onExit }) => {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState(null); // 'correct', 'incorrect', null
  const [showAnswer, setShowAnswer] = useState(false);

  // Initialize randomized queue
  useEffect(() => {
    const shuffled = [...topic.formulas].sort(() => 0.5 - Math.random());
    setQueue(shuffled);
    setCurrentIndex(0);
    setUserAnswer('');
    setFeedback(null);
    setShowAnswer(false);
  }, [topic]);

  const currentFormula = queue[currentIndex];

  const handleCheck = () => {
    if (!currentFormula) return;
    
    const normalizedUser = normalizeLatex(userAnswer);
    const normalizedExpected = normalizeLatex(currentFormula.latex);

    if (normalizedUser === normalizedExpected) {
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
  };

  const handleNext = () => {
    if (currentIndex < queue.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setFeedback(null);
      setShowAnswer(false);
    } else {
      // End of quiz
      alert("Quiz Complete!");
      onExit();
    }
  };

  if (!currentFormula) return <div>Loading...</div>;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <button onClick={onExit} className="secondary-btn">← Back</button>
        <span>{topic.title}: Question {currentIndex + 1} / {queue.length}</span>
      </div>

      <div className="quiz-card">
        <h2>Recreate this formula:</h2>
        <div className="prompt-name">
            <strong>{currentFormula.name}</strong>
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
                    <button onClick={handleNext} className="primary-btn">Next</button>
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
                <p>Answer:</p>
                <math-field read-only style={{border: 'none', background: 'transparent'}}>
                    {currentFormula.latex}
                </math-field>
            </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
