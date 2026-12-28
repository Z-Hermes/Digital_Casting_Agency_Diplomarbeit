<script>
	// Footer shown at the bottom of every page (added in +layout.svelte).
	// user = the logged-in user, or null (decides which account links are shown)
	import logo from '$lib/assets/logo.png';
	import { locales, getLocale, setLocale } from '$lib/paraglide/runtime.js';
	import { m } from '$lib/paraglide/messages.js';

	let { user = null } = $props();

	const current = getLocale();
	const labels = { en: 'EN', de: 'DE', sq: 'SQ', it: 'IT' };

	// link columns: [text, link]
	const explore = [
		[m.nav_actors(), '/actors'],
		[m.nav_films(), '/films'],
		[m.nav_fyp(), '/foryoupage'],
		[m.nav_news(), '/news']
	];

	// logged in: profile + inbox, logged out: log in + sign up
	let account = $derived(
		user
			? [[m.footer_my_profile(), `/user/${user.username}`], [m.nav_inbox(), '/messages']]
			: [[m.nav_login(), '/login'], [m.footer_create_account(), '/register']]
	);

	const project = [
		[m.footer_about(), '/about'],
		[m.info_title(), '/info']
	];

	function toTop() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<footer class="relative overflow-hidden bg-[#0b0f0e]">
	<!-- teal hairline on top that fades out at the sides -->
	<div class="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(53,201,184,0.7)_50%,transparent)]"></div>
	<!-- soft teal glow behind the top edge -->
	<div class="pointer-events-none absolute -top-40 left-1/2 h-64 w-[900px] -translate-x-1/2 rounded-full bg-[#35c9b8]/10 blur-3xl"></div>

	<div class="relative mx-auto max-w-[1124px] px-5 pt-12 pb-7 md:px-10 lg:px-16 xl:px-5">
		<div class="grid grid-cols-2 gap-x-7 gap-y-8 md:grid-cols-3 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
			<!-- brand: full width on phone + tablet, first column on laptop -->
			<div class="col-span-2 md:col-span-3 lg:col-span-1">
				<a href="/" class="flex items-center gap-3">
					<img src={logo} alt={m.nav_logo_alt()} class="h-10 w-10 rounded-[9px]" />
					<span class="text-[22px]">HD Studios</span>
				</a>
				<p class="mt-3.5 max-w-[330px] text-[16px] leading-relaxed text-[#8a8f8c]">{m.footer_tagline()}</p>

				<!-- language pills: the active one glows -->
				<div class="mt-4 flex flex-wrap gap-1.5">
					{#each locales as locale (locale)}
						<button
							type="button"
							onclick={() => setLocale(locale)}
							aria-pressed={locale === current}
							class="cursor-pointer rounded-full px-3 py-1 text-[13px] transition {locale === current
								? 'bg-[linear-gradient(135deg,#22b3a3,#0e8577_55%,#0b6a60)] text-[#effffc] shadow-[0_0_14px_rgba(53,201,184,0.35)]'
								: 'border border-[#2e332f] text-[#c7cdc9] hover:border-[#35c9b8] hover:text-[#35c9b8]'}"
						>
							{labels[locale] ?? locale.toUpperCase()}
						</button>
					{/each}
				</div>
			</div>

			<!-- the 3 link columns -->
			{#each [[m.footer_explore(), explore], [m.footer_account(), account], [m.footer_project(), project]] as [title, links] (title)}
				<nav aria-label={title}>
					<p class="mb-3.5 text-[13px] tracking-[0.12em] text-[#8a8f8c] uppercase">{title}</p>
					{#each links as [text, href] (href)}
						<a {href} class="mb-2.5 block text-[16px] text-[#c7cdc9] transition-colors hover:text-[#35c9b8]">{text}</a>
					{/each}
				</nav>
			{/each}
		</div>

		<!-- bottom row -->
		<div class="mt-8 flex flex-wrap items-center justify-between gap-3.5 border-t border-[#2e332f] pt-5">
			<p class="text-[14px] text-[#8a8f8c]">© 2026–27 HD Studios · Diplomarbeit 26-27</p>
			<button type="button" onclick={toTop} class="group flex cursor-pointer items-center gap-2 text-[14px] text-[#35c9b8]">
				{m.footer_back_to_top()}
				<span class="flex h-8 w-8 items-center justify-center rounded-full border border-[#35c9b8]/40 bg-[#35c9b8]/10 shadow-[0_0_16px_rgba(53,201,184,0.25)] transition group-hover:-translate-y-0.5">↑</span>
			</button>
		</div>
	</div>
</footer>