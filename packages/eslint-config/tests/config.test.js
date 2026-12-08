import { ESLint } from 'eslint';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const eslint = new ESLint({
  cwd: packageRoot,
  ignore: false,
  overrideConfigFile: path.join(packageRoot, 'eslint.config.js'),
});

const UNUSED_PRIVATE_MEMBER = [
  'export class Probe {',
  '  #unusedPrivateMember = 1;',
  '',
  '  run(): number {',
  '    return 2;',
  '  }',
  '}',
  '',
  'console.log(new Probe().run());',
  '',
].join('\n');

const AMBIENT_TYPE = ['export function makeTimer(): NodeJS.Timeout {', '  return setTimeout(() => undefined, 0);', '}', ''].join('\n');

const AMBIENT_PRIVATE_MEMBER = ['export declare class Probe {', '  #private;', '}', ''].join('\n');

const UNDEFINED_GLOBAL = 'console.log(missingValue);\n';

const OVERLOAD = [
  'export function parse(value: string): string;',
  'export function parse(value: number): number;',
  'export function parse(value: string | number): string | number {',
  '  return value;',
  '}',
  '',
].join('\n');

const DEAD_EXPORT = 'export const NEVER_IMPORTED = 3;\n';

const JEST_GLOBALS = ["describe('fixture', () => {", "  it('passes', () => {", '    expect(true).toBe(true);', '  });', '});', ''].join('\n');

const TYPED_EXPORT = 'export const value: number = 1;\n';

/**
 * @param {string} code
 * @param {string} filePath
 * @returns {Promise<(string | null)[]>}
 */
// eslint-disable-next-line @typescript-eslint/typedef -- JSDoc @param already provides the type
async function lintRuleIds(code, filePath) {
  const [result] = await eslint.lintText(code, { filePath });
  expect(result.fatalErrorCount).toBe(0);
  return result.messages.map((message) => message.ruleId);
}

describe('core recommended rules', () => {
  it('reports an unused private class member', async () => {
    const ruleIds = await lintRuleIds(UNUSED_PRIVATE_MEMBER, 'fixture.ts');

    expect(ruleIds).toContain('no-unused-private-class-members');
  });

  it('accepts an ambient private marker in a declaration file', async () => {
    for (const filePath of ['fixture.d.ts', 'fixture.d.mts', 'fixture.d.cts']) {
      const ruleIds = await lintRuleIds(AMBIENT_PRIVATE_MEMBER, filePath);

      expect(ruleIds).not.toContain('no-unused-private-class-members');
    }
  });

  it('accepts an ambient NodeJS type without a no-undef report', async () => {
    const ruleIds = await lintRuleIds(AMBIENT_TYPE, 'fixture.ts');

    expect(ruleIds).not.toContain('no-undef');
  });

  it('accepts an overload signature without a no-redeclare report', async () => {
    const ruleIds = await lintRuleIds(OVERLOAD, 'fixture.ts');

    expect(ruleIds).not.toContain('no-redeclare');
  });

  it('reports an undefined global in a JavaScript file', async () => {
    const ruleIds = await lintRuleIds(UNDEFINED_GLOBAL, 'fixture.js');

    expect(ruleIds).toContain('no-undef');
  });

  it('does not report an export that no module imports, because knip owns that check', async () => {
    const ruleIds = await lintRuleIds(DEAD_EXPORT, 'fixture.ts');

    expect(ruleIds).toEqual([]);
  });
});

describe('file selectors', () => {
  it('parses a typed export in a .mts or .cts file', async () => {
    for (const filePath of ['fixture.mts', 'fixture.cts']) {
      const ruleIds = await lintRuleIds(TYPED_EXPORT, filePath);

      expect(ruleIds).toEqual([]);
    }
  });
});

describe('Jest globals', () => {
  it('declares describe, it and expect for a JavaScript test file', async () => {
    const ruleIds = await lintRuleIds(JEST_GLOBALS, 'tests/fixture.test.js');

    expect(ruleIds).not.toContain('no-undef');
  });
});
