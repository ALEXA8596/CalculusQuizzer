// Utility to evaluate expressions with variables
// e.g. "a + b" with context {a:1, b:2} -> 3

const evaluate = (expr, context) => {
    try {
        // Simple and limited evaluation for security, supporting basic math
        const keys = Object.keys(context);
        const values = Object.values(context);
        // Using Function constructor strictly for math usually safe in client-side generic tool context,
        // but let's try to limit scope.
        // For a hackathon/proto level, new Function is acceptable if input is controlled.
        // User inputs in formula editor are strings.
        
        const func = new Function(...keys, `return ${expr};`);
        return func(...values);
    } catch (e) {
        console.error("Eval error", e);
        return "?";
    }
};

export const generateProblem = (problemSchema) => {
    const { vars, question, answer } = problemSchema;
    const context = {};

    // 1. Generate random values
    if (vars) {
        Object.keys(vars).forEach(key => {
            const rule = vars[key]; // e.g. "1..10" or "a + b"
            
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
    }

    // 2. Replacer function
    const replaceVars = (template) => {
        return template.replace(/\{(\w+)\}/g, (_, key) => {
            if (context[key] !== undefined) return context[key];
            return `{${key}}`;
        });
    };

    return {
        prompt: replaceVars(question),
        expectedAnswer: replaceVars(answer),
        context
    };
};
