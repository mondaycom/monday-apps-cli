import chalk from 'chalk';

import { renderKeyValueTable } from 'utils/key-value-table';

describe('renderKeyValueTable', () => {
  const originalLevel = chalk.level;

  beforeEach(() => {
    chalk.level = 0;
  });

  afterAll(() => {
    chalk.level = originalLevel;
  });

  it('renders one row per key', () => {
    expect(renderKeyValueTable({ id: 1, status: 'failed' })).toBe(
      [
        '┌────────┬────────┐',
        '│ id     │ 1      │',
        '├────────┼────────┤',
        '│ status │ failed │',
        '└────────┴────────┘',
      ].join('\n'),
    );
  });

  it('keeps line breaks of multi-line values and drops blank lines', () => {
    expect(renderKeyValueTable({ error: 'first line\n   \nsecond line\n' })).toBe(
      ['┌───────┬─────────────┐', '│ error │ first line  │', '│       │ second line │', '└───────┴─────────────┘'].join(
        '\n',
      ),
    );
  });

  it('wraps long values at spaces', () => {
    const output = renderKeyValueTable({ error: 'use Node.js 22 or Node.js 24' }, { terminalWidth: 26 });

    expect(output.split('\n').slice(1, -1)).toEqual(['│ error │ use Node.js 22 or │', '│       │ Node.js 24        │']);
  });

  it('wraps long values to the terminal width', () => {
    const output = renderKeyValueTable({ url: 'x'.repeat(100) }, { terminalWidth: 40 });

    for (const line of output.split('\n')) {
      expect(line.length).toBeLessThanOrEqual(40);
    }

    expect(output.replaceAll(/[^x]/g, '')).toHaveLength(100);
  });

  it('colors numbers yellow, text green and keys from valueColors with their own color', () => {
    chalk.level = 1;
    const output = renderKeyValueTable({ id: 1, url: 'none', error: 'failed' }, { valueColors: { error: chalk.red } });

    expect(output).toContain(`│ ${chalk.yellow('1')}      │`);
    expect(output).toContain(`│ ${chalk.green('none')}   │`);
    expect(output).toContain(`│ ${chalk.red('failed')} │`);
  });
});
