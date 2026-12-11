// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

/**
 * Lint exactly one file. `--no-globs` skips the `globs` list in
 * `.markdownlint-cli2.mjs` (so only the passed path is linted) while the
 * config's custom rules and settings still load.
 */
function lint(file) {
  try {
    const stdout = execFileSync('pnpm', ['exec', 'markdownlint-cli2', '--no-globs', file], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 0, output: stdout };
  } catch (error) {
    return { status: error.status, output: `${error.stdout}${error.stderr}` };
  }
}

// Each case spawns markdownlint-cli2 through pnpm, which can be slow on a cold machine.
describe('markdownlint Mermaid gate', { timeout: 30_000 }, () => {
  it('rejects a Markdown file with invalid Mermaid syntax', () => {
    const fixture = 'tests/lint/fixtures/broken-mermaid.md';
    const { status, output } = lint(fixture);
    expect(status).not.toBe(0);
    expect(output).toContain(fixture);
    expect(output).toContain('mermaid-syntax');
  });

  it('accepts the diagram gallery', () => {
    const { status, output } = lint('src/content/docs/diagram-gallery.md');
    expect(output).toMatch(/Linting: 1 file/);
    expect(output).not.toContain('mermaid-syntax');
    expect(status).toBe(0);
  });
});
