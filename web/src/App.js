import React, { useState } from 'react';
import './App.css';
import TopicSelection from './components/TopicSelection';
import PracticeSelection from './components/PracticeSelection';
import Quiz from './components/Quiz';
import PracticeQuiz from './components/PracticeQuiz';
import SetCreator from './components/SetCreator';

function App() {
  const [currentTopic, setCurrentTopic] = useState(null);
  const [mode, setMode] = useState('home'); // 'home', 'learn', 'practice', 'create'

  const handleSelectTopic = (topic) => {
      setCurrentTopic(topic);
  };

  const exitToMenu = () => {
    setCurrentTopic(null);
    // Stay in the current mode (learn/practice) or go home? 
    // Usually simpler to go back to list
  };

  const goHome = () => {
      setMode('home');
      setCurrentTopic(null);
  };

  // Main Content Router
  let content;
  if (mode === 'create') {
      content = <SetCreator onExit={goHome} />;
  } else if (currentTopic) {
      if (mode === 'learn') {
          content = <Quiz topic={currentTopic} onExit={exitToMenu} />;
      } else {
          content = <PracticeQuiz topic={currentTopic} onExit={exitToMenu} />;
      }
  } else if (mode === 'learn') {
      content = (
          <>
            <button onClick={goHome} className="text-btn" style={{marginBottom: '1rem'}}>← Back Home</button>
            <TopicSelection onSelectTopic={handleSelectTopic} />
          </>
      );
  } else if (mode === 'practice') {
      content = (
          <>
             <button onClick={goHome} className="text-btn" style={{marginBottom: '1rem'}}>← Back Home</button>
             <PracticeSelection onSelectTopic={handleSelectTopic} />
          </>
      );
  } else {
      // Home Screen
      content = (
          <div className="home-menu">
              <h2>Select a Mode</h2>
              <div className="mode-cards">
                  <div className="topic-card" onClick={() => setMode('learn')}>
                      <h3>📚 Learn Formulas</h3>
                      <p>Memorize standard formulas for limits, derivatives, and integrals.</p>
                  </div>
                  <div className="topic-card" onClick={() => setMode('practice')}>
                      <h3>📝 Practice Problems</h3>
                      <p>Solve randomly generated problems based on the formulas.</p>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="App">
      <header className="app-bar" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h1 onClick={goHome} style={{cursor:'pointer'}}>Calculus Quizzer</h1>
        {mode === 'home' && (
            <button onClick={() => setMode('create')} className="secondary-btn" style={{fontSize: '0.9rem'}}>
                + Create Set
            </button>
        )}
      </header>
      
      <main className="App-main">
        {content}
      </main>
    </div>
  );
}

export default App;
