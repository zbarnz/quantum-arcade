<script lang="ts">
	import { SITE_URL } from '#lib/config.ts';
	import GameCard from '#lib/GameCard.svelte';
	import { games, visibleGames } from '#lib/games.ts';
	import { sampleGames } from '#lib/sample-games.ts';
	import { pollStatuses, type Status } from '#lib/status.ts';

	const title = 'Quantum Arcade';
	const description = 'Free browser games made by our team. Pick one and play.';

	const shown = visibleGames(import.meta.env.MODE === 'mock' ? sampleGames : games);
	const statuses: Record<string, Status> = $state({});

	$effect(() => {
		const live = shown.filter((game) => game.state === 'live').map((game) => game.slug);
		if (live.length === 0) return;
		return pollStatuses(live, (slug, status) => {
			statuses[slug] = status;
		});
	});
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{SITE_URL}/" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="{SITE_URL}/" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="{SITE_URL}/social.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="The Quantum Arcade name as a neon sign" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="page">
	<header>
		<h1>Quantum Arcade</h1>
	</header>

	<main>
		<ul>
			{#each shown as game (game.slug)}
				<li><GameCard {game} status={statuses[game.slug]} /></li>
			{/each}
		</ul>
	</main>

	<footer>Made by the Quantum Arcade team.</footer>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		max-width: 76rem;
		min-height: 100vh;
		margin: 0 auto;
		padding: 0 clamp(1rem, 4vw, 2.5rem);
	}

	header {
		padding: clamp(2.5rem, 8vw, 5rem) 0 clamp(2rem, 6vw, 3.5rem);
	}

	h1 {
		margin: 0;
		color: #fff0f1;
		font-family: 'Tilt Neon', system-ui, sans-serif;
		font-size: clamp(2.75rem, 11vw, 6rem);
		font-weight: 400;
		line-height: 1;
		text-shadow:
			0 0 0.04em var(--coral),
			0 0 0.18em var(--coral),
			0 0 0.6em rgb(255 93 115 / 55%);
	}

	main {
		flex: 1;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr));
		gap: 1.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
	}

	footer {
		padding: 3rem 0 2rem;
		color: var(--muted);
		font-size: 0.9375rem;
	}
</style>
