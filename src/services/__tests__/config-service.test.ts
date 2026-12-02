import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { CONFIG_NAME, ConfigService } from 'services/config-service';

describe('ConfigService env precedence', () => {
  const ENV_KEY = 'MONDAY_CODE_ACCESS_TOKEN';
  let dir: string;
  let originalValue: string | undefined;

  beforeEach(() => {
    originalValue = process.env[ENV_KEY];
    dir = mkdtempSync(join(tmpdir(), 'mapps-config-'));
    writeFileSync(join(dir, CONFIG_NAME), JSON.stringify({ accessToken: 'file-token' }));
  });

  afterEach(() => {
    if (originalValue === undefined) delete process.env[ENV_KEY];
    else process.env[ENV_KEY] = originalValue;
    rmSync(dir, { recursive: true, force: true });
  });

  it('does not overwrite an env var that is already set when loading config', () => {
    process.env[ENV_KEY] = 'env-token';
    ConfigService.loadConfigToProcessEnv(dir);
    expect(process.env[ENV_KEY]).toBe('env-token');
  });

  it('loads the config value when the env var is not set', () => {
    delete process.env[ENV_KEY];
    ConfigService.loadConfigToProcessEnv(dir);
    expect(process.env[ENV_KEY]).toBe('file-token');
  });

  it('init with setInProcessEnv still force-sets the env var', () => {
    process.env[ENV_KEY] = 'env-token';
    ConfigService.init({ accessToken: 'new-token' } as never, dir, { override: true, setInProcessEnv: true });
    expect(process.env[ENV_KEY]).toBe('new-token');
  });
});
