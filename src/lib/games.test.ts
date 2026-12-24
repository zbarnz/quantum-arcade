import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { games, RESERVED_SLUGS, visibleGames, type Game } from './games.ts';
import { sampleGames } from './sample-games.ts';

describe.each([
	['games', games],
	['sample games', sampleGames]
])('%s', (_, list) => {
	it('has unique slugs', () => {
		const slugs = list.map((game) => game.slug);
		expect(slugs).toEqual([...new Set(slugs)]);
	});

	it.each(list)('$slug is a valid entry', (game) => {
		// A subdomain label: at most 63 characters, and no hyphen at either end.
		expect(game.slug).toMatch(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/);
		expect(RESERVED_SLUGS).not.toContain(game.slug);
		expect(game.title.trim()).not.toBe('');
		expect(game.description.trim()).not.toBe('');
		expect(game.description).not.toContain('\n');
		expect(game.description.length).toBeLessThanOrEqual(80);
		expect(game.thumbnail).not.toBe('');
		expect(existsSync(`static/games/${game.thumbnail}`)).toBe(true);
		expect(game.players.min).toBeGreaterThanOrEqual(1);
		expect(game.players.max).toBeGreaterThanOrEqual(game.players.min);
		expect(game.controls.length).toBeGreaterThan(0);
		expect(game.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(new Date(game.addedAt).toISOString().slice(0, 10)).toBe(game.addedAt);
	});
});

it('shows live games first, newest first in each group, and leaves out hidden ones', () => {
	const game = (slug: string, state: Game['state'], addedAt: string): Game => ({
		...games[0],
		slug,
		state,
		addedAt
	});
	const list = [
		game('old-soon', 'coming-soon', '2026-01-01'),
		game('old-live', 'live', '2026-01-02'),
		game('hidden', 'hidden', '2026-12-31'),
		game('new-soon', 'coming-soon', '2026-06-01'),
		game('new-live', 'live', '2026-05-01')
	];
	expect(visibleGames(list).map(({ slug }) => slug)).toEqual([
		'new-live',
		'old-live',
		'new-soon',
		'old-soon'
	]);
});
