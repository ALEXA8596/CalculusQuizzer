/**
 * Physics Problem Set v1.0.0
 * Classical mechanics and kinematics
 */

export const PROBLEM_SET = {
  schemaVersion: '1.0.0',
  id: 'science_physics',
  title: 'Physics - Mechanics',
  description: 'Classical mechanics including kinematics, forces, and energy',
  subject: 'science',
  category: 'physics',
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
  author: 'Quizzer Team',
  topics: [
    {
      id: 'kinematics',
      title: 'Kinematics',
      description: 'Motion in one and two dimensions',
      questions: [
        {
          id: 'velocity_formula',
          type: 'fill-blank',
          prompt: 'Average velocity formula: v = ?',
          answer: {
            value: '\\frac{\\Delta x}{\\Delta t}',
            acceptedValues: ['Δx/Δt', 'delta x / delta t']
          },
          difficulty: 'easy',
          explanation: 'Velocity is the rate of change of position with respect to time.'
        },
        {
          id: 'kinematic_eq_1',
          type: 'fill-blank',
          prompt: 'Kinematic equation: v = v₀ + ?',
          answer: {
            value: 'at',
            acceptedValues: ['a*t', 'a·t']
          },
          difficulty: 'easy',
          explanation: 'Final velocity equals initial velocity plus acceleration times time.'
        },
        {
          id: 'kinematic_eq_2',
          type: 'fill-blank',
          prompt: 'Kinematic equation: x = x₀ + v₀t + ?',
          answer: {
            value: '\\frac{1}{2}at^2',
            acceptedValues: ['0.5at²', '(1/2)at^2']
          },
          difficulty: 'medium'
        },
        // Dynamic problem
        {
          id: 'dyn_velocity',
          type: 'fill-blank',
          prompt: 'A car accelerates from rest at {a} m/s². What is its velocity after {t} seconds? (Answer in m/s)',
          vars: {
            a: '2..5',
            t: '3..8',
            v: 'a * t'
          },
          answer: {
            value: '{v}'
          },
          difficulty: 'easy',
          explanation: 'Using v = v₀ + at, where v₀ = 0'
        },
        {
          id: 'dyn_displacement',
          type: 'fill-blank',
          prompt: 'A ball is dropped from rest. How far does it fall in {t} seconds? Use g = 10 m/s². (Answer in meters)',
          vars: {
            t: '2..5',
            d: '5 * t * t'
          },
          answer: {
            value: '{d}'
          },
          difficulty: 'medium',
          explanation: 'Using x = ½gt², where g = 10 m/s²'
        },
        // Multiple choice
        {
          id: 'mc_projectile',
          type: 'multiple-choice',
          prompt: 'In projectile motion (ignoring air resistance), the horizontal velocity:',
          options: [
            { id: 'a', text: 'Increases constantly' },
            { id: 'b', text: 'Decreases constantly' },
            { id: 'c', text: 'Remains constant' },
            { id: 'd', text: 'Varies sinusoidally' }
          ],
          answer: {
            correctIndex: 2
          },
          difficulty: 'medium',
          explanation: 'There is no horizontal force, so horizontal velocity is constant.'
        },
        // True/False
        {
          id: 'tf_acceleration',
          type: 'true-false',
          prompt: 'An object moving in a circle at constant speed has zero acceleration.',
          answer: {
            correct: false
          },
          difficulty: 'medium',
          explanation: 'Circular motion requires centripetal acceleration even at constant speed.'
        },
        // Ordering
        {
          id: 'order_free_fall',
          type: 'ordering',
          prompt: 'Order these events in a ball thrown straight up (from first to last):',
          orderItems: [
            { id: 'a', text: 'Ball leaves hand', correctPosition: 1 },
            { id: 'b', text: 'Velocity decreases to zero', correctPosition: 2 },
            { id: 'c', text: 'Ball reaches maximum height', correctPosition: 3 },
            { id: 'd', text: 'Ball returns to initial height', correctPosition: 4 }
          ],
          answer: {
            correctOrder: ['a', 'b', 'c', 'd']
          },
          difficulty: 'easy'
        }
      ]
    },
    {
      id: 'forces',
      title: 'Forces and Newton\'s Laws',
      description: 'Newton\'s three laws of motion',
      questions: [
        {
          id: 'newtons_second',
          type: 'fill-blank',
          prompt: 'Newton\'s Second Law: F = ?',
          answer: {
            value: 'ma',
            acceptedValues: ['m*a', 'm·a', 'm×a']
          },
          difficulty: 'easy',
          explanation: 'Force equals mass times acceleration.'
        },
        {
          id: 'dyn_force',
          type: 'fill-blank',
          prompt: 'What force is needed to accelerate a {m} kg object at {a} m/s²? (Answer in Newtons)',
          vars: {
            m: '2..10',
            a: '2..8',
            f: 'm * a'
          },
          answer: {
            value: '{f}'
          },
          difficulty: 'easy'
        },
        {
          id: 'match_laws',
          type: 'matching',
          prompt: 'Match Newton\'s Laws with their descriptions:',
          pairs: [
            { leftId: 'l1', leftText: 'First Law', rightId: 'r1', rightText: 'An object at rest stays at rest unless acted upon' },
            { leftId: 'l2', leftText: 'Second Law', rightId: 'r2', rightText: 'F = ma' },
            { leftId: 'l3', leftText: 'Third Law', rightId: 'r3', rightText: 'Every action has an equal and opposite reaction' }
          ],
          answer: {
            pairs: { 'l1': 'r1', 'l2': 'r2', 'l3': 'r3' }
          },
          difficulty: 'easy'
        },
        // Multiple blanks
        {
          id: 'fmb_weight',
          type: 'fill-multiple-blanks',
          prompt: 'The weight of an object is W = [blank1], measured in [blank2].',
          blanks: [
            { id: 'blank1', label: 'Formula', answer: 'mg' },
            { id: 'blank2', label: 'Unit', answer: 'Newtons' }
          ],
          answer: {
            blanks: { 'blank1': 'mg', 'blank2': 'Newtons' }
          },
          difficulty: 'easy'
        }
      ]
    },
    {
      id: 'energy',
      title: 'Work and Energy',
      description: 'Energy conservation and work-energy theorem',
      questions: [
        {
          id: 'kinetic_energy',
          type: 'fill-blank',
          prompt: 'Kinetic energy formula: KE = ?',
          answer: {
            value: '\\frac{1}{2}mv^2',
            acceptedValues: ['0.5mv²', '(1/2)mv^2', 'mv²/2']
          },
          difficulty: 'easy'
        },
        {
          id: 'potential_energy',
          type: 'fill-blank',
          prompt: 'Gravitational potential energy: PE = ?',
          answer: {
            value: 'mgh',
            acceptedValues: ['m*g*h', 'm·g·h']
          },
          difficulty: 'easy'
        },
        {
          id: 'dyn_kinetic',
          type: 'fill-blank',
          prompt: 'A {m} kg object moves at {v} m/s. What is its kinetic energy? (Answer in Joules)',
          vars: {
            m: '2..5',
            v: '4..10',
            ke: '0.5 * m * v * v'
          },
          answer: {
            value: '{ke}'
          },
          difficulty: 'medium'
        },
        {
          id: 'categorize_energy',
          type: 'categorization',
          prompt: 'Classify each example by the type of energy primarily involved:',
          categories: [
            { id: 'kinetic', name: 'Kinetic Energy', correctItems: ['item1', 'item4'] },
            { id: 'potential', name: 'Potential Energy', correctItems: ['item2', 'item5'] },
            { id: 'both', name: 'Both KE and PE', correctItems: ['item3', 'item6'] }
          ],
          items: [
            { id: 'item1', text: 'A moving car on flat ground' },
            { id: 'item2', text: 'A book on a high shelf' },
            { id: 'item3', text: 'A roller coaster going down a hill' },
            { id: 'item4', text: 'A spinning top on a table' },
            { id: 'item5', text: 'A stretched spring at rest' },
            { id: 'item6', text: 'A pendulum at mid-swing' }
          ],
          answer: {
            categories: {
              'kinetic': ['item1', 'item4'],
              'potential': ['item2', 'item5'],
              'both': ['item3', 'item6']
            }
          },
          difficulty: 'medium'
        }
      ]
    }
  ]
};

export default PROBLEM_SET;
