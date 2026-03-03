/**
 * Schema Migration Utilities
 * Handles automatic migration of problem sets between schema versions
 */

import { semverCompare, CURRENT_SCHEMA_VERSION } from '../config/schemaVersion';

/**
 * Migration functions for each version upgrade
 * Each function transforms data from the previous version to the target version
 */
const MIGRATIONS = {
  // Base version - no migration needed
  '1.0.0': (data) => ({
    ...data,
    schemaVersion: '1.0.0'
  }),
  
  // Future migrations would look like:
  // '1.1.0': (data) => ({
  //   ...data,
  //   schemaVersion: '1.1.0',
  //   topics: data.topics.map(t => ({
  //     ...t,
  //     questions: t.questions.map(q => ({
  //       ...q,
  //       difficulty: q.difficulty || 'medium'
  //     }))
  //   }))
  // }),
};

/**
 * Convert legacy format (pre-versioned) to new schema
 * @param {Object} legacyTopic - Old topic format from standard.js
 * @returns {Object} - New format topic
 */
export function convertLegacyTopic(legacyTopic) {
  const questions = [];
  
  // Convert formulas to fill-blank questions
  if (legacyTopic.formulas) {
    legacyTopic.formulas.forEach(formula => {
      questions.push({
        id: formula.id,
        type: 'fill-blank',
        prompt: formula.name,
        answer: {
          value: formula.latex,
          acceptedValues: []
        },
        hints: formula.hints || [],
        difficulty: 'medium'
      });
    });
  }
  
  // Convert problems to fill-blank questions with variables
  if (legacyTopic.problems) {
    legacyTopic.problems.forEach(problem => {
      questions.push({
        id: problem.id,
        type: 'fill-blank',
        prompt: problem.question,
        vars: problem.vars,
        answer: {
          value: problem.answer
        },
        difficulty: 'medium'
      });
    });
  }
  
  return {
    id: legacyTopic.id,
    title: legacyTopic.title,
    description: legacyTopic.description,
    questions
  };
}

/**
 * Convert legacy problem set to new schema format
 * @param {Object[]} legacyTopics - Array of legacy topics
 * @param {Object} metadata - Additional metadata
 * @returns {Object} - New ProblemSet format
 */
export function convertLegacyProblemSet(legacyTopics, metadata = {}) {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    id: metadata.id || 'converted_set',
    title: metadata.title || 'Converted Problem Set',
    description: metadata.description || 'Converted from legacy format',
    subject: metadata.subject || 'math',
    category: metadata.category || 'general',
    topics: legacyTopics.map(convertLegacyTopic),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

/**
 * Apply migrations to bring a problem set up to current version
 * @param {Object} problemSet - Problem set data with schemaVersion
 * @returns {Object} - Migrated problem set
 */
export function migrate(problemSet) {
  if (!problemSet.schemaVersion) {
    throw new Error('Problem set missing schemaVersion - may need legacy conversion');
  }
  
  let current = { ...problemSet };
  const versions = Object.keys(MIGRATIONS).sort(semverCompare);
  
  for (const version of versions) {
    if (semverCompare(current.schemaVersion, version) < 0) {
      console.log(`Migrating from ${current.schemaVersion} to ${version}`);
      current = MIGRATIONS[version](current);
    }
  }
  
  return current;
}

/**
 * Validate problem set structure
 * @param {Object} problemSet - Problem set to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateProblemSet(problemSet) {
  const errors = [];
  
  if (!problemSet.schemaVersion) {
    errors.push('Missing required field: schemaVersion');
  }
  
  if (!problemSet.id) {
    errors.push('Missing required field: id');
  }
  
  if (!problemSet.title) {
    errors.push('Missing required field: title');
  }
  
  if (!problemSet.subject) {
    errors.push('Missing required field: subject');
  }
  
  if (!Array.isArray(problemSet.topics)) {
    errors.push('Missing or invalid field: topics (must be array)');
  } else {
    problemSet.topics.forEach((topic, topicIndex) => {
      if (!topic.id) {
        errors.push(`Topic ${topicIndex}: missing id`);
      }
      if (!topic.title) {
        errors.push(`Topic ${topicIndex}: missing title`);
      }
      if (!Array.isArray(topic.questions)) {
        errors.push(`Topic ${topicIndex}: missing or invalid questions array`);
      } else {
        topic.questions.forEach((q, qIndex) => {
          if (!q.id) {
            errors.push(`Topic ${topicIndex}, Question ${qIndex}: missing id`);
          }
          if (!q.type) {
            errors.push(`Topic ${topicIndex}, Question ${qIndex}: missing type`);
          }
          if (!q.prompt) {
            errors.push(`Topic ${topicIndex}, Question ${qIndex}: missing prompt`);
          }
          if (!q.answer) {
            errors.push(`Topic ${topicIndex}, Question ${qIndex}: missing answer`);
          }
        });
      }
    });
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export default {
  migrate,
  convertLegacyTopic,
  convertLegacyProblemSet,
  validateProblemSet
};
