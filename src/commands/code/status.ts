import { Flags } from '@oclif/core';
import chalk from 'chalk';
import { StatusCodes } from 'http-status-codes';

import { AuthenticatedCommand } from 'commands-base/authenticated-command';
import { APP_VERSION_ID_TO_ENTER, VAR_UNKNOWN } from 'consts/messages';
import { DynamicChoicesService } from 'services/dynamic-choices-service';
import { getAppVersionDeploymentStatus } from 'services/push-service';
import { getMondayCodeBuild } from 'src/services/app-builds-service';
import { HttpError } from 'types/errors';
import { AppVersionDeploymentStatus } from 'types/services/push-service';
import { renderKeyValueTable } from 'utils/key-value-table';
import logger from 'utils/logger';
import { addRegionToFlags, chooseRegionIfNeeded, getRegionFromString } from 'utils/region';

const DEBUG_TAG = 'code_status';

const LANGUAGE_NAMES: Record<string, string> = {
  nodejs: 'Node.js',
  python: 'Python',
  java: 'Java',
  dotnet: '.NET',
  php: 'PHP',
  ruby: 'Ruby',
  go: 'Go',
};

const printDeploymentStatus = (
  appVersionId: number,
  deploymentStatus: Pick<AppVersionDeploymentStatus, 'deployment' | 'status' | 'error' | 'runtime'>,
) => {
  const { deployment, status, error, runtime } = deploymentStatus;
  const url = deployment?.url || 'none';
  const liveUrl = deployment?.liveUrl;
  const errorMessage: string | undefined = error?.message;
  const runtimeName = runtime && `${LANGUAGE_NAMES[runtime.language] ?? runtime.language} ${runtime.version}`;
  const tableData = {
    appVersionId,
    status,
    url,
    ...(liveUrl && { liveUrl }),
    ...(runtimeName && { runtime: runtimeName }),
    ...(errorMessage && { error: errorMessage }),
  };

  console.log(renderKeyValueTable(tableData, { valueColors: { error: chalk.red } }));
};

export default class Status extends AuthenticatedCommand {
  static description = 'Status of a specific project hosted on monday-code.';

  static examples = ['<%= config.bin %> <%= command.id %> -i APP_VERSION_ID'];

  static flags = Status.serializeFlags(
    addRegionToFlags({
      appVersionId: Flags.integer({
        char: 'i',
        aliases: ['v'],
        description: APP_VERSION_ID_TO_ENTER,
      }),
    }),
  );

  public async run(): Promise<void> {
    const { flags } = await this.parse(Status);
    const { region: strRegion } = flags;
    const region = getRegionFromString(strRegion);
    let appVersionId = flags.appVersionId;
    try {
      if (!appVersionId) {
        const appAndAppVersion = await DynamicChoicesService.chooseAppAndAppVersion(true, true);
        appVersionId = appAndAppVersion.appVersionId;
      }

      const selectedRegion = await chooseRegionIfNeeded(region, { appVersionId });

      this.preparePrintCommand(this, { appVersionId });
      const deploymentStatus = await getAppVersionDeploymentStatus(appVersionId, selectedRegion);
      const mondayCodeRelease = await getMondayCodeBuild(appVersionId, selectedRegion);

      if (deploymentStatus.deployment) {
        deploymentStatus.deployment.liveUrl = mondayCodeRelease?.data?.liveUrl;
      }

      printDeploymentStatus(appVersionId, deploymentStatus);
    } catch (error: unknown) {
      logger.debug({ res: error }, DEBUG_TAG);
      if (error instanceof HttpError && error.code === StatusCodes.NOT_FOUND) {
        logger.error(`No deployment found for provided app version id - "${appVersionId || VAR_UNKNOWN}"`);
      } else if (error instanceof HttpError && error.code === 400) {
        logger.error(error.message);
      } else {
        logger.error(
          `An unknown error happened while fetching deployment status for app version id - "${
            appVersionId || VAR_UNKNOWN
          }"`,
        );
      }

      process.exit(1);
    }
  }
}
