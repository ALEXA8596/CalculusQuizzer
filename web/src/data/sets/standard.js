/**
 * Schema for Formula Sets
 * 
 * type Topic = {
 *   id: string,
 *   title: string,
 *   description: string,
 *   formulas: Formula[]
 * }
 * 
 * type Formula = {
 *   id: string,
 *   name: string, // The prompt for the user
 *   latex: string, // The expected LaTeX answer
 *   hints?: string[]
 * }
 */

export const TOPICS = [
  {
    id: 'limits',
    title: 'Limits',
    description: 'Fundamental limits and definitions',
    formulas: [
      {
        id: 'def_limit',
        name: 'Definition of Derivative via Limit',
        latex: '\\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}'
      },
      {
        id: 'lim_sin_x_over_x',
        name: 'Limit of sin(x)/x as x approaches 0',
        latex: '1'
      }
    ],
    // "practice" specifies dynamic problems
    // format string variable example included
    problems: [
        {
            id: 'dyn_lim_poly',
            name: 'Evaluate the limit',
            vars: {
                a: "1..5",
                b: "1..9",
                ans: "a*b" // Just an example logic if needed
            },
            // Limit x->b of a*x
            question: '\\lim_{x \\to {b}} {a}x',
            answer: '{ans}' 
        }
    ]
  },
  {
    id: 'derivatives_basic',
    title: 'Basic Derivatives',
    description: 'Power rule, exponentials, and logs',
    formulas: [
      {
        id: 'power_rule',
        name: 'Derivative of x^n',
        latex: 'nx^{n-1}'
      },
      {
        id: 'deriv_ex',
        name: 'Derivative of e^x',
        latex: 'e^x'
      },
      {
        id: 'deriv_lnx',
        name: 'Derivative of ln(x)',
        latex: '\\frac{1}{x}'
      },
      {
        id: 'deriv_sin',
        name: 'Derivative of sin(x)',
        latex: '\\cos(x)'
      },
      {
        id: 'deriv_cos',
        name: 'Derivative of cos(x)',
        latex: '-\\sin(x)'
      }
    ],
    problems: [
       {
           id: 'dyn_deriv_power',
           name: 'Power Rule Practice',
           vars: {
               c: "2..9",
               n: "2..5",
               new_c: "c * n",
               new_n: "n - 1"
           },
           question: '\\frac{d}{dx} ({c}x^{n})',
           answer: '{new_c}x^{new_n}'
       },
       {
           id: 'dyn_deriv_poly_sum',
           name: 'Sum Rule',
           vars: {
               a: "2..5",
               b: "1..9"
           },
           question: '\\frac{d}{dx} ({a}x + {b})',
           answer: '{a}'
       }
    ]
  },
  {
    id: 'integrals_basic',
    title: 'Basic Integrals',
    description: 'Common antiderivatives',
    formulas: [
      {
        id: 'int_x_n',
        name: 'Integral of x^n (n != -1)',
        latex: '\\frac{x^{n+1}}{n+1} + C'
      },
      {
        id: 'int_1_over_x',
        name: 'Integral of 1/x',
        latex: '\\ln|x| + C'
      }
    ],
    // Matches user request: "randomly generated integrals... format specifies a string with variables"
    problems: [
        {
            id: 'dyn_int_basic',
            name: 'Indefinite Integral',
            vars: {
                k: "1..9"
            },
            question: '\\int {k} dx',
            answer: '{k}x + C'
        }
    ]
  }
];
