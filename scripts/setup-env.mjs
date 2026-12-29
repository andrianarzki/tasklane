// Creates apps/api/.env from the example, with a random signing secret.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const target = fileURLToPath(new URL('../apps/api/.env', import.meta.url));
const example = fileURLToPath(new URL('../apps/api/.env.example', import.meta.url));

if (existsSync(target)) {
  console.log('apps/api/.env already exists, keeping it.');
} else {
  const secret = randomBytes(48).toString('base64url');
  const content = readFileSync(example, 'utf8').replace(
    'JWT_ACCESS_SECRET=change-me',
    `JWT_ACCESS_SECRET=${secret}`,
  );
  writeFileSync(target, content);
  console.log('Created apps/api/.env.');
}
