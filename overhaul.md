# Quizzer App Overhaul - Feature Specification & Implementation Plan

## Executive Summary

Transform "Calculus Quizzer" into a comprehensive, multi-subject quiz platform with advanced question types, dynamic image generation, and a powerful quiz creation interface.

---

## Part 1: Feature Overview

### 1.1 Subject Expansion

Rebrand from "Calculus Quizzer" to **"Quizzer"** or **"StudyForge"**. Support subjects:

| Category | Subjects |
|----------|----------|
| Mathematics | Calculus, Algebra, Geometry, Statistics, Linear Algebra |
| Sciences | Physics, Chemistry, Biology, Earth Science |
| Social Sciences | History, Economics, Psychology, Political Science |
| Engineering | Circuits, Thermodynamics, Statics, Fluid Mechanics |
| Languages | Vocabulary, Grammar |

**Data Organization:**
```
data/
├── subjects/
│   ├── math/
│   │   ├── calculus.js
│   │   └── algebra.js
│   ├── science/
│   │   ├── physics.js
│   │   └── chemistry.js
│   └── ...
```

---

### 1.2 Question Types

| Type | Description | Answer Format |
|------|-------------|---------------|
| **Multiple Choice** | Single correct answer from options | `selectedIndex: number` |
| **True/False** | Binary choice | `answer: boolean` |
| **Fill-in-the-Blank** | Single text/math input | `answer: string` |
| **Fill-in-Multiple-Blanks** | Multiple labeled blanks | `answers: { [blankId]: string }` |
| **Multiple Answers** | Select all that apply | `selectedIndices: number[]` |
| **Multiple Dropdowns** | Multiple inline dropdowns | `selections: { [dropdownId]: number }` |
| **Matching** | Connect pairs | `pairs: { [leftId]: rightId }` |
| **Categorization** | Sort items into buckets | `buckets: { [categoryId]: itemId[] }` |
| **Ordering** | Arrange in sequence | `order: itemId[]` |

---

### 1.3 New Question Schema

```typescript
// Root problem set file structure
interface ProblemSet {
  schemaVersion: string;    // Semantic version, e.g. "1.0.0"
  id: string;
  title: string;
  description: string;
  subject: string;          // e.g. "math", "physics"
  topics: Topic[];
  createdAt?: string;       // ISO date
  updatedAt?: string;
  author?: string;
}

interface Topic {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

interface Question {
  id: string;
  type: QuestionType;
  
  // Content
  prompt: string;           // Can include LaTeX and {var} placeholders
  promptImage?: ImageConfig;
  
  // Type-specific config
  options?: Option[];       // For MC, Multiple Answers, Dropdowns
  blanks?: Blank[];         // For fill-in-blank variants
  pairs?: MatchPair[];      // For matching
  categories?: Category[];  // For categorization
  items?: OrderItem[];      // For ordering
  
  // Dynamic generation
  vars?: VariableDefinitions;
  
  // Answer validation
  answer: Answer;           // Type depends on question type
  answerImage?: ImageConfig;
  
  // Metadata
  difficulty?: 'easy' | 'medium' | 'hard';
  hints?: string[];
  explanation?: string;
}
```

---

### 1.4 Dynamic Image Generation

Allow question creators to:
1. **Upload base images** (diagrams, graphs, photos)
2. **Define variable regions** - Drag to select areas where text/values appear
3. **Bind regions to variables** - Text like `{{velocity}}` replaced at runtime

**ImageConfig Schema:**
```typescript
interface ImageConfig {
  src: string;              // Base64 or URL
  width: number;
  height: number;
  regions: ImageRegion[];
}

interface ImageRegion {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  template: string;         // e.g., "v = {{v}} m/s"
  style?: {
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    align?: 'left' | 'center' | 'right';
  };
}
```

**Runtime Processing:**
1. Load base image onto HTML Canvas
2. For each region, replace `{{var}}` with generated value
3. Render text onto canvas at specified coordinates
4. Export as data URL for display

---

### 1.5 Enhanced Set Creator

The creator UI will include:

| Section | Features |
|---------|----------|
| **Metadata** | Subject selector, topic title, description, tags |
| **Question Type Picker** | Visual selector for all 9 question types |
| **Prompt Editor** | Rich text + LaTeX + image upload |
| **Variable Definer** | Add vars with type (range, choices, expression) |
| **Answer Builder** | Type-specific UI (option list, blank definer, etc.) |
| **Image Editor** | Upload → drag regions → bind to variables |
| **Preview Panel** | Live preview with sample generated values |
| **Export** | Download as `.js` or `.json` |

---

### 1.6 Schema Versioning

**Purpose:** Ensure forward/backward compatibility as the schema evolves.

**Version Format:** Semantic Versioning (`MAJOR.MINOR.PATCH`)
- **MAJOR** (e.g., 1.0.0 → 2.0.0): Breaking changes, old files may not load
- **MINOR** (e.g., 1.0.0 → 1.1.0): New features, backward compatible
- **PATCH** (e.g., 1.0.0 → 1.0.1): Bug fixes, fully compatible

**App Behavior:**
```typescript
// src/config/schemaVersion.js
export const CURRENT_SCHEMA_VERSION = '1.0.0';
export const SUPPORTED_VERSIONS = ['1.0.0']; // Can load these versions

// Version compatibility logic
export function isCompatible(fileVersion: string): boolean {
  const [fileMajor] = fileVersion.split('.').map(Number);
  const [appMajor] = CURRENT_SCHEMA_VERSION.split('.').map(Number);
  return fileMajor === appMajor; // Same major version = compatible
}
```

**File Naming Convention:**
```
subjects/
├── math/
│   ├── calculus.v1.0.0.js      # Locked version
│   ├── calculus.v1.1.0.js      # Minor update
│   └── calculus.latest.js      # Symlink/alias to newest
```

**Migration System:**
```typescript
// src/utils/schemaMigration.js
const MIGRATIONS = {
  '1.0.0': (data) => data, // Base version, no migration
  '1.1.0': (data) => ({
    ...data,
    schemaVersion: '1.1.0',
    topics: data.topics.map(t => ({
      ...t,
      questions: t.questions.map(q => ({
        ...q,
        difficulty: q.difficulty || 'medium' // New field with default
      }))
    }))
  }),
};

export function migrate(problemSet: ProblemSet): ProblemSet {
  let current = problemSet;
  const versions = Object.keys(MIGRATIONS).sort(semverCompare);
  
  for (const version of versions) {
    if (semverCompare(current.schemaVersion, version) < 0) {
      current = MIGRATIONS[version](current);
    }
  }
  return current;
}
```

**Loader with Version Check:**
```typescript
// src/data/loader.js
import { isCompatible, CURRENT_SCHEMA_VERSION } from '../config/schemaVersion';
import { migrate } from '../utils/schemaMigration';

export function loadProblemSet(data: ProblemSet): ProblemSet {
  if (!data.schemaVersion) {
    throw new Error('Problem set missing schemaVersion');
  }
  
  if (!isCompatible(data.schemaVersion)) {
    throw new Error(
      `Incompatible schema version: ${data.schemaVersion}. ` +
      `App supports: ${CURRENT_SCHEMA_VERSION}`
    );
  }
  
  // Auto-migrate if minor version differs
  return migrate(data);
}
```

**Export with Version Stamp:**
When users export from SetCreator:
```javascript
// Automatically stamps current version
export const PROBLEM_SET = {
  schemaVersion: '1.0.0',  // Auto-inserted
  id: 'user_calculus_derivatives',
  title: 'Calculus - Derivatives',
  // ...
};
```

**Version History Table:**
| Version | Changes | Release |
|---------|---------|--------|
| 1.0.0 | Initial schema with all question types | v1.0 |
| 1.1.0 | Added `difficulty` field, image regions | v1.1 |
| 1.2.0 | Added `explanation` and `hints` arrays | v1.2 |
| 2.0.0 | Restructured answer format (breaking) | v2.0 |

---

## Part 2: Implementation Plan

### Phase 1: Schema & Data Layer Refactor

**Goal:** Establish new question schema, data organization, and version system.

**Steps:**
1. Create `src/config/schemaVersion.js` with `CURRENT_SCHEMA_VERSION = '1.0.0'`
2. Create unified ProblemSet/Question interface in `src/types/question.js` (using JSDoc)
3. Create `src/utils/schemaMigration.js` with migration functions
4. Create `src/data/loader.js` with version validation and auto-migration
5. Refactor `data/` folder structure by subject with versioned filenames
6. Update `src/data/index.js` to use loader with version checks
7. Migrate existing calculus data to new schema as `calculus.v1.0.0.js`
8. Add sample questions for 2-3 new subjects (Physics, History) as proof of concept

**Files:**
- New: `src/config/schemaVersion.js` - Version constants
- New: `src/types/question.js` - Schema definitions with JSDoc
- New: `src/utils/schemaMigration.js` - Migration utilities
- New: `src/data/loader.js` - Versioned loader
- New: `src/data/subjects/math/calculus.v1.0.0.js`
- Modified: `src/data/index.js`

---

### Phase 2: Question Type Components

**Goal:** Build renderer and validator for each question type.

**Steps:**
1. Create `src/components/questions/` directory
2. Build base `QuestionRenderer.js` that delegates to type-specific components
3. Implement each question type:
   - `MultipleChoice.js`
   - `TrueFalse.js`
   - `FillBlank.js`
   - `FillMultipleBlanks.js`
   - `MultipleAnswers.js`
   - `MultipleDropdowns.js`
   - `Matching.js`
   - `Categorization.js`
   - `Ordering.js`
4. Create `src/utils/answerValidator.js` with type-specific validation logic
5. Update `Quiz.js` and `PracticeQuiz.js` to use `QuestionRenderer`

**Component Pattern:**
```jsx
// QuestionRenderer.js
const RENDERERS = {
  'multiple-choice': MultipleChoice,
  'true-false': TrueFalse,
  // ...
};

export const QuestionRenderer = ({ question, value, onChange }) => {
  const Component = RENDERERS[question.type];
  return <Component question={question} value={value} onChange={onChange} />;
};
```

---

### Phase 3: Dynamic Image System

**Goal:** Enable image upload, region editing, and runtime rendering.

**Steps:**
1. Install `fabric.js` for canvas manipulation and region selection
2. Create `src/components/ImageEditor/`:
   - `ImageUploader.js` - Drag & drop, converts to base64
   - `RegionSelector.js` - Canvas overlay for drawing regions
   - `RegionConfigPanel.js` - Configure template text and style per region
3. Create `src/utils/imageRenderer.js`:
   - `renderDynamicImage(imageConfig, variables)` → returns data URL
4. Integrate into SetCreator and Quiz components

**Key Functions:**
```javascript
// imageRenderer.js
export async function renderDynamicImage(config, vars) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Load base image
  const img = await loadImage(config.src);
  canvas.width = config.width;
  canvas.height = config.height;
  ctx.drawImage(img, 0, 0);
  
  // Render each region
  for (const region of config.regions) {
    const text = region.template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '');
    ctx.font = `${region.style?.fontSize || 16}px ${region.style?.fontFamily || 'Arial'}`;
    ctx.fillStyle = region.style?.color || '#000';
    ctx.fillText(text, region.x, region.y + region.height);
  }
  
  return canvas.toDataURL();
}
```

---

### Phase 4: SetCreator Overhaul

**Goal:** Rebuild the creator with all new features.

**Steps:**
1. Create multi-step wizard UI:
   - Step 1: Subject & Topic metadata
   - Step 2: Question type selection
   - Step 3: Prompt + Variables
   - Step 4: Answer configuration (type-specific)
   - Step 5: Image editing (optional)
   - Step 6: Preview & Save
2. Build type-specific answer builders:
   - `OptionListBuilder.js` (for MC, Multiple Answers)
   - `BlankDefiner.js` (for fill-in variants)
   - `MatchingBuilder.js`
   - `CategoryBuilder.js`
   - `OrderingBuilder.js`
3. Integrate `ImageEditor` components
4. Add live preview with `generateProblem()` and `renderDynamicImage()`
5. Export as downloadable `.js` file

**UI Layout:**
```
┌─────────────────────────────────────────────────────┐
│  [1]─[2]─[3]─[4]─[5]─[6]   Progress Steps           │
├─────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────┐   │
│  │                     │  │                     │   │
│  │   Editor Panel      │  │   Live Preview      │   │
│  │   (changes per      │  │                     │   │
│  │    step)            │  │   [Regenerate]      │   │
│  │                     │  │                     │   │
│  └─────────────────────┘  └─────────────────────┘   │
├─────────────────────────────────────────────────────┤
│  [Back]                              [Next / Save]  │
└─────────────────────────────────────────────────────┘
```

---

### Phase 5: UI/UX Polish & Subject Browser

**Goal:** Create intuitive navigation for multi-subject content.

**Steps:**
1. Build `SubjectBrowser.js` - Grid of subject cards with icons
2. Add breadcrumb navigation: Home → Subject → Topic → Quiz
3. Create subject-specific theming (colors, icons)
4. Add search/filter functionality
5. Responsive design improvements

---

### Phase 6: Testing & Migration

**Goal:** Ensure stability and migrate existing data.

**Steps:**
1. Write unit tests for `answerValidator.js` and `problemGen.js`
2. Write component tests for each question type
3. Migrate all existing calculus questions to new schema
4. Create sample content for 3+ subjects
5. User acceptance testing

---

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Image editing library | Fabric.js | Rich canvas manipulation, selection tools built-in |
| State management | React Context + useReducer | Sufficient for form state, avoids Redux complexity |
| Schema validation | Zod or Yup | Runtime validation for imported question files |
| File format | JS modules (current) | Keeps `require.context` pattern working |

---

## File Impact Summary

| Action | Files |
|--------|-------|
| **Create** | `src/config/schemaVersion.js`, `src/types/question.js`, `src/utils/schemaMigration.js`, `src/data/loader.js`, `src/components/questions/*`, `src/components/ImageEditor/*`, `src/utils/imageRenderer.js`, `src/utils/answerValidator.js`, `src/data/subjects/**/*.v1.0.0.js` |
| **Modify** | `src/App.js`, `src/App.css`, `src/components/Quiz.js`, `src/components/PracticeQuiz.js`, `src/components/SetCreator.js`, `src/data/index.js` |
| **Delete** | `src/data/sets/` (migrated to versioned `subjects/`) |