# AGENTS.md - AI Agent Guidelines for Quizzer

## Project Overview

**Quizzer** is a React-based educational quiz application that supports multiple question types, mathematical formulas (via LaTeX), and dynamic problem generation. Originally designed for calculus practice, it now supports multiple subjects including math, science, and social sciences.

### Core Purpose
- Browse subjects and topics with various question types
- Learn formulas through fill-in-the-blank memorization
- Practice problems with dynamically generated values
- Create custom problem sets via the SetCreator wizard

---

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.4 | UI framework |
| MathLive | 0.108.2 | LaTeX math input and rendering |
| Create React App | 5.0.1 | Build tooling |
| Testing Library | 6.9.1+ | Component testing |

### Key Dependencies
- `mathlive`: Provides `<math-field>` web component for LaTeX rendering and input
- All math rendering uses MathLive, NOT KaTeX or MathJax

---

## Project Structure

```
src/
├── App.js                    # Main routing and mode switching
├── App.css                   # Global styles
├── index.js                  # React entry point
├── components/
│   ├── EnhancedQuiz.js       # Main quiz engine (supports all 9 question types)
│   ├── Quiz.js               # Legacy formula memorization quiz
│   ├── PracticeQuiz.js       # Legacy practice mode with dynamic generation
│   ├── SetCreator.js         # Multi-step wizard for creating problem sets
│   ├── SubjectBrowser.js     # Subject/topic navigation grid
│   ├── MathInput.js          # MathLive input wrapper with custom keypad
│   ├── TopicSelection.js     # Legacy topic picker
│   ├── PracticeSelection.js  # Legacy practice topic picker
│   ├── questions/            # Question type components
│   │   ├── QuestionRenderer.js    # Dispatcher to type-specific components
│   │   ├── MultipleChoice.js
│   │   ├── TrueFalse.js
│   │   ├── FillBlank.js
│   │   ├── FillMultipleBlanks.js
│   │   ├── MultipleAnswers.js
│   │   ├── MultipleDropdowns.js
│   │   ├── Matching.js
│   │   ├── Categorization.js
│   │   ├── Ordering.js
│   │   └── questions.css
│   └── ImageEditor/          # Image annotation tools for questions
│       ├── ImageEditor.js
│       ├── ImageUploader.js
│       ├── RegionSelector.js
│       └── RegionConfigPanel.js
├── config/
│   └── schemaVersion.js      # Schema version constants and utilities
├── data/
│   ├── index.js              # Aggregates all problem sets
│   ├── loader.js             # Loads, validates, migrates problem sets
│   └── subjects/             # Problem set files by subject
│       ├── math/calculus.v1.0.0.js
│       ├── science/physics.v1.0.0.js
│       └── social/history.v1.0.0.js
├── types/
│   └── question.js           # JSDoc type definitions and constants
└── utils/
    ├── answerValidator.js    # Validates answers for all question types
    ├── problemGen.js         # Dynamic variable generation
    ├── promptUtils.js        # LaTeX detection utility
    ├── schemaMigration.js    # Schema migration logic
    └── imageRenderer.js      # Dynamic image rendering with variables
```

---

## Schema & Data Format

### Schema Version
- Current version: `1.0.0`
- Defined in: `src/config/schemaVersion.js`
- All problem sets MUST include `schemaVersion: '1.0.0'`

### Problem Set Structure
```javascript
{
  schemaVersion: '1.0.0',        // Required
  id: 'subject_category',        // Unique identifier
  title: 'Human Readable Title',
  description: 'Description text',
  subject: 'math',               // Key from SUBJECT_CATEGORIES
  category: 'calculus',          // Sub-category
  topics: [                      // Array of Topic objects
    {
      id: 'topic_id',
      title: 'Topic Title',
      description: 'Topic description',
      questions: [...]           // Array of Question objects
    }
  ],
  author: 'Author Name',
  createdAt: 'ISO date string',
  updatedAt: 'ISO date string'
}
```

### Subject Categories (defined in `types/question.js`)
- `math`: Mathematics (calculus, algebra, geometry, statistics, linear-algebra)
- `science`: Sciences (physics, chemistry, biology, earth-science)
- `social`: Social Sciences (history, economics, psychology, political-science)
- `engineering`: Engineering (circuits, thermodynamics, statics, fluid-mechanics)
- `languages`: Languages (vocabulary, grammar)

---

## Question Types (9 Total)

All question types are defined in `src/types/question.js` and rendered via `QuestionRenderer.js`.

### 1. `multiple-choice`
```javascript
{
  type: 'multiple-choice',
  prompt: 'Question text',
  options: [
    { id: 'a', text: 'Option A' },
    { id: 'b', text: 'Option B' }
  ],
  answer: { correctIndex: 0 }  // Zero-based index
}
```

### 2. `true-false`
```javascript
{
  type: 'true-false',
  prompt: 'Statement to evaluate',
  answer: { correct: true }  // or false
}
```

### 3. `fill-blank`
```javascript
{
  type: 'fill-blank',
  prompt: 'Prompt text (can include LaTeX)',
  answer: {
    value: '\\frac{1}{x}',
    acceptedValues: ['1/x', '1 / x']  // Optional alternatives
  }
}
```

### 4. `fill-multiple-blanks`
```javascript
{
  type: 'fill-multiple-blanks',
  prompt: 'Fill in [blank1] and [blank2]',
  blanks: [
    { id: 'blank1', label: 'First', answer: 'answer1' },
    { id: 'blank2', label: 'Second', answer: 'answer2' }
  ],
  answer: { blanks: { 'blank1': 'answer1', 'blank2': 'answer2' } }
}
```

### 5. `multiple-answers`
```javascript
{
  type: 'multiple-answers',
  prompt: 'Select all that apply',
  options: [
    { id: 'a', text: 'Option A', isCorrect: true },
    { id: 'b', text: 'Option B', isCorrect: false }
  ],
  answer: { correctIndices: [0, 2] }  // Zero-based
}
```

### 6. `multiple-dropdowns`
```javascript
{
  type: 'multiple-dropdowns',
  prompt: 'Text with [dropdown1] and [dropdown2]',
  dropdowns: [
    {
      id: 'dropdown1',
      placeholder: 'Select...',
      options: [{ id: 'opt1', text: 'Choice 1' }],
      correctOptionId: 'opt1'
    }
  ],
  answer: { selections: { 'dropdown1': 'opt1' } }
}
```

### 7. `matching`
```javascript
{
  type: 'matching',
  prompt: 'Match the items',
  pairs: [
    { leftId: 'l1', leftText: 'Left 1', rightId: 'r1', rightText: 'Right 1' }
  ],
  answer: { pairs: { 'l1': 'r1' } }
}
```

### 8. `categorization`
```javascript
{
  type: 'categorization',
  prompt: 'Categorize these items',
  items: [
    { id: 'item1', text: 'Item 1' }
  ],
  categories: [
    { id: 'cat1', name: 'Category 1', correctItems: ['item1'] }
  ],
  answer: { categories: { 'cat1': ['item1'] } }
}
```

### 9. `ordering`
```javascript
{
  type: 'ordering',
  prompt: 'Order these items',
  orderItems: [
    { id: 'a', text: 'First', correctPosition: 1 },
    { id: 'b', text: 'Second', correctPosition: 2 }
  ],
  answer: { correctOrder: ['a', 'b'] }
}
```

---

## Dynamic Variables (Problem Generation)

Questions can include dynamic variables that are evaluated at runtime.

### Variable Definition Syntax (in `vars` object)
```javascript
vars: {
  a: '1..10',           // Random integer from 1 to 10
  b: '2..5',            // Random integer from 2 to 5
  c: 'choices:[2,4,6]', // Random choice from array
  ans: 'a * b'          // Expression using previous vars
}
```

### Variable Placeholder Syntax
- In prompts/answers: `{varName}` (single braces)
- In image templates: `{{varName}}` (double braces)

### Sanity Check (Validation)
Use `sanityCheck` to ensure generated values produce valid questions. If the check fails, new values are generated (up to 100 attempts).

```javascript
sanityCheck: 'b * b >= 4 * a * c'  // Quadratic has real roots
sanityCheck: 'denominator !== 0'   // No division by zero
sanityCheck: 'x !== y'             // Distinct values
```

### Example Dynamic Question with Sanity Check
```javascript
{
  type: 'fill-blank',
  prompt: 'Solve: {a}x² + {b}x + {c} = 0',
  vars: {
    a: '1..5',
    b: '-10..10',
    c: '-10..10',
    discriminant: 'b * b - 4 * a * c'
  },
  sanityCheck: 'b * b >= 4 * a * c',  // Ensures real solutions
  answer: { value: '{ans}' }
}
```

### Example Dynamic Question (Basic)
```javascript
{
  type: 'fill-blank',
  prompt: '\\lim_{x \\to {b}} {a}x',
  vars: {
    a: '1..5',
    b: '1..9',
    ans: 'a * b'
  },
  answer: { value: '{ans}' }
}
```

---

## Coding Conventions

### React Patterns
- **Functional components only** with hooks (useState, useEffect, useCallback, useMemo, useReducer)
- **No class components**
- Props destructuring at function signature level
- useEffect cleanup for event listeners

### State Management
- Local state with useState for simple cases
- useReducer for complex state (see SetCreator.js pattern)
- No external state library (Redux, MobX)

### Styling
- CSS files per component (e.g., `EnhancedQuiz.css`)
- BEM-like class naming (e.g., `.question-content`, `.option-item.selected`)
- CSS variables not used; inline styles for dynamic values

### LaTeX Handling
- Use `containsLatex()` from `utils/promptUtils.js` to detect LaTeX
- Render LaTeX with: `<math-field read-only>{latex}</math-field>`
- MathInput component for editable LaTeX input
- **Never** use raw dollar signs or other LaTeX delimiters

### Answer Validation
- All validation logic in `utils/answerValidator.js`
- `normalizeLatex()` for comparing math expressions
- `normalizeText()` for text comparison
- Partial credit supported for matching/categorization/ordering

### File Naming
- Components: PascalCase (e.g., `QuestionRenderer.js`)
- Utilities: camelCase (e.g., `answerValidator.js`)
- Data files: `subject.vX.X.X.js` format
- CSS: matches component name (e.g., `EnhancedQuiz.css`)

---

## Common Operations

### Adding a New Question Type
1. Add type to `QuestionType` in `types/question.js`
2. Add display info to `QUESTION_TYPE_INFO` in `types/question.js`
3. Create component in `components/questions/`
4. Register in `RENDERERS` object in `QuestionRenderer.js`
5. Add validation function in `utils/answerValidator.js`
6. Handle in SetCreator.js editor

### Adding a New Problem Set
1. Create file in `data/subjects/{subject}/{category}.v1.0.0.js`
2. Export as `PROBLEM_SET` (named export)
3. Follow schema structure with `schemaVersion: '1.0.0'`
4. File is auto-loaded via `require.context` in `data/index.js`

### Adding a New Subject Category
1. Add to `SUBJECT_CATEGORIES` in `types/question.js`
2. Include name, icon, and subjects array

### Modifying Schema Version
1. Update `CURRENT_SCHEMA_VERSION` in `config/schemaVersion.js`
2. Add migration function in `utils/schemaMigration.js`
3. Update `SUPPORTED_VERSIONS` array

---

## Commands

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm start

# Run tests
npm test

# Production build
npm run build
```

---

## Testing Guidelines

- Tests use React Testing Library
- Test file convention: `*.test.js` alongside source
- Current test coverage is minimal (only App.test.js exists)
- When adding tests:
  - Focus on user interactions, not implementation
  - Mock MathLive web component if needed
  - Test answer validation utilities directly

---

## Important Implementation Details

### MathLive Integration
- `<math-field>` is a web component, not a React component
- Use `ref` to access the element and its methods
- Event handling: `addEventListener('input', handler)`
- Insert LaTeX programmatically: `mf.executeCommand(['insert', latex])`

### Quiz Flow (EnhancedQuiz.js)
1. Questions shuffled on mount
2. Dynamic variables processed via `processQuestion()`
3. User answer stored in `userAnswers` state by question ID
4. `validateAnswer()` checks correctness
5. `getPartialScore()` provides partial credit
6. Stats tracked: correct, incorrect, partial

### Data Loading (data/index.js)
- Uses webpack `require.context` for dynamic imports
- Processes all `.js` files in `data/subjects/` recursively
- Validates and migrates each problem set
- Exports: `ALL_PROBLEM_SETS`, `PROBLEM_SETS_BY_SUBJECT`, `ALL_TOPICS`

### Legacy Compatibility
- Old quiz format (formulas/problems arrays) supported
- `convertLegacyTopic()` in `schemaMigration.js` handles conversion
- Legacy components (Quiz.js, PracticeQuiz.js) still functional

---

## Known Limitations & TODOs

1. **Test file outdated**: `App.test.js` looks for "learn react" text that doesn't exist
2. **No TypeScript**: Uses JSDoc for type hints only
3. **No i18n**: All text is hardcoded in English
4. **LaTeX comparison**: Simple string normalization, not symbolic equivalence
5. **No backend**: All data is client-side only
6. **SetCreator output**: Generates JS code to copy, no file save

---

## Anti-Patterns to Avoid

1. **Don't use class components** - Project is 100% functional
2. **Don't import KaTeX/MathJax** - MathLive handles all math rendering
3. **Don't create new state management** - Keep it simple with hooks
4. **Don't skip schema version** - All problem sets need `schemaVersion`
5. **Don't hardcode IDs** - Use `Date.now()` pattern for unique IDs
6. **Don't mix {var} and {{var}}** - Single braces for vars, double for image templates

---

## Quick Reference: Key Files

| Task | File(s) |
|------|---------|
| Add question type | `types/question.js`, `questions/*.js`, `QuestionRenderer.js`, `answerValidator.js` |
| Add problem set | `data/subjects/{subject}/{name}.v1.0.0.js` |
| Modify quiz logic | `components/EnhancedQuiz.js` |
| Change navigation | `App.js`, `SubjectBrowser.js` |
| Update styling | `App.css`, component-specific `.css` files |
| Validate answers | `utils/answerValidator.js` |
| Generate dynamic values | `utils/problemGen.js`, `EnhancedQuiz.js:processQuestion()` |
