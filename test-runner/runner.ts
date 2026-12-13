import { spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

// This runner delegates scenario execution to Cucumber CLI, never to Playwright Test.
async function main(): Promise<void> {
  const projectRoot = path.resolve(__dirname, '..');
  const requireFromRunner = createRequire(__filename);
  const cucumberEntryPoint = requireFromRunner.resolve('@cucumber/cucumber');
  const cucumberCli = path.resolve(path.dirname(cucumberEntryPoint), '../bin/cucumber.js');
  const suppliedArguments = process.argv.slice(2);
  const headed = suppliedArguments.includes('--headed');
  const cucumberArguments = suppliedArguments.filter((argument) => argument !== '--headed');

  await mkdir(path.join(projectRoot, 'reports'), { recursive: true });

  if (!cucumberArguments.some((argument) => argument.endsWith('.feature'))) {
    cucumberArguments.unshift('features/**/*.feature');
  }

  const result = spawnSync(process.execPath, [cucumberCli, ...cucumberArguments], {
    cwd: projectRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      ...(headed ? { HEADLESS: 'false' } : {}),
    },
  });

  if (result.error) {
    throw result.error;
  }

  process.exitCode = result.status ?? 1;
}

main().catch((error: unknown) => {
  console.error('Cucumber runner failed to start:', error);
  process.exitCode = 1;
});