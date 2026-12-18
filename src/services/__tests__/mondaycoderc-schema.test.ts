import { mondaycodercSchema } from 'services/schemas/mondaycoderc-schema';

describe('mondaycodercSchema Validation', () => {
  it('should validate a correct Python runtime and version', () => {
    const data = { RUNTIME: 'Python', RUNTIME_VERSION: '3.10.1' };
    expect(() => mondaycodercSchema.parse(data)).not.toThrow();
  });

  it('should invalidate an incorrect Python runtime version', () => {
    const data = { RUNTIME: 'Python', RUNTIME_VERSION: '2.7.0' };
    expect(() => mondaycodercSchema.parse(data)).toThrow('Invalid RUNTIME_VERSION');
  });

  it('should validate a correct Java runtime and version', () => {
    const data = { RUNTIME: 'Java', RUNTIME_VERSION: '17' };
    expect(() => mondaycodercSchema.parse(data)).not.toThrow();
  });

  it('should validate a missing runtime version when runtime is specified', () => {
    const data = { RUNTIME: 'Java' };
    expect(() => mondaycodercSchema.parse(data)).not.toThrow();
  });

  it('should validate when runtime is not specified', () => {
    const data = {};
    expect(() => mondaycodercSchema.parse(data)).not.toThrow();
  });

  it('should invalidate an incorrect Go runtime version', () => {
    const data = { RUNTIME: 'Go', RUNTIME_VERSION: '2.0.0' };
    expect(() => mondaycodercSchema.parse(data)).toThrow('Invalid RUNTIME_VERSION');
  });

  it.each(['18.20.8', '22.23.4', '24.22.1', '26.15.0'])(
    'should leave Node.js RUNTIME_VERSION %s to the server-side check',
    version => {
      const data = { RUNTIME: 'Node.js', RUNTIME_VERSION: version };
      expect(() => mondaycodercSchema.parse(data)).not.toThrow();
    },
  );

  it('should invalidate an Unsupported Runtime', () => {
    const data = { RUNTIME: 'Invalid', RUNTIME_VERSION: '1.0.0' };
    expect(() => mondaycodercSchema.parse(data)).toThrow('Invalid Runtime');
  });
});
