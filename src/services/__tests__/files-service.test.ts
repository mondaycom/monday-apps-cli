import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { validateIfCanBuild } from 'services/files-service';

describe('validateIfCanBuild', () => {
  let directoryPath: string;

  beforeEach(() => {
    directoryPath = fs.mkdtempSync(path.join(os.tmpdir(), 'mapps-validate-'));
  });

  afterEach(() => {
    fs.rmSync(directoryPath, { recursive: true, force: true });
  });

  it('should accept a .mondaycoderc with a Node.js version outside the old allowlist', () => {
    // Arrange
    fs.writeFileSync(
      path.join(directoryPath, '.mondaycoderc'),
      JSON.stringify({ RUNTIME: 'Node.js', RUNTIME_VERSION: '24.22.1' }),
    );

    // Act
    const validate = () => validateIfCanBuild(directoryPath);

    // Assert
    expect(validate).not.toThrow();
  });

  it('should surface the zod error message for an unsupported runtime', () => {
    // Arrange
    fs.writeFileSync(path.join(directoryPath, '.mondaycoderc'), JSON.stringify({ RUNTIME: 'Elixir' }));

    // Act
    const validate = () => validateIfCanBuild(directoryPath);

    // Assert
    expect(validate).toThrow(
      new TypeError(
        'Invalid Runtime in .mondaycoderc. Supported runtimes are Python, Java, Go, PHP, Ruby, Node.js, NETCore',
      ),
    );
  });
});
