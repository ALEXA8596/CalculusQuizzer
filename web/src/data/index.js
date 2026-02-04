// Import all JS files from the 'sets' directory
const requireModule = require.context('./sets', false, /\.js$/);

const allTopics = [];

requireModule.keys().forEach(fileName => {
  // Import the module
  const module = requireModule(fileName);
  
  // Look for the TOPICS export or default export
  const topics = module.TOPICS || module.default;
  
  if (Array.isArray(topics)) {
    allTopics.push(...topics);
  } else if (topics && typeof topics === 'object') {
    // If it exports a single topic object instead of an array
    allTopics.push(topics);
  }
});

export const ALL_TOPICS = allTopics;
