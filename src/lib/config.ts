export const SITE_URL = 'https://quantumarcade.win';

/** Games live at `<slug>.<BASE_DOMAIN>`. */
export const BASE_DOMAIN: string =
	import.meta.env.VITE_BASE_DOMAIN || (import.meta.env.DEV ? 'localhost' : 'quantumarcade.win');

export const IS_LOCAL = /^localhost(:\d+)?$/.test(BASE_DOMAIN);

export function gameUrl(slug: string): string {
	return `${IS_LOCAL ? 'http' : 'https'}://${slug}.${BASE_DOMAIN}`;
}
