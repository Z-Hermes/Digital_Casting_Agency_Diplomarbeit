<script>
	import { resolve } from '$app/paths';
	import { locales, localizeHref } from '$lib/paraglide/runtime.js';
	import './layout.css';

	import { page } from '$app/state';
	import Nav from '$lib/components/Nav.svelte';
	import Footer from '$lib/components/Footer.svelte';

	// data.user comes from +layout.server.js (null when nobody is logged in)
	let { data, children } = $props();

		// login + sign up: the nav floats over the teal background, and there is no footer
	const authPages = ['/login', '/register'];
	let isAuth = $derived(authPages.includes(page.url.pathname));
</script>

<div
	class="flex min-h-screen flex-col bg-[#101413] font-['Segoe_UI',system-ui,sans-serif] text-[#f2f2f0]"
>
		<!-- on login / sign up the nav lies on top of the page instead of above it -->
	<div class={isAuth ? 'absolute inset-x-0 top-0 z-20' : ''}>
		<Nav user={data.user} />
	</div>

	<!-- flex-1 pushes the footer to the bottom on short pages -->
	<main class="flex-1">
		{@render children()}
	</main>

	{#if !isAuth}
		<Footer user={data.user} />
	{/if}
</div>

<div style="display:none">
	{#each locales as locale (locale)}
		<a href={resolve(localizeHref(page.url.pathname, { locale }))}>{locale}</a>
	{/each}
</div>

<style>
	/* dark background behind everything + no white edges */
	:global(html, body) {
		margin: 0;
		background: #101413;
	}

	/* hide all scrollbars (scrolling still works) */
	:global(*) {
		scrollbar-width: none;
	}
	:global(*::-webkit-scrollbar) {
		display: none;
	}
</style>


	// pages that should NOT show the navbar and footer
	//const noNavPages = ['/login', '/register'];
	//let showNav = $derived(!noNavPages.includes(page.url.pathname));
