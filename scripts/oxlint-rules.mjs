const isHookName = name => /^use[A-Z0-9]/.test(name);
const isFunction = node => node && [
  'ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration',
].includes(node.type);

function isReturnedExpression(node) {
  let expression = node;
  let parent = expression.parent;
  while (parent) {
    if (parent.type === 'ReturnStatement') return true;
    if (parent.type === 'ArrowFunctionExpression' && parent.body === expression) return true;
    const wraps = (parent.expression === expression && [
      'TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'TSTypeAssertion',
    ].includes(parent.type))
      || (parent.type === 'ConditionalExpression' && (parent.consequent === expression || parent.alternate === expression))
      || (parent.type === 'LogicalExpression' && (parent.left === expression || parent.right === expression))
      || (parent.type === 'ArrayExpression' && parent.elements.includes(expression))
      || (parent.type === 'SequenceExpression' && parent.expressions.at(-1) === expression);
    if (!wraps) return false;
    expression = parent;
    parent = expression.parent;
  }
  return false;
}

// Cover cases that the native rules do not report.
export default {
  rules: {
    'no-legacy-octal': {
      meta: { type: 'problem' },
      create(context) {
        return {
          Literal(node) {
            if (typeof node.value === 'number' && /^0\d/u.test(node.raw)) {
              context.report({ node, message: 'Octal literals should not be used.' });
            }
          },
        };
      },
    },
    'no-returned-hooks': {
      meta: { type: 'problem' },
      create(context) {
        return {
          CallExpression(node) {
            const callee = node.callee;
            const name = callee.type === 'Identifier' ? callee.name
              : callee.type === 'MemberExpression' && !callee.computed
                && callee.object.type === 'Identifier' && /^[A-Z]/.test(callee.object.name)
                && callee.property.type === 'Identifier' ? callee.property.name : '';
            if (!isHookName(name)) return;

            let parent = node.parent;
            while (parent && !isFunction(parent)) parent = parent.parent;
            if (!parent) return;
            // Named functions are already checked by the native Hooks rule.
            if (parent.id) return;
            if (isReturnedExpression(parent)) {
              context.report({ node: callee, message: 'Call Hooks in a component or custom Hook, outside callbacks.' });
            }
          },
        };
      },
    },
  },
};
