import { mondaycodercSchema } from 'services/schemas/mondaycoderc-schema';

describe('mondaycodercSchema Validation', () => {
  it.each([
    { RUNTIME: 'Node.js', RUNTIME_VERSION: '24.22.1' },
    { RUNTIME: 'Node.js', RUNTIME_VERSION: '26.15.0' },
    { RUNTIME: 'Node.js', RUNTIME_VERSION: '18.20.8' },
    { RUNTIME: 'Python', RUNTIME_VERSION: '3.13.1' },
    { RUNTIME: 'Python', RUNTIME_VERSION: '3.10.1' },
    { RUNTIME: 'Java', RUNTIME_VERSION: '25' },
    { RUNTIME: 'Go', RUNTIME_VERSION: '2.0.0' },
  ])('should accept $RUNTIME with any RUNTIME_VERSION ($RUNTIME_VERSION)', data => {
    // Arrange / Act
    const parse = () => mondaycodercSchema.parse(data);

    // Assert
    expect(parse).not.toThrow();
  });

  it('should accept a runtime without a version', () => {
    // Arrange
    const data = { RUNTIME: 'Java' };

    // Act
    const parse = () => mondaycodercSchema.parse(data);

    // Assert
    expect(parse).not.toThrow();
  });

  it('should accept an empty config', () => {
    // Arrange
    const data = {};

    // Act
    const parse = () => mondaycodercSchema.parse(data);

    // Assert
    expect(parse).not.toThrow();
  });

  it('should reject an unsupported runtime', () => {
    // Arrange
    const data = { RUNTIME: 'Invalid', RUNTIME_VERSION: '1.0.0' };

    // Act
    const parse = () => mondaycodercSchema.parse(data);

    // Assert
    expect(parse).toThrow('Invalid Runtime');
  });

  it('should reject unknown keys', () => {
    // Arrange
    const data = { RUNTIME: 'Node.js', RUNTIME_VERSION: '24.0.0', NODE_VERSION: '24' };

    // Act
    const parse = () => mondaycodercSchema.parse(data);

    // Assert
    expect(parse).toThrow('Unrecognized key');
  });
});
