/**
 * World History Problem Set v1.0.0
 * Major historical events and periods
 */

export const PROBLEM_SET = {
  schemaVersion: '1.0.0',
  id: 'social_history',
  title: 'World History',
  description: 'Major events, figures, and periods in world history',
  subject: 'social',
  category: 'history',
  createdAt: '2026-03-01T00:00:00.000Z',
  updatedAt: '2026-03-01T00:00:00.000Z',
  author: 'Quizzer Team',
  topics: [
    {
      id: 'ancient_civilizations',
      title: 'Ancient Civilizations',
      description: 'Egypt, Mesopotamia, Greece, and Rome',
      questions: [
        {
          id: 'mc_pyramids',
          type: 'multiple-choice',
          prompt: 'The Great Pyramid of Giza was built during which Egyptian period?',
          options: [
            { id: 'a', text: 'Old Kingdom' },
            { id: 'b', text: 'Middle Kingdom' },
            { id: 'c', text: 'New Kingdom' },
            { id: 'd', text: 'Ptolemaic Period' }
          ],
          answer: {
            correctIndex: 0
          },
          difficulty: 'medium',
          explanation: 'The Great Pyramid was built around 2560 BCE during the Old Kingdom.'
        },
        {
          id: 'tf_democracy',
          type: 'true-false',
          prompt: 'Athens invented democracy in the 5th century BCE.',
          answer: {
            correct: true
          },
          difficulty: 'easy',
          explanation: 'Athenian democracy emerged around 508 BCE under Cleisthenes.'
        },
        {
          id: 'match_empires',
          type: 'matching',
          prompt: 'Match each ancient civilization with its notable achievement:',
          pairs: [
            { leftId: 'l1', leftText: 'Mesopotamia', rightId: 'r1', rightText: 'Cuneiform writing' },
            { leftId: 'l2', leftText: 'Egypt', rightId: 'r2', rightText: 'Pyramids and hieroglyphics' },
            { leftId: 'l3', leftText: 'Greece', rightId: 'r3', rightText: 'Democracy and philosophy' },
            { leftId: 'l4', leftText: 'Rome', rightId: 'r4', rightText: 'Republic and aqueducts' }
          ],
          answer: {
            pairs: { 'l1': 'r1', 'l2': 'r2', 'l3': 'r3', 'l4': 'r4' }
          },
          difficulty: 'medium'
        },
        {
          id: 'order_empires',
          type: 'ordering',
          prompt: 'Order these empires from earliest to latest (by peak/founding):',
          orderItems: [
            { id: 'a', text: 'Egyptian Old Kingdom', correctPosition: 1 },
            { id: 'b', text: 'Persian Empire', correctPosition: 2 },
            { id: 'c', text: 'Roman Empire', correctPosition: 3 },
            { id: 'd', text: 'Byzantine Empire', correctPosition: 4 }
          ],
          answer: {
            correctOrder: ['a', 'b', 'c', 'd']
          },
          difficulty: 'hard'
        },
        {
          id: 'fb_caesar',
          type: 'fill-blank',
          prompt: 'Julius Caesar was assassinated in the year _____ BCE.',
          answer: {
            value: '44',
            acceptedValues: ['44 BCE', '44BCE']
          },
          difficulty: 'medium'
        },
        {
          id: 'ma_roman_achievements',
          type: 'multiple-answers',
          prompt: 'Which of the following were Roman achievements? (Select all that apply)',
          options: [
            { id: 'a', text: 'Concrete construction', isCorrect: true },
            { id: 'b', text: 'Alphabet invention', isCorrect: false },
            { id: 'c', text: 'Aqueducts system', isCorrect: true },
            { id: 'd', text: 'Codified legal system', isCorrect: true },
            { id: 'e', text: 'Invention of paper', isCorrect: false }
          ],
          answer: {
            correctIndices: [0, 2, 3]
          },
          difficulty: 'medium'
        }
      ]
    },
    {
      id: 'medieval_period',
      title: 'Medieval Period',
      description: 'The Middle Ages in Europe and beyond',
      questions: [
        {
          id: 'mc_feudalism',
          type: 'multiple-choice',
          prompt: 'The feudal system was primarily based on:',
          options: [
            { id: 'a', text: 'Democratic elections' },
            { id: 'b', text: 'Land ownership and loyalty obligations' },
            { id: 'c', text: 'Merchant trade networks' },
            { id: 'd', text: 'Religious hierarchy' }
          ],
          answer: {
            correctIndex: 1
          },
          difficulty: 'easy',
          explanation: 'Feudalism was a system where land was exchanged for military service and loyalty.'
        },
        {
          id: 'tf_crusades',
          type: 'true-false',
          prompt: 'The Crusades were military campaigns to reclaim the Holy Land.',
          answer: {
            correct: true
          },
          difficulty: 'easy'
        },
        {
          id: 'categorize_medieval',
          type: 'categorization',
          prompt: 'Categorize each term into the correct social class:',
          categories: [
            { id: 'nobility', name: 'Nobility', correctItems: ['item1', 'item4'] },
            { id: 'clergy', name: 'Clergy', correctItems: ['item2', 'item5'] },
            { id: 'commoners', name: 'Commoners', correctItems: ['item3', 'item6'] }
          ],
          items: [
            { id: 'item1', text: 'Knights' },
            { id: 'item2', text: 'Bishops' },
            { id: 'item3', text: 'Serfs' },
            { id: 'item4', text: 'Lords' },
            { id: 'item5', text: 'Monks' },
            { id: 'item6', text: 'Peasants' }
          ],
          answer: {
            categories: {
              'nobility': ['item1', 'item4'],
              'clergy': ['item2', 'item5'],
              'commoners': ['item3', 'item6']
            }
          },
          difficulty: 'medium'
        },
        {
          id: 'fmb_plague',
          type: 'fill-multiple-blanks',
          prompt: 'The [blank1] killed approximately [blank2] of Europe\'s population in the 14th century.',
          blanks: [
            { id: 'blank1', label: 'Name', answer: 'Black Death' },
            { id: 'blank2', label: 'Fraction', answer: 'one-third' }
          ],
          answer: {
            blanks: { 'blank1': 'Black Death', 'blank2': 'one-third' }
          },
          difficulty: 'hard',
          hints: ['Also called the bubonic plague']
        }
      ]
    },
    {
      id: 'modern_era',
      title: 'Modern Era',
      description: 'Renaissance through the 20th century',
      questions: [
        {
          id: 'mc_renaissance',
          type: 'multiple-choice',
          prompt: 'The Renaissance began in which country?',
          options: [
            { id: 'a', text: 'France' },
            { id: 'b', text: 'England' },
            { id: 'c', text: 'Italy' },
            { id: 'd', text: 'Germany' }
          ],
          answer: {
            correctIndex: 2
          },
          difficulty: 'easy',
          explanation: 'The Renaissance began in Italian city-states like Florence in the 14th century.'
        },
        {
          id: 'order_events',
          type: 'ordering',
          prompt: 'Order these events chronologically:',
          orderItems: [
            { id: 'a', text: 'American Revolution', correctPosition: 1 },
            { id: 'b', text: 'French Revolution', correctPosition: 2 },
            { id: 'c', text: 'Industrial Revolution begins', correctPosition: 3 },
            { id: 'd', text: 'World War I', correctPosition: 4 }
          ],
          answer: {
            correctOrder: ['a', 'b', 'c', 'd']
          },
          difficulty: 'medium'
        },
        {
          id: 'match_leaders',
          type: 'matching',
          prompt: 'Match each historical figure with their achievement:',
          pairs: [
            { leftId: 'l1', leftText: 'Napoleon Bonaparte', rightId: 'r1', rightText: 'Napoleonic Code' },
            { leftId: 'l2', leftText: 'Abraham Lincoln', rightId: 'r2', rightText: 'Emancipation Proclamation' },
            { leftId: 'l3', leftText: 'Otto von Bismarck', rightId: 'r3', rightText: 'German unification' },
            { leftId: 'l4', leftText: 'Gandhi', rightId: 'r4', rightText: 'Indian independence movement' }
          ],
          answer: {
            pairs: { 'l1': 'r1', 'l2': 'r2', 'l3': 'r3', 'l4': 'r4' }
          },
          difficulty: 'medium'
        },
        {
          id: 'tf_wwi',
          type: 'true-false',
          prompt: 'World War I ended with the Treaty of Versailles in 1918.',
          answer: {
            correct: false
          },
          difficulty: 'medium',
          explanation: 'The armistice was in 1918, but the Treaty of Versailles was signed in 1919.'
        },
        {
          id: 'ma_ww2_allies',
          type: 'multiple-answers',
          prompt: 'Which countries were part of the Allied Powers in World War II? (Select all that apply)',
          options: [
            { id: 'a', text: 'United States', isCorrect: true },
            { id: 'b', text: 'Germany', isCorrect: false },
            { id: 'c', text: 'Soviet Union', isCorrect: true },
            { id: 'd', text: 'Japan', isCorrect: false },
            { id: 'e', text: 'United Kingdom', isCorrect: true },
            { id: 'f', text: 'Italy', isCorrect: false }
          ],
          answer: {
            correctIndices: [0, 2, 4]
          },
          difficulty: 'easy'
        }
      ]
    }
  ]
};

export default PROBLEM_SET;
