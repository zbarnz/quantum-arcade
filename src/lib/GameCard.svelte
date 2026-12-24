<script lang="ts">
	import { gameUrl } from './config.ts';
	import type { Game } from './games.ts';
	import { statusLabel, type Status } from './status.ts';

	let { game, status }: { game: Game; status: Status | undefined } = $props();

	const live = $derived(game.state === 'live');
	const players = $derived.by(() => {
		const { min, max } = game.players;
		if (min === max) return min === 1 ? '1 player' : `${min} players`;
		return `${min}–${max} players`;
	});
</script>

<article class={{ live }}>
	<img src="/games/{game.thumbnail}" alt="{game.title} artwork" width="640" height="360" />
	<div class="body">
		<div class="heading">
			<h2>
				{#if live}
					<a href={gameUrl(game.slug)}>{game.title}</a>
				{:else}
					{game.title}
				{/if}
			</h2>
			{#if !live}
				<p class="status">Coming soon</p>
			{:else if status}
				<p class={['status', { online: status.online }]}>{statusLabel(status)}</p>
			{/if}
		</div>
		<p>{game.description}</p>
		<p class="details">{players} · {game.controls.join(', ')}</p>
	</div>
</article>

<style>
	article {
		position: relative;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: var(--panel);
	}

	.live {
		transition:
			border-color 150ms,
			box-shadow 150ms;
	}

	.live:hover {
		border-color: var(--cyan);
		box-shadow: 0 0 24px rgb(70 230 240 / 25%);
	}

	.live:has(a:focus-visible) {
		outline: 3px solid var(--cyan);
		outline-offset: 3px;
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem 1.125rem 1.125rem;
	}

	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 1rem;
	}

	h2 {
		margin: 0;
		font-size: 1.25rem;
		line-height: 1.3;
	}

	a {
		color: inherit;
		text-decoration: none;
		outline: none;
	}

	/* Stretches the link over the whole card, while its name stays just the title. */
	a::after {
		position: absolute;
		inset: 0;
		content: '';
	}

	p {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.status {
		color: var(--muted);
		font-size: 0.9375rem;
		white-space: nowrap;
	}

	.online {
		color: var(--green);
	}

	.online::before {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: 0.4rem;
		border-radius: 50%;
		background: currentColor;
		box-shadow: 0 0 8px currentColor;
		content: '';
	}

	.details {
		margin-top: auto;
		padding-top: 0.25rem;
		color: var(--muted);
		font-size: 0.9375rem;
	}
</style>
