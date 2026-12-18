import chalk from 'chalk';

const MIN_VALUE_WIDTH = 20;

type Colorize = (text: string) => string;

// Breaks at the last space that fits, or mid-word when a single word is wider than the column
const wrapLine = (line: string, width: number): string[] => {
  const chunks: string[] = [];
  let rest = line;
  while (rest.length > width) {
    const lastSpace = rest.lastIndexOf(' ', width);
    const end = lastSpace > 0 ? lastSpace : width;
    chunks.push(rest.slice(0, end));
    rest = rest.slice(end).trimStart();
  }

  chunks.push(rest);
  return chunks;
};

// A two-column key/value table. Unlike console.table, multi-line values keep their line breaks
// and long values wrap to fit the terminal width. Values are colored like console.table
// (numbers yellow, text green) unless `valueColors` sets a color for the key.
export const renderKeyValueTable = (
  data: Record<string, string | number>,
  { terminalWidth = process.stdout.columns || 120, valueColors = {} as Record<string, Colorize> } = {},
): string => {
  const entries = Object.entries(data);
  const keyWidth = Math.max(...entries.map(([key]) => key.length));
  const maxValueWidth = Math.max(MIN_VALUE_WIDTH, terminalWidth - keyWidth - 7);

  const rows = entries.map(([key, value]) => {
    const lines = String(value)
      .trim()
      .split('\n')
      .map(line => line.trimEnd())
      .filter(line => line.trim().length > 0)
      .flatMap(line => wrapLine(line, maxValueWidth));
    const colorize = valueColors[key] ?? (typeof value === 'number' ? chalk.yellow : chalk.green);

    return { key, lines, colorize };
  });

  const valueWidth = Math.max(...rows.flatMap(({ lines }) => lines.map(line => line.length)));
  const border = (left: string, middle: string, right: string) =>
    `${left}${'─'.repeat(keyWidth + 2)}${middle}${'─'.repeat(valueWidth + 2)}${right}`;

  // Pad outside the colored text, so color codes don't count towards the column width
  const body = rows.map(({ key, lines, colorize }) =>
    lines
      .map(
        (line, index) =>
          `│ ${(index === 0 ? key : '').padEnd(keyWidth)} │ ${colorize(line)}${' '.repeat(valueWidth - line.length)} │`,
      )
      .join('\n'),
  );

  return [border('┌', '┬', '┐'), body.join(`\n${border('├', '┼', '┤')}\n`), border('└', '┴', '┘')].join('\n');
};
