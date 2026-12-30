import { describe, expect, it, vi } from 'vitest';
import rules from '../../scripts/oxlint-rules.mjs';

describe('Oxlint legacy syntax rule', () => {
  it('reports legacy octal literals', () => {
    const report = vi.fn();
    const visitor = rules.rules['no-legacy-octal'].create({ report });
    const node = { type: 'Literal', value: 8, raw: '010' };
    visitor.Literal(node);
    expect(report).toHaveBeenCalledWith({ node, message: 'Octal literals should not be used.' });
  });

  it('allows modern numeric literals and non-numeric values', () => {
    const report = vi.fn();
    const visitor = rules.rules['no-legacy-octal'].create({ report });
    for (const node of [
      { value: 0, raw: '0' },
      { value: 8, raw: '0o10' },
      { value: 16, raw: '0x10' },
      { value: 0.1, raw: '0.1' },
      { value: '010', raw: "'010'" },
    ]) visitor.Literal(node);
    expect(report).not.toHaveBeenCalled();
  });
});

describe('Oxlint returned callback rule', () => {
  it('reports Hooks in returned callbacks', () => {
    const report = vi.fn();
    const visitor = rules.rules['no-returned-hooks'].create({ report });
    const callee = { type: 'Identifier', name: 'useState' };
    visitor.CallExpression({
      callee,
      parent: { type: 'ArrowFunctionExpression', parent: { type: 'ReturnStatement' } },
    });
    expect(report).toHaveBeenCalledWith({
      node: callee,
      message: 'Call Hooks in a component or custom Hook, outside callbacks.',
    });
  });

  it('leaves ordinary component calls and the React use API alone', () => {
    const report = vi.fn();
    const visitor = rules.rules['no-returned-hooks'].create({ report });
    visitor.CallExpression({
      callee: { type: 'Identifier', name: 'useState' },
      parent: { type: 'FunctionDeclaration', id: { name: 'Component' } },
    });
    visitor.CallExpression({
      callee: { type: 'Identifier', name: 'use' },
      parent: { type: 'ArrowFunctionExpression', parent: { type: 'ReturnStatement' } },
    });
    expect(report).not.toHaveBeenCalled();
  });

  it('checks callbacks returned through conditional expressions', () => {
    const report = vi.fn();
    const visitor = rules.rules['no-returned-hooks'].create({ report });
    const callback = { type: 'ArrowFunctionExpression' };
    callback.parent = { type: 'ConditionalExpression', consequent: callback, parent: { type: 'ReturnStatement' } };
    visitor.CallExpression({ callee: { type: 'Identifier', name: 'useState' }, parent: callback });
    expect(report).toHaveBeenCalledOnce();
  });
});
