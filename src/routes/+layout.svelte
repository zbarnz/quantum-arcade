<script lang="ts">
	import '@fontsource/tilt-neon';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

{@render children()}
