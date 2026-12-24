// Runs the home page against pretend games, one for each way a game can behave.
import { createServer as createHttpServer } from 'node:http';
import { createServer as createViteServer } from 'vite';

const games = createHttpServer((request, response) => {
	const slug = request.headers.host?.split('.')[0];

	if (slug === 'sample-down') {
		request.socket.destroy();
		return;
	}
	if (request.url !== '/arcade/status') {
		response.setHeader('Content-Type', 'text/html; charset=utf-8');
		response.end(`<title>Pretend game</title><h1>Pretend game</h1>`);
		return;
	}

	const answer = () => {
		response.setHeader('Content-Type', 'application/json');
		response.setHeader('Access-Control-Allow-Origin', '*');
		response.setHeader('Cache-Control', 'no-store');
		response.end(JSON.stringify({ players: slug === 'sample-empty' ? 0 : 12 }));
	};
	if (slug === 'sample-slow') setTimeout(answer, 10_000);
	else answer();
});

// Port 0 picks any free port.
games.listen(0, '127.0.0.1', async () => {
	process.env.VITE_BASE_DOMAIN = `localhost:${games.address().port}`;
	const vite = await createViteServer({ mode: 'mock' });
	await vite.listen();
	vite.printUrls();
});
