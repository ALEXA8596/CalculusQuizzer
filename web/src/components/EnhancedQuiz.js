/**
 * Enhanced Quiz Component
 * Supports all 9 question types with the new schema
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import QuestionRenderer from './questions/QuestionRenderer';
import { validateAnswer, getPartialScore } from '../utils/answerValidator';
import 'mathlive';
import './EnhancedQuiz.css';

/**
 * Process a question with dynamic variables
 * Generates random values and substitutes them into the prompt and answer
 */
const processQuestion = (question) => {
  if (!question.vars) {
    return question; // No dynamic vars, return as-is
  }

  const context = {};

  // Generate random values based on var definitions
  Object.keys(question.vars).forEach(key => {
    const rule = question.vars[key];
    
    if (typeof rule === 'string') {
      if (rule.includes('..')) {
        // Range: "min..max"
        const [min, max] = rule.split('..').map(Number);
        context[key] = Math.floor(Math.random() * (max - min + 1)) + min;
      } else if (rule.startsWith('choices:')) {
        // Choices: "choices:[2,4,6]"
        try {
          const arr = JSON.parse(rule.substring(8));
          context[key] = arr[Math.floor(Math.random() * arr.length)];
        } catch (e) { context[key] = 0; }
      } else {
        // Expression dependent on previous vars (e.g., "a * t")
        try {
          const keys = Object.keys(context);
          const values = Object.values(context);
          const func = new Function(...keys, `return ${rule};`);
          context[key] = func(...values);
        } catch (e) {
          console.error('Error evaluating expression:', rule, e);
          context[key] = 0;
        }
      }
    } else if (typeof rule === 'number') {
      context[key] = rule;
    }
  });

  // Replace {var} placeholders in strings
  const replaceVars = (template) => {
    if (typeof template !== 'string') return template;
    return template.replace(/\{(\w+)\}/g, (_, key) => {
      return context[key] !== undefined ? context[key] : `{${key}}`;
    });
  };

  // Create processed question with substituted values
  return {
    ...question,
    prompt: replaceVars(question.prompt),
    answer: {
      ...question.answer,
      value: replaceVars(question.answer?.value)
    },
    _generatedContext: context // Store for debugging
  };
};

const EnhancedQuiz = ({ topic, problemSet, onExit, mode = 'practice' }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [stats, setStats] = useState({ correct: 0, incorrect: 0, partial: 0 });
  const [quizComplete, setQuizComplete] = useState(false);

  // Initialize questions - process dynamic vars
  useEffect(() => {
    if (topic && topic.questions) {
      // Shuffle and process questions (generate random values for dynamic questions)
      const shuffled = [...topic.questions].sort(() => 0.5 - Math.random());
      const processed = shuffled.map(q => processQuestion(q));
      setQuestions(processed);
      setCurrentIndex(0);
      setUserAnswers({});
      setFeedback(null);
      setShowAnswer(false);
      setStats({ correct: 0, incorrect: 0, partial: 0 });
      setQuizComplete(false);
    }
  }, [topic]);

  const currentQuestion = questions[currentIndex];

  const handleAnswerChange = useCallback((questionId, answer) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
    // Clear feedback when answer changes
    setFeedback(null);
    setShowAnswer(false);
  }, []);

  const handleCheck = () => {
    if (!currentQuestion) return;
    
    const userAnswer = userAnswers[currentQuestion.id];
    const isCorrect = validateAnswer(currentQuestion, userAnswer);
    
    if (isCorrect) {
      setFeedback({ type: 'correct', message: 'Correct!' });
      setStats(prev => ({ ...prev, correct: prev.correct + 1 }));
    } else {
      // Check for partial credit on applicable types
      const partialScore = getPartialScore(currentQuestion, userAnswer);
      if (partialScore > 0 && partialScore < 1) {
        setFeedback({ 
          type: 'partial', 
          message: `Partially correct (${Math.round(partialScore * 100)}%)`,
          score: partialScore 
        });
        setStats(prev => ({ ...prev, partial: prev.partial + 1 }));
      } else {
        setFeedback({ type: 'incorrect', message: 'Incorrect' });
        setStats(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setFeedback(null);
      setShowAnswer(false);
    } else {
      setQuizComplete(true);
    }
  };

  const handleRetry = () => {
    setFeedback(null);
    setShowAnswer(false);
  };

  const handleShowAnswer = () => {
    setShowAnswer(true);
  };

  const handleRestartQuiz = () => {
    const shuffled = [...topic.questions].sort(() => 0.5 - Math.random());
    setQuestions(shuffled);
    setCurrentIndex(0);
    setUserAnswers({});
    setFeedback(null);
    setShowAnswer(false);
    setStats({ correct: 0, incorrect: 0, partial: 0 });
    setQuizComplete(false);
  };

  if (!topic || questions.length === 0) {
    return (
      <div className="enhanced-quiz">
        <div className="quiz-header">
          <button onClick={onExit} className="secondary-btn">← Back</button>
          <span>Loading...</span>
        </div>
        <div className="quiz-loading">
          <p>No questions available for this topic.</p>
          <button onClick={onExit} className="primary-btn">Go Back</button>
        </div>
      </div>
    );
  }

  if (quizComplete) {
    const total = stats.correct + stats.incorrect + stats.partial;
    const score = ((stats.correct + stats.partial * 0.5) / total * 100).toFixed(0);
    
    return (
      <div className="enhanced-quiz">
        <div className="quiz-header">
          <button onClick={onExit} className="secondary-btn">← Back</button>
          <span>Quiz Complete</span>
        </div>
        <div className="quiz-complete">
          <h2>Quiz Complete!</h2>
          <div className="final-score">
            <span className="score-value">{score}%</span>
            <span className="score-label">Final Score</span>
          </div>
          <div className="stats-breakdown">
            <div className="stat correct">
              <span className="stat-value">{stats.correct}</span>
              <span className="stat-label">Correct</span>
            </div>
            <div className="stat partial">
              <span className="stat-value">{stats.partial}</span>
              <span className="stat-label">Partial</span>
            </div>
            <div className="stat incorrect">
              <span className="stat-value">{stats.incorrect}</span>
              <span className="stat-label">Incorrect</span>
            </div>
          </div>
          <div className="complete-actions">
            <button onClick={handleRestartQuiz} className="primary-btn">Try Again</button>
            <button onClick={onExit} className="secondary-btn">Exit</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="enhanced-quiz">
      <div className="quiz-header">
        <button onClick={onExit} className="secondary-btn">← Back</button>
        <span className="quiz-progress">
          {topic.title}: Question {currentIndex + 1} / {questions.length}
        </span>
        <div className="quiz-stats-mini">
          <span className="correct">{stats.correct}✓</span>
          <span className="incorrect">{stats.incorrect}✗</span>
        </div>
      </div>

      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="quiz-content">
        <QuestionRenderer 
          question={currentQuestion}
          value={userAnswers[currentQuestion.id]}
          onChange={(answer) => handleAnswerChange(currentQuestion.id, answer)}
          showResult={feedback !== null}
          isCorrect={feedback?.type === 'correct'}
          disabled={feedback !== null}
        />

        {showAnswer && (
          <div className="answer-reveal">
            <h4>Correct Answer:</h4>
            <AnswerDisplay question={currentQuestion} />
          </div>
        )}

        <div className="quiz-actions">
          {!feedback && (
            <button 
              onClick={handleCheck} 
              className="primary-btn"
              disabled={!userAnswers[currentQuestion.id]}
            >
              Check Answer
            </button>
          )}
          
          {feedback?.type === 'correct' && (
            <div className="feedback-row success">
              <span className="feedback-icon">✅</span>
              <span className="feedback-message">{feedback.message}</span>
              <button onClick={handleNext} className="primary-btn">
                {currentIndex < questions.length - 1 ? 'Next' : 'Finish'}
              </button>
            </div>
          )}

          {feedback?.type === 'partial' && (
            <div className="feedback-row partial">
              <span className="feedback-icon">⚠️</span>
              <span className="feedback-message">{feedback.message}</span>
              <button onClick={handleRetry} className="secondary-btn">Try Again</button>
              <button onClick={handleShowAnswer} className="text-btn">Show Answer</button>
              <button onClick={handleNext} className="primary-btn">
                {currentIndex < questions.length - 1 ? 'Next' : 'Finish'}
              </button>
            </div>
          )}

          {feedback?.type === 'incorrect' && (
            <div className="feedback-row error">
              <span className="feedback-icon">❌</span>
              <span className="feedback-message">{feedback.message}</span>
              <button onClick={handleRetry} className="secondary-btn">Try Again</button>
              <button onClick={handleShowAnswer} className="text-btn">Show Answer</button>
            </div>
          )}

          {showAnswer && feedback?.type !== 'correct' && (
            <button onClick={handleNext} className="primary-btn" style={{marginTop: '1rem'}}>
              {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Component to display the correct answer based on question type
const AnswerDisplay = ({ question }) => {
  const { type, answer } = question;

  switch (type) {
    case 'multiple-choice':
    case 'true-false':
      return (
        <div className="answer-display">
          <p>{answer}</p>
        </div>
      );

    case 'fill-blank':
      return (
        <div className="answer-display">
          {answer.latex ? (
            <math-field read-only style={{border:'none', background:'transparent'}}>
              {answer.latex}
            </math-field>
          ) : (
            <p>{answer.text}</p>
          )}
        </div>
      );

    case 'fill-multiple-blanks':
      return (
        <div className="answer-display">
          <ul>
            {Object.entries(answer).map(([blankId, value]) => (
              <li key={blankId}>
                <strong>{blankId}:</strong> {value.text || value.latex}
              </li>
            ))}
          </ul>
        </div>
      );

    case 'multiple-answers':
      return (
        <div className="answer-display">
          <ul>
            {answer.map((ans, i) => <li key={i}>{ans}</li>)}
          </ul>
        </div>
      );

    case 'multiple-dropdowns':
      return (
        <div className="answer-display">
          <ul>
            {Object.entries(answer).map(([dropdownId, value]) => (
              <li key={dropdownId}>
                <strong>{dropdownId}:</strong> {value}
              </li>
            ))}
          </ul>
        </div>
      );

    case 'matching':
      return (
        <div className="answer-display">
          <ul>
            {Object.entries(answer).map(([left, right]) => (
              <li key={left}>{left} → {right}</li>
            ))}
          </ul>
        </div>
      );

    case 'categorization':
      return (
        <div className="answer-display">
          {Object.entries(answer).map(([category, items]) => (
            <div key={category}>
              <strong>{category}:</strong> {items.join(', ')}
            </div>
          ))}
        </div>
      );

    case 'ordering':
      return (
        <div className="answer-display">
          <ol>
            {answer.map((item, i) => <li key={i}>{item}</li>)}
          </ol>
        </div>
      );

    default:
      return <p>Answer not available</p>;
  }
};

export default EnhancedQuiz;
