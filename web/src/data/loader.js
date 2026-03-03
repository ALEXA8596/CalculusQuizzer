/**
 * Problem Set Loader
 * Handles loading, version checking, and migration of problem sets
 */

import { isCompatible, CURRENT_SCHEMA_VERSION, needsMigration } from '../config/schemaVersion';
import { migrate, validateProblemSet, convertLegacyProblemSet } from '../utils/schemaMigration';

/**
 * Load and validate a problem set
 * @param {Object} data - Raw problem set data
 * @returns {Object} - Validated and migrated problem set
 * @throws {Error} - If data is incompatible or invalid
 */
export function loadProblemSet(data) {
  // Check if this is legacy format (no schemaVersion)
  if (!data.schemaVersion) {
    // Check if it's an array of legacy topics
    if (Array.isArray(data)) {
      console.warn('Converting legacy topic array to new format');
      return convertLegacyProblemSet(data, {
        id: 'legacy_converted',
        title: 'Legacy Problem Set',
        subject: 'math'
      });
    }
    
    throw new Error(
      'Problem set missing schemaVersion. ' +
      'Please update to the new schema format.'
    );
  }
  
  // Check version compatibility
  if (!isCompatible(data.schemaVersion)) {
    throw new Error(
      `Incompatible schema version: ${data.schemaVersion}. ` +
      `This app supports version ${CURRENT_SCHEMA_VERSION}. ` +
      'Please update the problem set or the app.'
    );
  }
  
  // Auto-migrate if needed
  let processedData = data;
  if (needsMigration(data.schemaVersion)) {
    console.log(`Migrating problem set from ${data.schemaVersion} to ${CURRENT_SCHEMA_VERSION}`);
    processedData = migrate(data);
  }
  
  // Validate structure
  const validation = validateProblemSet(processedData);
  if (!validation.valid) {
    console.error('Problem set validation errors:', validation.errors);
    throw new Error(
      `Invalid problem set structure:\n${validation.errors.join('\n')}`
    );
  }
  
  return processedData;
}

/**
 * Load multiple problem sets and merge them
 * @param {Object[]} dataSets - Array of problem set data
 * @returns {Object[]} - Array of loaded problem sets
 */
export function loadProblemSets(dataSets) {
  const loaded = [];
  const errors = [];
  
  dataSets.forEach((data, index) => {
    try {
      loaded.push(loadProblemSet(data));
    } catch (error) {
      errors.push({ index, error: error.message });
    }
  });
  
  if (errors.length > 0) {
    console.warn('Some problem sets failed to load:', errors);
  }
  
  return loaded;
}

/**
 * Extract all topics from loaded problem sets
 * Provides backward compatibility with existing components
 * @param {Object[]} problemSets - Array of loaded problem sets
 * @returns {Object[]} - Flat array of topics with parent info
 */
export function extractTopics(problemSets) {
  const topics = [];
  
  problemSets.forEach(ps => {
    ps.topics.forEach(topic => {
      topics.push({
        ...topic,
        _problemSetId: ps.id,
        _subject: ps.subject,
        _category: ps.category
      });
    });
  });
  
  return topics;
}

/**
 * Create a backward-compatible topic format for existing Quiz/PracticeQuiz components
 * @param {Object} topic - New format topic
 * @returns {Object} - Legacy-compatible topic
 */
export function toLegacyFormat(topic) {
  const formulas = [];
  const problems = [];
  
  topic.questions.forEach(q => {
    if (q.vars) {
      // Dynamic problem
      problems.push({
        id: q.id,
        name: q.prompt,
        vars: q.vars,
        question: q.prompt,
        answer: q.answer.value
      });
    } else {
      // Static formula
      formulas.push({
        id: q.id,
        name: q.prompt,
        latex: q.answer.value,
        hints: q.hints
      });
    }
  });
  
  return {
    id: topic.id,
    title: topic.title,
    description: topic.description,
    formulas,
    problems
  };
}

/**
 * Group problem sets by subject and category
 * @param {Object[]} problemSets - Array of loaded problem sets
 * @returns {Object} - Grouped structure { subject: { category: problemSets[] } }
 */
export function groupBySubject(problemSets) {
  const grouped = {};
  
  problemSets.forEach(ps => {
    const subject = ps.subject || 'other';
    const category = ps.category || 'general';
    
    if (!grouped[subject]) {
      grouped[subject] = {};
    }
    if (!grouped[subject][category]) {
      grouped[subject][category] = [];
    }
    
    grouped[subject][category].push(ps);
  });
  
  return grouped;
}

export default {
  loadProblemSet,
  loadProblemSets,
  extractTopics,
  toLegacyFormat,
  groupBySubject
};
