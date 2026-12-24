import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchStatus, pollStatuses, POLL_INTERVAL, statusLabel } from './status.ts';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
	fetchMock.mockReset();
	vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe('fetchStatus', () => {
	it.each([0, 12])('accepts %i players', async (players) => {
		fetchMock.mockResolvedValue(Response.json({ players }));
		expect(await fetchStatus('pong')).toEqual({ online: true, players });
		expect(fetchMock.mock.calls[0][0]).toBe('http://pong.localhost/arcade/status');
	});

	it.each([
		['an error status', () => Response.json({ players: 3 }, { status: 502 })],
		['something other than JSON', () => new Response('<h1>Hi</h1>')],
		['null', () => Response.json(null)],
		['a missing count', () => Response.json({})],
		['a negative count', () => Response.json({ players: -1 })],
		['a fractional count', () => Response.json({ players: 1.5 })],
		['a count in a string', () => Response.json({ players: '12' })]
	])('treats %s as offline', async (_, response) => {
		fetchMock.mockResolvedValue(response());
		expect(await fetchStatus('pong')).toEqual({ online: false });
	});

	it('treats a failed connection as offline', async () => {
		fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
		expect(await fetchStatus('pong')).toEqual({ online: false });
	});

	it('gives up after 3 seconds', async () => {
		const timeout = new AbortController();
		const timeoutSpy = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal);
		fetchMock.mockImplementation(
			(_, init) =>
				new Promise((_, reject) =>
					init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason))
				)
		);
		const result = fetchStatus('pong');
		expect(timeoutSpy).toHaveBeenCalledWith(3000);
		timeout.abort();
		expect(await result).toEqual({ online: false });
	});
});

it('labels statuses', () => {
	expect(statusLabel({ online: true, players: 12 })).toBe('12 playing');
	expect(statusLabel({ online: true, players: 0 })).toBe('Online');
	expect(statusLabel({ online: false })).toBe('Offline');
});

describe('pollStatuses', () => {
	const page = Object.assign(new EventTarget(), { hidden: false });

	function setHidden(hidden: boolean) {
		page.hidden = hidden;
		page.dispatchEvent(new Event('visibilitychange'));
	}

	beforeEach(() => {
		vi.useFakeTimers();
		page.hidden = false;
		vi.stubGlobal('document', page);
		fetchMock.mockImplementation(async () => Response.json({ players: 1 }));
	});

	it('checks every game at once, then every 30 seconds, until stopped', async () => {
		const onStatus = vi.fn();
		const stop = pollStatuses(['a', 'b'], onStatus);
		await vi.advanceTimersByTimeAsync(0);
		expect(onStatus.mock.calls.map(([slug]) => slug)).toEqual(['a', 'b']);
		await vi.advanceTimersByTimeAsync(POLL_INTERVAL - 1);
		expect(fetchMock).toHaveBeenCalledTimes(2);
		await vi.advanceTimersByTimeAsync(1);
		expect(fetchMock).toHaveBeenCalledTimes(4);
		stop();
		await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 3);
		expect(fetchMock).toHaveBeenCalledTimes(4);
	});

	it('pauses while hidden and catches up on return', async () => {
		const stop = pollStatuses(['a'], () => {});
		await vi.advanceTimersByTimeAsync(0);
		setHidden(true);
		await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 3);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		setHidden(false);
		await vi.advanceTimersByTimeAsync(0);
		expect(fetchMock).toHaveBeenCalledTimes(2);
		stop();
	});

	it('does not check early when the tab is hidden only briefly', async () => {
		const stop = pollStatuses(['a'], () => {});
		await vi.advanceTimersByTimeAsync(1000);
		setHidden(true);
		await vi.advanceTimersByTimeAsync(1000);
		setHidden(false);
		await vi.advanceTimersByTimeAsync(POLL_INTERVAL - 2001);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		await vi.advanceTimersByTimeAsync(1);
		expect(fetchMock).toHaveBeenCalledTimes(2);
		stop();
	});
});
