// VS Code on Windows can open terminals in "c:\" instead of "C:\", which makes Vitest load itself twice and fail.
// Starting it from the real path avoids that. Arguments are passed through, e.g. `npm test -- status`.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';

const cwd = realpathSync.native('.');
const vitest = join(cwd, 'node_modules/vitest/vitest.mjs');
const { status } = spawnSync(process.execPath, [vitest, 'run', ...process.argv.slice(2)], {
	cwd,
	stdio: 'inherit'
});
process.exit(status ?? 1);
