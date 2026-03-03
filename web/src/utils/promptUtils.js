/**
 * Prompt Renderer Utility
 * Determines whether to render prompt as plain text or LaTeX
 */

// Check if text contains LaTeX commands (formulas that need math rendering)
export const containsLatex = (text) => {
  if (!text) return false;
  // Check for common LaTeX patterns: commands, braces, superscript, subscript, dollar signs
  return /\\[a-zA-Z]|\\{|\\}|\^|_|\$|\\frac|\\sqrt/.test(text);
};
