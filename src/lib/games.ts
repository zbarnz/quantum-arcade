import { IS_LOCAL } from './config.ts';

export interface Game {
	slug: string; // also the subdomain: lowercase letters, digits, hyphens
	title: string;
	description: string; // one line, up to 80 characters
	thumbnail: string; // file in static/games/, 16:9
	players: { min: number; max: number };
	controls: ('keyboard' | 'mouse' | 'touch' | 'gamepad')[];
	state: 'live' | 'coming-soon' | 'hidden';
	addedAt: string; // YYYY-MM-DD
}

export const RESERVED_SLUGS = ['www', 'api', 'auth', 'admin', 'status'];

export const games: Game[] = [
	{
		slug: 'superpong',
		title: 'Super Pong',
		description: 'Guard your goal, grab powerups and be the last player standing.',
		thumbnail: 'superpong.svg',
		players: { min: 2, max: 12 },
		controls: ['keyboard', 'mouse'],
		state: 'coming-soon',
		addedAt: '2026-12-23'
	},
	{
		slug: 'example-game',
		title: 'Example Game',
		description: 'A tiny placeholder that proves the game contract works.',
		thumbnail: 'example-game.svg',
		players: { min: 1, max: 100 },
		controls: ['keyboard', 'mouse', 'touch'],
		state: IS_LOCAL ? 'live' : 'hidden',
		addedAt: '2026-12-23'
	}
];

/** The games to show: live first, then coming soon, newest first within each group. */
export function visibleGames(list: Game[]): Game[] {
	const byNewest = (a: Game, b: Game) => b.addedAt.localeCompare(a.addedAt);
	return [
		...list.filter((game) => game.state === 'live').sort(byNewest),
		...list.filter((game) => game.state === 'coming-soon').sort(byNewest)
	];
}
