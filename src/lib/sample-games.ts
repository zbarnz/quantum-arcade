import type { Game } from './games.ts';

/** Shown instead of the real list by `npm run dev:mock`. scripts/dev-mock.js decides how each slug behaves. */
export const sampleGames: Game[] = [
	sample('sample-busy', 'Busy Game', 'Answers with 12 players.', 'live', '2026-12-05'),
	sample('sample-empty', 'Empty Game', 'Answers with 0 players.', 'live', '2026-12-04'),
	sample('sample-down', 'Down Game', 'Drops every connection.', 'live', '2026-12-03'),
	sample('sample-slow', 'Slow Game', 'Takes 10 seconds to answer.', 'live', '2026-12-02'),
	sample('sample-soon', 'Upcoming Game', 'Not a link, and has no status.', 'coming-soon', '2026-12-06'),
	sample('sample-hidden', 'Hidden Game', 'You should never see this card.', 'hidden', '2026-12-07')
];

function sample(
	slug: string,
	title: string,
	description: string,
	state: Game['state'],
	addedAt: string
): Game {
	return {
		slug,
		title,
		description,
		thumbnail: 'example-game.svg',
		players: { min: 1, max: 12 },
		controls: ['keyboard', 'mouse', 'touch', 'gamepad'],
		state,
		addedAt
	};
}
