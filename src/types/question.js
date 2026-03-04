/**
 * Question Schema Type Definitions (JSDoc)
 * Defines the structure for problem sets, topics, and questions
 */

/**
 * @typedef {'multiple-choice' | 'true-false' | 'fill-blank' | 'fill-multiple-blanks' | 'multiple-answers' | 'multiple-dropdowns' | 'matching' | 'categorization' | 'ordering'} QuestionType
 */

/**
 * @typedef {'easy' | 'medium' | 'hard'} Difficulty
 */

/**
 * @typedef {Object} ImageRegion
 * @property {string} id - Unique identifier for the region
 * @property {number} x - X coordinate
 * @property {number} y - Y coordinate
 * @property {number} width - Region width
 * @property {number} height - Region height
 * @property {string} template - Template string with {{var}} placeholders
 * @property {Object} [style] - Optional styling
 * @property {number} [style.fontSize] - Font size in pixels
 * @property {string} [style.fontFamily] - Font family
 * @property {string} [style.color] - Text color
 * @property {'left' | 'center' | 'right'} [style.align] - Text alignment
 */

/**
 * @typedef {Object} ImageConfig
 * @property {string} src - Base64 data URL or image URL
 * @property {number} width - Image width
 * @property {number} height - Image height
 * @property {ImageRegion[]} [regions] - Dynamic text regions
 */

/**
 * @typedef {Object} Option
 * @property {string} id - Unique option identifier
 * @property {string} text - Option text (can include LaTeX)
 * @property {boolean} [isCorrect] - Whether this is a correct answer (for multiple answers)
 */

/**
 * @typedef {Object} Blank
 * @property {string} id - Unique blank identifier
 * @property {string} [label] - Label for the blank (e.g., "Blank 1")
 * @property {string} answer - Expected answer
 * @property {string[]} [acceptedAnswers] - Alternative accepted answers
 */

/**
 * @typedef {Object} MatchPair
 * @property {string} leftId - ID for left item
 * @property {string} leftText - Text/content for left item
 * @property {string} rightId - ID for right item (correct match)
 * @property {string} rightText - Text/content for right item
 */

/**
 * @typedef {Object} CategoryItem
 * @property {string} id - Unique item identifier
 * @property {string} text - Item text
 */

/**
 * @typedef {Object} Category
 * @property {string} id - Unique category identifier
 * @property {string} name - Category name
 * @property {string[]} correctItems - IDs of items that belong in this category
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} id - Unique item identifier
 * @property {string} text - Item text
 * @property {number} correctPosition - Correct position (1-indexed)
 */

/**
 * @typedef {Object} DropdownConfig
 * @property {string} id - Unique dropdown identifier
 * @property {string} placeholder - Placeholder text
 * @property {Option[]} options - Available options
 * @property {string} correctOptionId - ID of correct option
 */

/**
 * @typedef {Object} VariableDefinitions
 * @property {string} [varName] - Variable definition (e.g., "1..10", "choices:[1,2,3]", "a + b")
 */

/**
 * @typedef {string} SanityCheck
 * A JavaScript expression that evaluates to true/false using generated variables.
 * If the expression evaluates to false, the question is regenerated with new random values.
 * Example: "b * b >= 4 * a * c" ensures quadratic formula has real solutions.
 * Example: "denominator !== 0" prevents division by zero.
 */

/**
 * Answer types based on question type:
 * - multiple-choice: { correctIndex: number }
 * - true-false: { correct: boolean }
 * - fill-blank: { value: string, acceptedValues?: string[] }
 * - fill-multiple-blanks: { blanks: { [blankId]: string } }
 * - multiple-answers: { correctIndices: number[] }
 * - multiple-dropdowns: { selections: { [dropdownId]: string } }
 * - matching: { pairs: { [leftId]: string } }
 * - categorization: { categories: { [categoryId]: string[] } }
 * - ordering: { correctOrder: string[] }
 * 
 * @typedef {Object} Answer
 * @property {number} [correctIndex] - For multiple-choice
 * @property {boolean} [correct] - For true-false
 * @property {string} [value] - For fill-blank
 * @property {string[]} [acceptedValues] - Alternative accepted values for fill-blank
 * @property {Object.<string, string>} [blanks] - For fill-multiple-blanks
 * @property {number[]} [correctIndices] - For multiple-answers
 * @property {Object.<string, string>} [selections] - For multiple-dropdowns
 * @property {Object.<string, string>} [pairs] - For matching
 * @property {Object.<string, string[]>} [categories] - For categorization
 * @property {string[]} [correctOrder] - For ordering
 */

/**
 * @typedef {Object} Question
 * @property {string} id - Unique question identifier
 * @property {QuestionType} type - Type of question
 * @property {string} prompt - Question prompt (can include LaTeX and {var} placeholders)
 * @property {ImageConfig} [promptImage] - Optional image for the prompt
 * @property {Option[]} [options] - Options for MC, Multiple Answers, Dropdowns
 * @property {Blank[]} [blanks] - For fill-in-blank variants
 * @property {MatchPair[]} [pairs] - For matching questions
 * @property {Category[]} [categories] - For categorization questions
 * @property {CategoryItem[]} [items] - Items to categorize
 * @property {OrderItem[]} [orderItems] - For ordering questions
 * @property {DropdownConfig[]} [dropdowns] - For multiple dropdown questions
 * @property {VariableDefinitions} [vars] - Variable definitions for dynamic generation
 * @property {SanityCheck} [sanityCheck] - Expression to validate generated variables (regenerates if false)
 * @property {Answer} answer - Answer configuration
 * @property {ImageConfig} [answerImage] - Optional image for the answer
 * @property {Difficulty} [difficulty] - Question difficulty
 * @property {string[]} [hints] - Optional hints
 * @property {string} [explanation] - Explanation shown after answering
 */

/**
 * @typedef {Object} Topic
 * @property {string} id - Unique topic identifier
 * @property {string} title - Topic title
 * @property {string} description - Topic description
 * @property {Question[]} questions - Array of questions
 * @property {string} [icon] - Optional icon identifier
 */

/**
 * @typedef {Object} ProblemSet
 * @property {string} schemaVersion - Semantic version (e.g., "1.0.0")
 * @property {string} id - Unique problem set identifier
 * @property {string} title - Problem set title
 * @property {string} description - Problem set description
 * @property {string} subject - Subject identifier (e.g., "math", "physics")
 * @property {string} [category] - Category within subject (e.g., "calculus", "mechanics")
 * @property {Topic[]} topics - Array of topics
 * @property {string} [createdAt] - ISO date string
 * @property {string} [updatedAt] - ISO date string
 * @property {string} [author] - Author name
 */

/**
 * Subject categories for organization
 */
export const SUBJECT_CATEGORIES = {
  math: {
    name: 'Mathematics',
    icon: '📐',
    subjects: ['calculus', 'algebra', 'geometry', 'statistics', 'linear-algebra']
  },
  science: {
    name: 'Sciences',
    icon: '🔬',
    subjects: ['physics', 'chemistry', 'biology', 'earth-science']
  },
  social: {
    name: 'Social Sciences',
    icon: '🌍',
    subjects: ['history', 'economics', 'psychology', 'political-science']
  },
  engineering: {
    name: 'Engineering',
    icon: '⚙️',
    subjects: ['circuits', 'thermodynamics', 'statics', 'fluid-mechanics']
  },
  languages: {
    name: 'Languages',
    icon: '📚',
    subjects: ['vocabulary', 'grammar']
  }
};

/**
 * Question type display names and icons
 */
export const QUESTION_TYPE_INFO = {
  'multiple-choice': { name: 'Multiple Choice', icon: '○', description: 'Single correct answer from options' },
  'true-false': { name: 'True/False', icon: '✓✗', description: 'Binary choice question' },
  'fill-blank': { name: 'Fill in the Blank', icon: '___', description: 'Single text/math input' },
  'fill-multiple-blanks': { name: 'Multiple Blanks', icon: '_,_', description: 'Multiple labeled blanks' },
  'multiple-answers': { name: 'Multiple Answers', icon: '☑', description: 'Select all that apply' },
  'multiple-dropdowns': { name: 'Multiple Dropdowns', icon: '▼▼', description: 'Multiple inline dropdowns' },
  'matching': { name: 'Matching', icon: '↔', description: 'Connect pairs' },
  'categorization': { name: 'Categorization', icon: '📁', description: 'Sort items into buckets' },
  'ordering': { name: 'Ordering', icon: '123', description: 'Arrange in sequence' }
};

export default {
  SUBJECT_CATEGORIES,
  QUESTION_TYPE_INFO
};
