import React from 'react';
import { ALL_TOPICS } from '../data';

const PracticeSelection = ({ onSelectTopic }) => {
  return (
    <div className="topic-selection">
      <h2>Practice Problems</h2>
      <p>Select a topic to generate random problems.</p>
      <div className="topics-grid">
        {ALL_TOPICS.filter(t => t.problems && t.problems.length > 0).map((topic, index) => (
          <button 
            key={topic.id || index} 
            className="topic-card"
            onClick={() => onSelectTopic(topic)}
          >
            <h3>{topic.title}</h3>
            <p>{topic.description}</p>
            <span className="badge" style={{background:'#e6fffa', color: '#006666'}}>
                Dynamic Mode
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PracticeSelection;
