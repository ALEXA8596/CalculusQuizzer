/**
 * Answer Validator
 * Validates user answers against expected answers for all question types
 */

/**
 * Normalize LaTeX for comparison
 * @param {string} latex - LaTeX string
 * @returns {string} - Normalized string
 */
export function normalizeLatex(latex) {
  if (!latex) return '';
  return latex
    .replace(/\s/g, '')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '')
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .toLowerCase();
}

/**
 * Normalize text for comparison
 * @param {string} text - Text to normalize
 * @returns {string} - Normalized string
 */
export function normalizeText(text) {
  if (!text) return '';
  return text.trim().toLowerCase();
}

/**
 * Check if a fill-blank answer is correct
 * @param {string} userAnswer - User's answer
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateFillBlank(userAnswer, expected) {
  const normalizedUser = normalizeLatex(userAnswer);
  const normalizedExpected = normalizeLatex(expected.value);
  
  if (normalizedUser === normalizedExpected) return true;
  
  // Check accepted alternatives
  if (expected.acceptedValues) {
    return expected.acceptedValues.some(alt => 
      normalizeLatex(alt) === normalizedUser
    );
  }
  
  return false;
}

/**
 * Check if multiple-choice answer is correct
 * @param {number} userIndex - Selected option index
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateMultipleChoice(userIndex, expected) {
  return userIndex === expected.correctIndex;
}

/**
 * Check if true-false answer is correct
 * @param {boolean} userAnswer - User's answer
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateTrueFalse(userAnswer, expected) {
  return userAnswer === expected.correct;
}

/**
 * Check if multiple-answers are correct
 * @param {number[]} userIndices - Selected indices
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateMultipleAnswers(userIndices, expected) {
  const sortedUser = [...userIndices].sort();
  const sortedExpected = [...expected.correctIndices].sort();
  
  if (sortedUser.length !== sortedExpected.length) return false;
  return sortedUser.every((val, idx) => val === sortedExpected[idx]);
}

/**
 * Check if fill-multiple-blanks answers are correct
 * @param {Object} userBlanks - { blankId: answer }
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateFillMultipleBlanks(userBlanks, expected) {
  const expectedBlanks = expected.blanks;
  
  for (const blankId of Object.keys(expectedBlanks)) {
    const userVal = normalizeText(userBlanks[blankId] || '');
    const expectedVal = normalizeText(expectedBlanks[blankId]);
    
    if (userVal !== expectedVal) return false;
  }
  
  return true;
}

/**
 * Check if matching pairs are correct
 * @param {Object} userPairs - { leftId: rightId }
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateMatching(userPairs, expected) {
  const expectedPairs = expected.pairs;
  
  for (const leftId of Object.keys(expectedPairs)) {
    if (userPairs[leftId] !== expectedPairs[leftId]) return false;
  }
  
  return true;
}

/**
 * Check if categorization is correct
 * @param {Object} userCategories - { categoryId: itemIds[] }
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateCategorization(userCategories, expected) {
  const expectedCategories = expected.categories;
  
  for (const catId of Object.keys(expectedCategories)) {
    const userItems = [...(userCategories[catId] || [])].sort();
    const expectedItems = [...expectedCategories[catId]].sort();
    
    if (userItems.length !== expectedItems.length) return false;
    if (!userItems.every((val, idx) => val === expectedItems[idx])) return false;
  }
  
  return true;
}

/**
 * Check if ordering is correct
 * @param {string[]} userOrder - Ordered item IDs
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateOrdering(userOrder, expected) {
  const expectedOrder = expected.correctOrder;
  
  if (userOrder.length !== expectedOrder.length) return false;
  return userOrder.every((val, idx) => val === expectedOrder[idx]);
}

/**
 * Check if dropdown selections are correct
 * @param {Object} userSelections - { dropdownId: selectedOptionId }
 * @param {Object} expected - Expected answer config
 * @returns {boolean}
 */
function validateMultipleDropdowns(userSelections, expected) {
  const expectedSelections = expected.selections;
  
  for (const dropId of Object.keys(expectedSelections)) {
    if (userSelections[dropId] !== expectedSelections[dropId]) return false;
  }
  
  return true;
}

/**
 * Main validation function
 * @param {string} questionType - Type of question
 * @param {*} userAnswer - User's answer (format depends on type)
 * @param {Object} expectedAnswer - Expected answer configuration
 * @returns {{ correct: boolean, feedback?: string }}
 */
export function validateAnswer(questionType, userAnswer, expectedAnswer) {
  let correct = false;
  
  switch (questionType) {
    case 'fill-blank':
      correct = validateFillBlank(userAnswer, expectedAnswer);
      break;
    case 'multiple-choice':
      correct = validateMultipleChoice(userAnswer, expectedAnswer);
      break;
    case 'true-false':
      correct = validateTrueFalse(userAnswer, expectedAnswer);
      break;
    case 'multiple-answers':
      correct = validateMultipleAnswers(userAnswer, expectedAnswer);
      break;
    case 'fill-multiple-blanks':
      correct = validateFillMultipleBlanks(userAnswer, expectedAnswer);
      break;
    case 'matching':
      correct = validateMatching(userAnswer, expectedAnswer);
      break;
    case 'categorization':
      correct = validateCategorization(userAnswer, expectedAnswer);
      break;
    case 'ordering':
      correct = validateOrdering(userAnswer, expectedAnswer);
      break;
    case 'multiple-dropdowns':
      correct = validateMultipleDropdowns(userAnswer, expectedAnswer);
      break;
    default:
      console.warn(`Unknown question type: ${questionType}`);
  }
  
  return { correct };
}

/**
 * Get partial score for questions that support it
 * @param {string} questionType - Type of question
 * @param {*} userAnswer - User's answer
 * @param {Object} expectedAnswer - Expected answer configuration
 * @returns {{ score: number, maxScore: number, details: Object }}
 */
export function getPartialScore(questionType, userAnswer, expectedAnswer) {
  let score = 0;
  let maxScore = 1;
  const details = {};
  
  switch (questionType) {
    case 'multiple-answers': {
      const expected = new Set(expectedAnswer.correctIndices);
      const user = new Set(userAnswer);
      maxScore = expected.size;
      
      // Score correct selections
      for (const idx of user) {
        if (expected.has(idx)) score++;
        else score -= 0.5; // Penalty for wrong selections
      }
      
      score = Math.max(0, score);
      break;
    }
    
    case 'matching': {
      const pairs = expectedAnswer.pairs;
      maxScore = Object.keys(pairs).length;
      
      for (const leftId of Object.keys(pairs)) {
        if (userAnswer[leftId] === pairs[leftId]) {
          score++;
          details[leftId] = true;
        } else {
          details[leftId] = false;
        }
      }
      break;
    }
    
    case 'categorization': {
      const cats = expectedAnswer.categories;
      let totalItems = 0;
      
      for (const catId of Object.keys(cats)) {
        const expected = new Set(cats[catId]);
        const user = new Set(userAnswer[catId] || []);
        totalItems += expected.size;
        
        for (const item of expected) {
          if (user.has(item)) score++;
        }
      }
      
      maxScore = totalItems;
      break;
    }
    
    case 'fill-multiple-blanks': {
      const blanks = expectedAnswer.blanks;
      maxScore = Object.keys(blanks).length;
      
      for (const blankId of Object.keys(blanks)) {
        const userVal = normalizeText(userAnswer[blankId] || '');
        const expectedVal = normalizeText(blanks[blankId]);
        
        if (userVal === expectedVal) {
          score++;
          details[blankId] = true;
        } else {
          details[blankId] = false;
        }
      }
      break;
    }
    
    default:
      // For single-answer questions, it's all or nothing
      score = validateAnswer(questionType, userAnswer, expectedAnswer).correct ? 1 : 0;
  }
  
  return { score, maxScore, details };
}

export default {
  validateAnswer,
  getPartialScore,
  normalizeLatex,
  normalizeText
};
