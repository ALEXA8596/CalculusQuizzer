import React from 'react';
import { ALL_TOPICS } from '../data';

const TopicSelection = ({ onSelectTopic }) => {
  return (
    <div className="topic-selection">
      <h2>Select a Topic</h2>
      <div className="topics-grid">
        {ALL_TOPICS.map((topic, index) => (
          <button 
            key={topic.id || index} 
            className="topic-card"
            onClick={() => onSelectTopic(topic)}
          >
            <h3>{topic.title}</h3>
            <p>{topic.description}</p>
            <span className="badge">{topic.formulas.length} Formulas</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TopicSelection;
