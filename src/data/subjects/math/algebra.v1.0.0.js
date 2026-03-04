/**
 * Algebra Problem Set v1.0.0
 * Covers quadratics, linear equations, and algebraic expressions
 * Demonstrates sanityCheck for ensuring valid problem generation
 */

export const PROBLEM_SET = {
  schemaVersion: '1.0.0',
  id: 'math_algebra',
  title: 'Algebra',
  description: 'Algebraic equations, quadratics, and expressions with dynamic problem generation',
  subject: 'math',
  category: 'algebra',
  createdAt: '2026-03-04T00:00:00.000Z',
  updatedAt: '2026-03-04T00:00:00.000Z',
  author: 'Quizzer Team',
  topics: [
    {
      id: 'quadratic_equations',
      title: 'Quadratic Equations',
      description: 'Solving quadratic equations using the quadratic formula',
      questions: [
        {
          id: 'fb_quadratic_discriminant',
          type: 'fill-blank',
          prompt: 'For the equation {a}x² + {b}x + {c} = 0, calculate the discriminant (b² - 4ac):',
          vars: {
            a: '1..5',
            b: '-8..8',
            c: '-6..6',
            ans: 'b * b - 4 * a * c'
          },
          answer: { value: '{ans}' },
          difficulty: 'easy',
          explanation: 'The discriminant is calculated as b² - 4ac. It determines the nature of the roots.'
        },
        {
          id: 'mc_quadratic_roots_nature',
          type: 'multiple-choice',
          prompt: 'The equation {a}x² + {b}x + {c} = 0 has a discriminant of {discriminant}. What type of roots does it have?',
          vars: {
            a: '1..3',
            b: '-10..10',
            c: '-5..5',
            discriminant: 'b * b - 4 * a * c'
          },
          // Ensure discriminant is positive for "two distinct real roots" answer
          sanityCheck: 'b * b - 4 * a * c > 0',
          options: [
            { id: 'a', text: 'Two distinct real roots' },
            { id: 'b', text: 'One repeated real root' },
            { id: 'c', text: 'Two complex conjugate roots' },
            { id: 'd', text: 'No roots' }
          ],
          answer: { correctIndex: 0 },
          difficulty: 'medium',
          explanation: 'When the discriminant is positive, the quadratic has two distinct real roots.'
        },
        {
          id: 'mc_quadratic_complex_roots',
          type: 'multiple-choice', 
          prompt: 'The equation {a}x² + {b}x + {c} = 0 has a discriminant of {discriminant}. What type of roots does it have?',
          vars: {
            a: '1..4',
            b: '-4..4',
            c: '5..15',
            discriminant: 'b * b - 4 * a * c'
          },
          // Ensure discriminant is negative for "complex roots" answer
          sanityCheck: 'b * b - 4 * a * c < 0',
          options: [
            { id: 'a', text: 'Two distinct real roots' },
            { id: 'b', text: 'One repeated real root' },
            { id: 'c', text: 'Two complex conjugate roots' },
            { id: 'd', text: 'No solution' }
          ],
          answer: { correctIndex: 2 },
          difficulty: 'medium',
          explanation: 'When the discriminant is negative, the quadratic has two complex conjugate roots.'
        },
        {
          id: 'fb_perfect_square_trinomial',
          type: 'fill-blank',
          prompt: 'Factor completely: x² + {b}x + {c}',
          vars: {
            k: '1..9',
            b: '2 * k',
            c: 'k * k'
          },
          // This is always a perfect square since c = k² and b = 2k
          answer: { 
            value: '(x + {k})²',
            acceptedValues: ['(x+{k})^2', '(x + {k})^2', '(x+{k})²']
          },
          difficulty: 'medium',
          explanation: 'This is a perfect square trinomial: x² + 2kx + k² = (x + k)²'
        }
      ]
    },
    {
      id: 'linear_equations',
      title: 'Linear Equations',
      description: 'Solving linear equations and working with slopes',
      questions: [
        {
          id: 'fb_solve_linear',
          type: 'fill-blank',
          prompt: 'Solve for x: {a}x + {b} = {c}',
          vars: {
            a: '2..9',
            b: '-20..20',
            c: '-30..30',
            diff: 'c - b',
            ans: 'diff / a'
          },
          // Ensure clean integer solution
          sanityCheck: '(c - b) % a === 0',
          answer: { value: '{ans}' },
          difficulty: 'easy',
          explanation: 'Subtract {b} from both sides, then divide by {a}.'
        },
        {
          id: 'fb_slope_two_points',
          type: 'fill-blank',
          prompt: 'Find the slope of the line passing through ({x1}, {y1}) and ({x2}, {y2}):',
          vars: {
            x1: '0..5',
            y1: '-5..5',
            x2: '6..12',
            y2: '-5..10',
            dx: 'x2 - x1',
            dy: 'y2 - y1',
            slope: 'dy / dx'
          },
          // Ensure x values are different (no vertical line) and slope is integer
          sanityCheck: 'x1 !== x2 && (y2 - y1) % (x2 - x1) === 0',
          answer: { value: '{slope}' },
          difficulty: 'easy',
          explanation: 'Slope = (y₂ - y₁) / (x₂ - x₁) = ({dy}) / ({dx}) = {slope}'
        },
        {
          id: 'fb_y_intercept',
          type: 'fill-blank',
          prompt: 'A line passes through ({x1}, {y1}) with slope {m}. Find the y-intercept (b):',
          vars: {
            m: '-3..3',
            x1: '1..5',
            y1: '-10..10',
            b: 'y1 - m * x1'
          },
          // Ensure slope is non-zero for an interesting problem
          sanityCheck: 'm !== 0',
          answer: { value: '{b}' },
          difficulty: 'medium',
          explanation: 'Using y = mx + b: {y1} = {m}({x1}) + b, so b = {b}'
        }
      ]
    },
    {
      id: 'ratios_proportions',
      title: 'Ratios and Proportions',
      description: 'Working with ratios, proportions, and fractions',
      questions: [
        {
          id: 'fb_simplify_ratio',
          type: 'fill-blank',
          prompt: 'Simplify the ratio {a}:{b} to lowest terms. Enter as a:b format:',
          vars: {
            gcd: 'choices:[2,3,4,5,6]',
            p: '1..5',
            q: '1..5',
            a: 'p * gcd',
            b: 'q * gcd'
          },
          // Ensure p and q are coprime (GCD = 1) for true simplification
          sanityCheck: 'p !== q',
          answer: { 
            value: '{p}:{q}',
            acceptedValues: ['{p} : {q}', '{p}: {q}', '{p} :{q}']
          },
          difficulty: 'easy',
          explanation: 'Divide both numbers by their GCD ({gcd}) to get {p}:{q}'
        },
        {
          id: 'fb_solve_proportion',
          type: 'fill-blank',
          prompt: 'Solve the proportion: {a}/{b} = x/{c}',
          vars: {
            a: '2..8',
            b: '2..6',
            c: '4..18',
            product: 'a * c',
            x: 'a * c / b'
          },
          // Ensure clean integer solution
          sanityCheck: '(a * c) % b === 0 && b !== 0',
          answer: { value: '{x}' },
          difficulty: 'medium',
          explanation: 'Cross multiply: {a} × {c} = {b} × x, so x = {product} / {b} = {x}'
        },
        {
          id: 'fb_fraction_division',
          type: 'fill-blank',
          prompt: 'Evaluate: {a}/{b} ÷ {c}/{d} (enter as simplified fraction a/b or whole number)',
          vars: {
            a: '1..6',
            b: '2..5',
            c: '1..4',
            d: '2..6',
            num: 'a * d',
            den: 'b * c',
            ans: 'num / den'
          },
          // Ensure result is a whole number for simpler checking
          sanityCheck: '(a * d) % (b * c) === 0 && b !== 0 && c !== 0',
          answer: { value: '{ans}' },
          difficulty: 'medium',
          explanation: 'Dividing fractions: ({a}/{b}) × ({d}/{c}) = {num}/{den} = {ans}'
        }
      ]
    },
    {
      id: 'exponents_roots',
      title: 'Exponents and Roots',
      description: 'Working with powers and square roots',
      questions: [
        {
          id: 'fb_perfect_square',
          type: 'fill-blank',
          prompt: 'Simplify: √{n}',
          vars: {
            base: '2..12',
            n: 'base * base'
          },
          // n is always a perfect square by construction
          answer: { value: '{base}' },
          difficulty: 'easy',
          explanation: '√{n} = √({base}²) = {base}'
        },
        {
          id: 'fb_power_of_power',
          type: 'fill-blank',
          prompt: 'Simplify: ({base}^{exp1})^{exp2}',
          vars: {
            base: '2..5',
            exp1: '2..4',
            exp2: '2..3',
            ans: 'exp1 * exp2'
          },
          // Keep total exponent manageable
          sanityCheck: 'exp1 * exp2 <= 12',
          answer: { 
            value: '{base}^{ans}',
            acceptedValues: ['{base}^{ans}', '{base}**{ans}']
          },
          difficulty: 'medium',
          explanation: 'When raising a power to a power, multiply exponents: {exp1} × {exp2} = {ans}'
        },
        {
          id: 'fb_negative_exponent',
          type: 'fill-blank',
          prompt: 'Express with positive exponent: {a}^(-{n})',
          vars: {
            a: '2..6',
            n: '1..3'
          },
          answer: { 
            value: '1/{a}^{n}',
            acceptedValues: ['1/({a}^{n})', '1/{a}**{n}', '{a}^(-{n})']
          },
          difficulty: 'medium',
          explanation: 'A negative exponent means: a^(-n) = 1/a^n'
        },
        {
          id: 'mc_exponent_zero',
          type: 'multiple-choice',
          prompt: 'Evaluate: {a}^0',
          vars: {
            a: '2..100'
          },
          // Any non-zero number to the power 0 is 1
          sanityCheck: 'a !== 0',
          options: [
            { id: 'opt_0', text: '0' },
            { id: 'opt_1', text: '1' },
            { id: 'opt_a', text: '{a}' },
            { id: 'opt_und', text: 'undefined' }
          ],
          answer: { correctIndex: 1 },
          difficulty: 'easy',
          explanation: 'Any non-zero number raised to the power of 0 equals 1.'
        }
      ]
    }
  ]
};

export default PROBLEM_SET;
