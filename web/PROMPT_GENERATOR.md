# LLM Prompt for Generating Calculus Quizzer Data

Use the prompt below to generate new topic files for the application. Replace `[INSERT TOPIC HERE]` with your desired subject.

---

**Prompt:**

I have a React application called "Calculus Quizzer" that tests users on mathematical formulas and randomly generates practice problems. I need you to generate a new dataset file for a specific topic.

**Task:**
Create a JavaScript code snippet that exports a set of formulas and dynamic practice problems for the topic: "[INSERT TOPIC HERE]"

**Output Format:**
The output must be valid JavaScript code that exports a `TOPICS` array containing a single topic object.

**Schema Definitions:**
1. **Formulas**: Static memory recall items.
   - `id`: Unique string.
   - `name`: Prompt text.
   - `latex`: Expected LaTeX answer.

2. **Problems (Dynamic)**: Templates for generating infinite random variations.
   - `vars`: An object defining variables.
     - Values can be range strings `"min..max"` (inclusive integers).
     - Values can be expressions using other variables (e.g. `"a * b"`).
   - `question`: LaTeX string with `{varName}` placeholders.
   - `answer`: LaTeX string with `{varName}` placeholders.

**Example Structure:**
```javascript
export const TOPICS = [
  {
    id: 'integration_by_parts',
    title: 'Integration by Parts',
    description: 'Practice applying the IBP formula.',
    // Static formulas for memorization
    formulas: [
      {
        id: 'ibp_formula',
        name: 'Integration by Parts Formula',
        latex: '\\int u dv = uv - \\int v du'
      }
    ],
    // Dynamic templates for practice
    problems: [
      {
        id: 'dyn_x_ex',
        name: 'Integral of x * e^ax',
        vars: {
          a: "2..9",           // Random integer 2 to 9
          a_sq: "a * a"        // Derived variable
        },
        // double backslashes required for JS strings
        question: '\\int x e^{{a}x} dx',
        answer: '\\frac{x e^{{a}x}}{{a}} - \\frac{e^{{a}x}}{{a_sq}} + C'
      }
    ]
  }
];
```

**Requirements:**
1. Ensure that all formulas related to the topic are included, but don't add out-of-scope formulas.
2. Add problems that relate to the formulas. (Usually, there should be one problem for each formula. However, if there are multiple cases, add more formulas or problems for each concept as needed.)
3. Ensure all LaTeX backslashes are escaped (use `\\`).
4. Return ONLY the code block.