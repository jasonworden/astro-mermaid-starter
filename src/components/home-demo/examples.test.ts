// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LINT_EXAMPLE, SHOWCASES } from './examples';

/** Runs the project's markdownlint, Mermaid rules included, over one file. */
function lint(file: string): string {
  try {
    return execFileSync('pnpm', ['exec', 'markdownlint-cli2', '--no-globs', file], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    const { stdout, stderr } = error as { stdout: string; stderr: string };
    return `${stdout}${stderr}`;
  }
}

// Each case spawns markdownlint-cli2 through pnpm, which can be slow on a cold machine.
describe('home page demo examples', { timeout: 30_000 }, () => {
  let dir: string;
  beforeAll(() => {
    dir = mkdtempSync(join(dirname(fileURLToPath(import.meta.url)), 'tmp-'));
  });
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  const write = (name: string, lines: string[]) => {
    const file = relative(process.cwd(), join(dir, name));
    writeFileSync(file, `${lines.join('\n')}\n`);
    return file;
  };

  // The demo shows the finding as text, so check that text against the linter.
  it('the broken file gets the finding the demo shows', () => {
    const { lines, line, column, message } = LINT_EXAMPLE;
    const file = write('broken.md', lines);
    const output = lint(file);
    expect(output).toContain(`${file}:${line}:${column} error mermaid-syntax`);
    expect(output).toContain(`[${message}`);
    expect(output).toContain('Summary: 1 issue in 1 file');
  });

  // They live in a .ts file, which the lint step does not read.
  it.each(SHOWCASES)('$id: the showcase diagram is valid', ({ id, diagram }) => {
    const output = lint(write(`${id}.md`, ['# Demo', '', '```mermaid', diagram, '```']));
    expect(output).toContain('Linting: 1 file');
    expect(output).toContain('Summary: 0 issues');
  });
});
