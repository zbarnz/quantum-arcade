import { gameUrl } from './config.ts';

export type Status = { online: true; players: number } | { online: false };

export const POLL_INTERVAL = 30_000;
export const STATUS_TIMEOUT = 3_000;

const OFFLINE: Status = { online: false };

/** Reads one game's status. Never rejects: any kind of failure counts as offline. */
export async function fetchStatus(slug: string): Promise<Status> {
	try {
		const response = await fetch(`${gameUrl(slug)}/arcade/status`, {
			credentials: 'omit',
			// Also covers reading the body, so a response that stalls halfway still times out.
			signal: AbortSignal.timeout(STATUS_TIMEOUT)
		});
		if (!response.ok) return OFFLINE;
		const players: unknown = (await response.json())?.players;
		if (!Number.isSafeInteger(players) || (players as number) < 0) return OFFLINE;
		return { online: true, players: players as number };
	} catch {
		return OFFLINE;
	}
}

export function statusLabel(status: Status): string {
	if (!status.online) return 'Offline';
	return status.players > 0 ? `${status.players.toLocaleString('en')} playing` : 'Online';
}

/**
 * Checks every game now, then every 30 seconds while the tab is visible. Returning to the tab checks straight away if a
 * check came due in the meantime. Returns a function that stops polling.
 */
export function pollStatuses(
	slugs: string[],
	onStatus: (slug: string, status: Status) => void
): () => void {
	let stopped = false;
	let lastCheck = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function schedule() {
		clearTimeout(timer);
		if (stopped || document.hidden) return;
		timer = setTimeout(check, Math.max(0, lastCheck + POLL_INTERVAL - Date.now()));
	}

	function check() {
		lastCheck = Date.now();
		for (const slug of slugs) {
			fetchStatus(slug).then((status) => {
				if (!stopped) onStatus(slug, status);
			});
		}
		schedule();
	}

	document.addEventListener('visibilitychange', schedule);
	schedule();

	return () => {
		stopped = true;
		clearTimeout(timer);
		document.removeEventListener('visibilitychange', schedule);
	};
}
