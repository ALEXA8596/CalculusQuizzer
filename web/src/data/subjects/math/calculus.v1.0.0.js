/**
 * Calculus Problem Set v1.0.0
 * Migrated from legacy format to new schema
 */

export const PROBLEM_SET = {
  schemaVersion: '1.0.0',
  id: 'math_calculus',
  title: 'Calculus',
  description: 'Comprehensive calculus topics including limits, derivatives, and integrals',
  subject: 'math',
  category: 'calculus',
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
  author: 'Quizzer Team',
  topics: [
    {
      id: 'limits',
      title: 'Limits',
      description: 'Fundamental limits and definitions',
      questions: [
        // Static formula questions
        {
          id: 'def_limit',
          type: 'fill-blank',
          prompt: 'Definition of Derivative via Limit',
          answer: {
            value: '\\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}'
          },
          difficulty: 'medium',
          hints: ['Think about the rate of change as h approaches zero'],
          explanation: 'This is the fundamental definition of the derivative.'
        },
        {
          id: 'lim_sin_x_over_x',
          type: 'fill-blank',
          prompt: 'Limit of sin(x)/x as x approaches 0',
          answer: {
            value: '1'
          },
          difficulty: 'easy',
          explanation: 'This is one of the most important limits in calculus.'
        },
        // Dynamic practice problems
        {
          id: 'dyn_lim_poly',
          type: 'fill-blank',
          prompt: '\\lim_{x \\to {b}} {a}x',
          vars: {
            a: '1..5',
            b: '1..9',
            ans: 'a*b'
          },
          answer: {
            value: '{ans}'
          },
          difficulty: 'easy',
          explanation: 'For continuous functions, substitute the value directly.'
        },
        // New question types
        {
          id: 'mc_limit_concept',
          type: 'multiple-choice',
          prompt: 'What does it mean for lim(x→a) f(x) = L?',
          options: [
            { id: 'a', text: 'f(a) = L' },
            { id: 'b', text: 'As x gets arbitrarily close to a, f(x) gets arbitrarily close to L' },
            { id: 'c', text: 'f(x) equals L when x = a' },
            { id: 'd', text: 'The function is continuous at a' }
          ],
          answer: {
            correctIndex: 1
          },
          difficulty: 'medium',
          explanation: 'The limit describes the behavior of f(x) as x approaches a, not necessarily the value at a.'
        },
        {
          id: 'tf_limit_exists',
          type: 'true-false',
          prompt: 'If f(a) exists, then lim(x→a) f(x) must also exist.',
          answer: {
            correct: false
          },
          difficulty: 'medium',
          explanation: 'A function can have a defined value at a point where the limit does not exist (e.g., step functions).'
        }
      ]
    },
    {
      id: 'derivatives_basic',
      title: 'Basic Derivatives',
      description: 'Power rule, exponentials, and logs',
      questions: [
        {
          id: 'power_rule',
          type: 'fill-blank',
          prompt: 'Derivative of x^n',
          answer: {
            value: 'nx^{n-1}',
            acceptedValues: ['n x^{n-1}', 'n*x^{n-1}']
          },
          difficulty: 'easy',
          explanation: 'The power rule: bring down the exponent and reduce by 1.'
        },
        {
          id: 'deriv_ex',
          type: 'fill-blank',
          prompt: 'Derivative of e^x',
          answer: {
            value: 'e^x'
          },
          difficulty: 'easy',
          explanation: 'e^x is its own derivative - a unique property of the natural exponential.'
        },
        {
          id: 'deriv_lnx',
          type: 'fill-blank',
          prompt: 'Derivative of ln(x)',
          answer: {
            value: '\\frac{1}{x}',
            acceptedValues: ['1/x']
          },
          difficulty: 'easy'
        },
        {
          id: 'deriv_sin',
          type: 'fill-blank',
          prompt: 'Derivative of sin(x)',
          answer: {
            value: '\\cos(x)',
            acceptedValues: ['cos(x)', 'cos x']
          },
          difficulty: 'easy'
        },
        {
          id: 'deriv_cos',
          type: 'fill-blank',
          prompt: 'Derivative of cos(x)',
          answer: {
            value: '-\\sin(x)',
            acceptedValues: ['-sin(x)', '-sin x']
          },
          difficulty: 'easy'
        },
        // Dynamic problems
        {
          id: 'dyn_deriv_power',
          type: 'fill-blank',
          prompt: '\\frac{d}{dx} ({c}x^{n})',
          vars: {
            c: '2..9',
            n: '2..5',
            new_c: 'c * n',
            new_n: 'n - 1'
          },
          answer: {
            value: '{new_c}x^{new_n}'
          },
          difficulty: 'easy',
          explanation: 'Apply the power rule: multiply coefficient by exponent, then decrease exponent by 1.'
        },
        {
          id: 'dyn_deriv_poly_sum',
          type: 'fill-blank',
          prompt: '\\frac{d}{dx} ({a}x + {b})',
          vars: {
            a: '2..5',
            b: '1..9'
          },
          answer: {
            value: '{a}'
          },
          difficulty: 'easy',
          explanation: 'The derivative of a constant is 0, and the derivative of ax is a.'
        },
        // Matching question
        {
          id: 'match_derivatives',
          type: 'matching',
          prompt: 'Match each function with its derivative:',
          pairs: [
            { leftId: 'l1', leftText: 'x²', rightId: 'r1', rightText: '2x' },
            { leftId: 'l2', leftText: 'eˣ', rightId: 'r2', rightText: 'eˣ' },
            { leftId: 'l3', leftText: 'ln(x)', rightId: 'r3', rightText: '1/x' },
            { leftId: 'l4', leftText: 'sin(x)', rightId: 'r4', rightText: 'cos(x)' }
          ],
          answer: {
            pairs: { 'l1': 'r1', 'l2': 'r2', 'l3': 'r3', 'l4': 'r4' }
          },
          difficulty: 'medium'
        }
      ]
    },
    {
      id: 'integrals_basic',
      title: 'Basic Integrals',
      description: 'Common antiderivatives',
      questions: [
        {
          id: 'int_x_n',
          type: 'fill-blank',
          prompt: 'Integral of x^n (n ≠ -1)',
          answer: {
            value: '\\frac{x^{n+1}}{n+1} + C'
          },
          difficulty: 'medium',
          explanation: 'The reverse of the power rule.'
        },
        {
          id: 'int_1_over_x',
          type: 'fill-blank',
          prompt: 'Integral of 1/x',
          answer: {
            value: '\\ln|x| + C',
            acceptedValues: ['ln|x| + C', 'ln(|x|) + C']
          },
          difficulty: 'medium'
        },
        {
          id: 'dyn_int_basic',
          type: 'fill-blank',
          prompt: '\\int {k} dx',
          vars: {
            k: '1..9'
          },
          answer: {
            value: '{k}x + C'
          },
          difficulty: 'easy',
          explanation: 'The integral of a constant k is kx + C.'
        },
        // Multiple answers question
        {
          id: 'ma_integration_techniques',
          type: 'multiple-answers',
          prompt: 'Which techniques can be used to evaluate ∫x·eˣ dx? (Select all that apply)',
          options: [
            { id: 'a', text: 'Integration by parts', isCorrect: true },
            { id: 'b', text: 'U-substitution', isCorrect: false },
            { id: 'c', text: 'Tabular integration', isCorrect: true },
            { id: 'd', text: 'Partial fractions', isCorrect: false }
          ],
          answer: {
            correctIndices: [0, 2]
          },
          difficulty: 'hard',
          explanation: 'Integration by parts is the standard approach; tabular integration is a shortcut method for repeated parts.'
        }
      ]
    },
    {
      id: 'chain_rule',
      title: 'Chain Rule',
      description: 'Derivatives of composite functions',
      questions: [
        {
          id: 'chain_rule_formula',
          type: 'fill-blank',
          prompt: 'Chain Rule: d/dx [f(g(x))] = ?',
          answer: {
            value: "f'(g(x)) \\cdot g'(x)",
            acceptedValues: ["f'(g(x)) g'(x)", "f'(g(x))*g'(x)"]
          },
          difficulty: 'medium',
          explanation: "Derivative of outer function evaluated at inner, times derivative of inner."
        },
        {
          id: 'categorize_rules',
          type: 'categorization',
          prompt: 'Categorize each expression by which differentiation rule it primarily requires:',
          categories: [
            { id: 'power', name: 'Power Rule', correctItems: ['item1', 'item4'] },
            { id: 'chain', name: 'Chain Rule', correctItems: ['item2', 'item5'] },
            { id: 'product', name: 'Product Rule', correctItems: ['item3', 'item6'] }
          ],
          items: [
            { id: 'item1', text: 'x⁵' },
            { id: 'item2', text: 'sin(x²)' },
            { id: 'item3', text: 'x·eˣ' },
            { id: 'item4', text: '3x²' },
            { id: 'item5', text: 'e^(2x)' },
            { id: 'item6', text: 'x·ln(x)' }
          ],
          answer: {
            categories: {
              'power': ['item1', 'item4'],
              'chain': ['item2', 'item5'],
              'product': ['item3', 'item6']
            }
          },
          difficulty: 'hard'
        }
      ]
    }
  ]
};

export default PROBLEM_SET;
