// Runs a real PostgreSQL from npm binaries, for machines without PostgreSQL or Docker.
// Data lives in .data/postgres. Delete that folder to start from scratch.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = '5433';
const USER = 'tasklane';
const PASSWORD = 'tasklane';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataRoot = join(root, '.data');
const dataDir = join(dataRoot, 'postgres');
const platform = process.platform === 'win32' ? 'windows' : process.platform;
const { initdb, pg_ctl: pgCtl } = await import(
  `@embedded-postgres/${platform}-${process.arch}`
);

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  return result.status;
}

const isRunning = () => run(pgCtl, ['status', '-D', dataDir], { stdio: 'ignore' }) === 0;

function start() {
  if (!existsSync(join(dataDir, 'PG_VERSION'))) {
    mkdirSync(dataRoot, { recursive: true });
    const passwordFile = join(dataRoot, 'password.tmp');
    writeFileSync(passwordFile, PASSWORD);
    const status = run(initdb, [
      `--pgdata=${dataDir}`,
      `--username=${USER}`,
      `--pwfile=${passwordFile}`,
      '--auth=scram-sha-256',
      '--encoding=UTF8',
      '--locale=C',
      '--locale-provider=icu',
      '--icu-locale=und',
    ]);
    rmSync(passwordFile);
    if (status !== 0) process.exit(status ?? 1);
  }
  if (isRunning()) {
    console.log(`PostgreSQL is already running on port ${PORT}.`);
    return;
  }
  // Ignoring stdio matters: the server would otherwise keep this terminal open.
  const status = run(
    pgCtl,
    [
      'start',
      '-w',
      '-D',
      dataDir,
      '-l',
      join(dataRoot, 'postgres.log'),
      '-o',
      `-p ${PORT} -c listen_addresses=localhost`,
    ],
    { stdio: 'ignore' },
  );
  if (status !== 0) {
    console.error(
      `PostgreSQL did not start. See .data/postgres.log (is port ${PORT} in use?).`,
    );
    process.exit(1);
  }
  console.log(`PostgreSQL is running on port ${PORT}. Stop it with "npm run db:stop".`);
}

function stop() {
  if (!existsSync(dataDir) || !isRunning()) {
    console.log('PostgreSQL is not running.');
    return;
  }
  process.exit(run(pgCtl, ['stop', '-D', dataDir, '-m', 'fast']) ?? 1);
}

const command = process.argv[2];
if (command === 'start') start();
else if (command === 'stop') stop();
else {
  console.error('Usage: node scripts/postgres.mjs start|stop');
  process.exit(1);
}
