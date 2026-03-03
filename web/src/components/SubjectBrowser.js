/**
 * Subject Browser Component
 * Grid of subject cards with navigation to topics and quizzes
 */

import React, { useMemo } from 'react';
import { SUBJECT_CATEGORIES } from '../types/question';
import { ALL_PROBLEM_SETS, PROBLEM_SETS_BY_SUBJECT } from '../data';
import './SubjectBrowser.css';

const SubjectBrowser = ({ onSelectTopic, onSelectProblemSet, mode = 'browse' }) => {
  // Group problem sets by category
  const subjectData = useMemo(() => {
    const data = {};
    
    Object.entries(SUBJECT_CATEGORIES).forEach(([key, category]) => {
      const problemSets = [];
      
      // Get problem sets for this subject
      if (PROBLEM_SETS_BY_SUBJECT[key]) {
        Object.values(PROBLEM_SETS_BY_SUBJECT[key]).forEach(sets => {
          problemSets.push(...sets);
        });
      }
      
      // Also check if any problem sets have this as their subject
      ALL_PROBLEM_SETS.forEach(ps => {
        if (ps.subject === key && !problemSets.find(p => p.id === ps.id)) {
          problemSets.push(ps);
        }
      });
      
      if (problemSets.length > 0) {
        data[key] = {
          ...category,
          key,
          problemSets,
          totalTopics: problemSets.reduce((sum, ps) => sum + ps.topics.length, 0),
          totalQuestions: problemSets.reduce((sum, ps) => 
            sum + ps.topics.reduce((tSum, t) => tSum + t.questions.length, 0), 0
          )
        };
      }
    });
    
    return data;
  }, []);

  return (
    <div className="subject-browser">
      <h2>Choose a Subject</h2>
      <p className="subtitle">
        {mode === 'learn' ? 'Select a subject to review formulas and concepts' : 
         mode === 'practice' ? 'Select a subject to practice problems' : 
         'Browse available content'}
      </p>
      
      <div className="subject-grid">
        {Object.values(subjectData).map(subject => (
          <SubjectCard 
            key={subject.key}
            subject={subject}
            onSelect={() => onSelectProblemSet ? onSelectProblemSet(subject) : null}
          />
        ))}
      </div>
      
      {Object.keys(subjectData).length === 0 && (
        <div className="empty-state">
          <p>No content available yet.</p>
          <p className="hint">Create problem sets using the Set Creator!</p>
        </div>
      )}
    </div>
  );
};

const SubjectCard = ({ subject, onSelect }) => {
  return (
    <div className="subject-card" onClick={onSelect}>
      <span className="subject-icon">{subject.icon}</span>
      <h3>{subject.name}</h3>
      <div className="subject-stats">
        <span>{subject.problemSets.length} sets</span>
        <span>{subject.totalTopics} topics</span>
        <span>{subject.totalQuestions} questions</span>
      </div>
      <ul className="problem-set-list">
        {subject.problemSets.slice(0, 3).map(ps => (
          <li key={ps.id}>{ps.title}</li>
        ))}
        {subject.problemSets.length > 3 && (
          <li className="more">+{subject.problemSets.length - 3} more</li>
        )}
      </ul>
    </div>
  );
};

export default SubjectBrowser;

// Topic Selection within a subject
export const TopicBrowser = ({ subject, onSelectTopic, onBack }) => {
  return (
    <div className="topic-browser">
      <button onClick={onBack} className="back-btn">← Back to Subjects</button>
      
      <div className="topic-header">
        <span className="subject-icon large">{subject.icon}</span>
        <h2>{subject.name}</h2>
      </div>
      
      {subject.problemSets.map(ps => (
        <div key={ps.id} className="problem-set-section">
          <h3>{ps.title}</h3>
          <p className="ps-description">{ps.description}</p>
          
          <div className="topics-grid">
            {ps.topics.map(topic => (
              <div 
                key={topic.id} 
                className="topic-card"
                onClick={() => onSelectTopic(topic, ps)}
              >
                <h4>{topic.title}</h4>
                <p>{topic.description}</p>
                <span className="question-count">
                  {topic.questions.length} questions
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
