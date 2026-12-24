import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT || 3000);
const HOME_URL = process.env.HOME_URL || 'https://quantumarcade.win';
const MAX_PLAYERS = 100;
const HEARTBEAT = 30_000;

const page = readFileSync(new URL('index.html', import.meta.url), 'utf8').replaceAll(
	'%HOME_URL%',
	HOME_URL
);

const server = createServer((request, response) => {
	const pathname = request.url.split('?')[0];
	if (pathname === '/arcade/status') {
		response.writeHead(200, {
			'Content-Type': 'application/json',
			'Access-Control-Allow-Origin': '*',
			'Cache-Control': 'no-store'
		});
		response.end(JSON.stringify({ players: players.size }));
	} else if (pathname === '/') {
		response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
		response.end(page);
	} else {
		response.writeHead(404, { 'Content-Type': 'text/plain' });
		response.end('Not found');
	}
});

// The gateway removes /ws from the path, so this accepts WebSockets on any path.
const sockets = new WebSocketServer({ server, maxPayload: 1024 });
const players = new Set();

sockets.on('connection', (socket) => {
	socket.on('error', () => socket.terminate());
	if (players.size >= MAX_PLAYERS) {
		socket.close(1013, 'The game is full');
		return;
	}
	players.add(socket);
	socket.alive = true;
	socket.on('pong', () => (socket.alive = true));
	socket.on('close', () => players.delete(socket));
	socket.on('message', (data, isBinary) => socket.send(data, { binary: isBinary }));
});

// A player who loses their connection may never send a close message. Without this they would be counted forever.
setInterval(() => {
	for (const socket of players) {
		if (!socket.alive) {
			socket.terminate();
		} else if (socket.readyState === WebSocket.OPEN) {
			socket.alive = false;
			socket.ping();
		}
	}
}, HEARTBEAT);

process.on('SIGTERM', () => {
	for (const socket of players) socket.close(1001, 'The server is restarting');
	setTimeout(() => process.exit(0), 500);
});

server.listen(PORT, () => console.log(`Example game listening on port ${PORT}`));
