// Utility to evaluate expressions with variables
// e.g. "a + b" with context {a:1, b:2} -> 3

/**
 * Security: List of blocked patterns to prevent code injection/abuse
 * These patterns could be used to access globals, execute arbitrary code, etc.
 */
const BLOCKED_PATTERNS = [
    // Global objects and constructors
    /\bwindow\b/i,
    /\bdocument\b/i,
    /\bglobal\b/i,
    /\bglobalThis\b/i,
    /\bself\b/i,
    /\bthis\b/i,
    /\bconstructor\b/i,
    /\bprototype\b/i,
    /\b__proto__\b/i,
    
    // Function execution
    /\beval\b/i,
    /\bFunction\b/i,
    /\bsetTimeout\b/i,
    /\bsetInterval\b/i,
    /\bsetImmediate\b/i,
    /\brequire\b/i,
    /\bimport\b/i,
    /\bexport\b/i,
    
    // DOM and browser APIs
    /\bfetch\b/i,
    /\bXMLHttpRequest\b/i,
    /\blocalStorage\b/i,
    /\bsessionStorage\b/i,
    /\bcookie\b/i,
    /\blocation\b/i,
    /\bnavigator\b/i,
    /\balert\b/i,
    /\bconfirm\b/i,
    /\bprompt\b/i,
    
    // Object manipulation  
    /\bObject\s*\.\s*(?:keys|values|entries|assign|create|defineProperty|getOwnPropertyDescriptor|getPrototypeOf|setPrototypeOf)/i,
    /\bReflect\b/i,
    /\bProxy\b/i,
    
    // Process/system (Node.js)
    /\bprocess\b/i,
    /\bchild_process\b/i,
    /\bfs\b/i,
    /\bpath\b/i,
    /\bBuffer\b/i,
    
    // Dangerous string operations
    /\bString\s*\.\s*fromCharCode/i,
    /\bcharCodeAt\b/i,
    /\bbtoa\b/i,
    /\batob\b/i,
    
    // Template literals with expressions (potential injection)
    /\$\{/,
    
    // Comments (could hide malicious code)
    /\/\//,
    /\/\*/,
    
    // Assignment operators (prevent state modification)
    /[^!=<>]=[^=]/,
    /\+=/,
    /-=/,
    /\*=/,
    /\/=/,
    /\+\+/,
    /--/,
    
    // Semicolons (prevent multiple statements)
    /;/,
    
    // Array/Object access with strings (potential prototype pollution)
    /\[["'`]/,
];

/**
 * Allowed operations for safe math expressions
 */
const ALLOWED_MATH_FUNCS = [
    'Math.abs', 'Math.ceil', 'Math.floor', 'Math.round', 'Math.trunc',
    'Math.max', 'Math.min', 'Math.pow', 'Math.sqrt', 'Math.cbrt',
    'Math.sin', 'Math.cos', 'Math.tan', 'Math.asin', 'Math.acos', 'Math.atan', 'Math.atan2',
    'Math.log', 'Math.log2', 'Math.log10', 'Math.exp',
    'Math.PI', 'Math.E',
    'Number.isFinite', 'Number.isNaN', 'Number.isInteger',
    'isFinite', 'isNaN',
];

/**
 * Validate an expression for safety before evaluation
 * @param {string} expr - Expression to validate
 * @returns {{ safe: boolean, reason?: string }} - Validation result
 */
export const validateExpression = (expr) => {
    if (typeof expr !== 'string') {
        return { safe: false, reason: 'Expression must be a string' };
    }
    
    // Check max length to prevent DoS
    if (expr.length > 500) {
        return { safe: false, reason: 'Expression too long (max 500 chars)' };
    }
    
    // Check for blocked patterns
    for (const pattern of BLOCKED_PATTERNS) {
        if (pattern.test(expr)) {
            return { safe: false, reason: `Blocked pattern detected: ${pattern}` };
        }
    }
    
    // Only allow: numbers, operators, parentheses, variable names, Math functions, whitespace, comparison operators
    // This regex allows: digits, decimal points, +, -, *, /, %, **, parentheses, 
    // word characters (for var names), spaces, comparison operators, logical operators, commas
    const safePattern = /^[\d\s\w.+\-*/%(),<>=!&|?:^~]+$/;
    if (!safePattern.test(expr)) {
        return { safe: false, reason: 'Expression contains invalid characters' };
    }
    
    return { safe: true };
};

const evaluate = (expr, context) => {
    try {
        // Validate expression before evaluation
        const validation = validateExpression(expr);
        if (!validation.safe) {
            console.error("Expression validation failed:", validation.reason);
            return "?";
        }
        
        // Simple and limited evaluation for security, supporting basic math
        const keys = Object.keys(context);
        const values = Object.values(context);
        
        // Create function with Math available in scope
        const func = new Function('Math', ...keys, `"use strict"; return ${expr};`);
        return func(Math, ...values);
    } catch (e) {
        console.error("Eval error", e);
        return "?";
    }
};

/**
 * Evaluate a sanity check expression against generated variable context
 * @param {string} sanityCheck - JavaScript expression that should evaluate to true
 * @param {Object} context - Variable context with generated values
 * @returns {boolean} - Whether the sanity check passes
 */
export const evaluateSanityCheck = (sanityCheck, context) => {
    if (!sanityCheck || typeof sanityCheck !== 'string') {
        return true; // No sanity check means always pass
    }
    
    // Validate expression before evaluation
    const validation = validateExpression(sanityCheck);
    if (!validation.safe) {
        console.error("Sanity check validation failed:", validation.reason);
        return false; // Fail on invalid expression
    }
    
    try {
        const keys = Object.keys(context);
        const values = Object.values(context);
        const func = new Function('Math', ...keys, `"use strict"; return Boolean(${sanityCheck});`);
        return func(Math, ...values);
    } catch (e) {
        console.error("Sanity check evaluation error:", e);
        return false; // Fail on error to trigger regeneration
    }
};

/**
 * Generate variable context from variable definitions
 * @param {Object} vars - Variable definitions
 * @returns {Object} - Generated context with values
 */
export const generateContext = (vars) => {
    const context = {};
    
    if (!vars) return context;
    
    Object.keys(vars).forEach(key => {
        const rule = vars[key];
        
        if (typeof rule === 'string') {
            if (rule.includes('..')) {
                // Range: "min..max"
                const [min, max] = rule.split('..').map(Number);
                context[key] = Math.floor(Math.random() * (max - min + 1)) + min;
            } else if (rule.startsWith('choices:')) {
                // Choices: "choices:[2,4,6]"
                try {
                    const arr = JSON.parse(rule.substring(8));
                    context[key] = arr[Math.floor(Math.random() * arr.length)];
                } catch(e) { context[key] = 0; }
            } else {
                // Assume it's an expression dependent on previous vars
                context[key] = evaluate(rule, context);
            }
        } else if (typeof rule === 'number') {
            context[key] = rule;
        }
    });
    
    return context;
};

/**
 * Generate problem with sanity check support
 * Will retry up to maxAttempts times if sanity check fails
 */
export const generateProblem = (problemSchema, maxAttempts = 100) => {
    const { vars, question, answer, sanityCheck } = problemSchema;
    
    let context = {};
    let attempts = 0;

    // Generate values, retrying if sanity check fails
    do {
        context = generateContext(vars);
        attempts++;
        
        // If no sanity check or it passes, we're done
        if (!sanityCheck || evaluateSanityCheck(sanityCheck, context)) {
            break;
        }
        
        // Log warning if approaching max attempts
        if (attempts === maxAttempts - 1) {
            console.warn(`Sanity check "${sanityCheck}" difficult to satisfy, approaching max attempts`);
        }
    } while (attempts < maxAttempts);

    if (attempts >= maxAttempts) {
        console.error(`Failed to generate values satisfying sanity check "${sanityCheck}" after ${maxAttempts} attempts`);
    }

    // Replacer function
    const replaceVars = (template) => {
        if (typeof template !== 'string') return template;
        return template.replace(/\{(\w+)\}/g, (_, key) => {
            if (context[key] !== undefined) return context[key];
            return `{${key}}`;
        });
    };

    return {
        prompt: replaceVars(question),
        expectedAnswer: replaceVars(answer),
        context,
        sanityCheckPassed: !sanityCheck || evaluateSanityCheck(sanityCheck, context),
        attempts
    };
};
