/**
 * Data Index - Aggregates all problem sets
 * Dynamically loads all problem sets from subjects folder
 * Supports both new versioned format and legacy format for backward compatibility
 */

import { loadProblemSet, extractTopics, toLegacyFormat, groupBySubject } from './loader';

// Dynamically import all problem sets from subjects folder (recursive)
const requireSubjects = require.context('./subjects', true, /\.js$/);

const rawProblemSets = [];
requireSubjects.keys().forEach(fileName => {
  const module = requireSubjects(fileName);
  const problemSet = module.default || module;
  
  if (problemSet && typeof problemSet === 'object' && problemSet.schemaVersion) {
    rawProblemSets.push(problemSet);
  }
});

// Process all problem sets
const processedProblemSets = [];
rawProblemSets.forEach(ps => {
  try {
    processedProblemSets.push(loadProblemSet(ps));
  } catch (error) {
    console.error(`Failed to load problem set: ${error.message}`);
  }
});

// Export all problem sets
export const ALL_PROBLEM_SETS = processedProblemSets;

// Export grouped by subject
export const PROBLEM_SETS_BY_SUBJECT = groupBySubject(processedProblemSets);

// Extract all topics for backward compatibility
export const ALL_TOPICS = extractTopics(processedProblemSets);

// Legacy format topics for existing Quiz and PracticeQuiz components
export const LEGACY_TOPICS = ALL_TOPICS.map(topic => toLegacyFormat(topic));

// Also import legacy sets for backward compatibility (can be removed later)
const requireLegacy = require.context('./sets', false, /\.js$/);
const legacyTopics = [];

requireLegacy.keys().forEach(fileName => {
  const module = requireLegacy(fileName);
  const topics = module.TOPICS || module.default;
  
  if (Array.isArray(topics)) {
    legacyTopics.push(...topics);
  } else if (topics && typeof topics === 'object') {
    legacyTopics.push(topics);
  }
});

// Merge legacy topics (will be deprecated)
export const ALL_LEGACY_TOPICS = legacyTopics;

export default {
  ALL_PROBLEM_SETS,
  PROBLEM_SETS_BY_SUBJECT,
  ALL_TOPICS,
  LEGACY_TOPICS,
  ALL_LEGACY_TOPICS
};
