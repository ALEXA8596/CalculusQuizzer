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

## Part 2: Implementation Plan

### Phase 1: Schema & Data Layer Refactor

**Goal:** Establish new question schema and data organization.

**Steps:**
1. Create unified Question interface in `src/types/question.js` (using JSDoc)
2. Refactor `data/` folder structure by subject
3. Create `src/data/index.js` that recursively imports from `subjects/`
4. Migrate existing calculus data to new schema
5. Add sample questions for 2-3 new subjects (Physics, History) as proof of concept

**Files:**
- New: `src/types/question.js` - Schema definitions with JSDoc
- New: `src/data/subjects/math/calculus.js`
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
| **Create** | `src/types/question.js`, `src/components/questions/*`, `src/components/ImageEditor/*`, `src/utils/imageRenderer.js`, `src/utils/answerValidator.js`, `src/data/subjects/**` |
| **Modify** | `src/App.js`, `src/App.css`, `src/components/Quiz.js`, `src/components/PracticeQuiz.js`, `src/components/SetCreator.js`, `src/data/index.js` |
| **Delete** | `src/data/sets/` (migrated to `subjects/`) |

---

## Development Timeline (Estimated)

| Phase | Duration | Milestone |
|-------|----------|-----------|
| Phase 1 | 2-3 days | New schema, data migration |
| Phase 2 | 4-5 days | All question types functional |
| Phase 3 | 3-4 days | Image system working |
| Phase 4 | 4-5 days | Creator overhaul complete |
| Phase 5 | 2-3 days | UI polish |
| Phase 6 | 2-3 days | Testing & content |
| **Total** | **~3 weeks** | Full overhaul |

---

## Next Steps

1. Confirm this plan meets requirements
2. Decide on app rename (Quizzer, StudyForge, other?)
3. Begin Phase 1 implementation
