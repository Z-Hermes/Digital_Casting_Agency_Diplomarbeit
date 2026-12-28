<script>
   	import ActorCard from '$lib/components/ActorCard.svelte';
	import landingImage from '$lib/assets/landing-page.jpg';
	import { m } from '$lib/paraglide/messages.js';

	// featured actors come from +page.server.js (most bookings first)
   	let { data } = $props();
	
	// button styles for the "New to HD Studios" box
	const primaryBtn =
		'rounded-xl bg-[linear-gradient(135deg,#22b3a3_0%,#0e8577_55%,#0b6a60_100%)] px-5 py-2.5 text-[16px] text-[#effffc] shadow-[0_8px_24px_rgba(53,201,184,0.35)] transition hover:brightness-110';
	const glassBtn =
		'rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-[16px] text-[#f2f2f0] backdrop-blur transition hover:bg-white/20';
</script>

<!--
	Sizes:  no prefix = phone | md: = tablet (768px+) | lg: = laptop (1024px+) | xl: = big screen (1280px+)
	Navbar and footer come from +layout.svelte
-->

<!-- ===== HERO ===== -->
<section
	class="mx-3 my-8 flex min-h-[500px] items-center rounded-[15px] bg-cover bg-center md:mx-10 md:min-h-[400px] lg:mx-16 lg:min-h-[633px] xl:mx-auto xl:max-w-[1140px]"
	style="background-image: url({landingImage})"
>
	<div
		class="flex min-h-[400px] w-full flex-col items-center justify-around gap-8 bg-[#151618]/40 px-5 py-8 text-center md:min-h-[250px] md:flex-row md:gap-6 lg:min-h-[400px] lg:px-10"
	>
		<div>
			<p class="text-[20px] lg:text-[25px]">{m.home_welcome()}</p>			<h1 class="text-[38px] md:text-[44px] lg:text-[62px]">HD Studios</h1>
		</div>

		<!-- divider: horizontal on phone, vertical from tablet up -->
		<div class="h-[2px] w-[150px] bg-[#888] md:h-[150px] md:w-[2px] lg:h-[230px]"></div>

            		<p class="max-w-[540px] text-[18px] md:max-w-[340px] lg:max-w-[540px] lg:text-[29px]">
			{m.home_tagline()}
		</p>
	</div>
</section>


<!-- ===== NEW TO HD STUDIOS (only for new / empty accounts) ===== -->
{#if data.welcome}
	<section class="mx-3 md:mx-10 lg:mx-16 xl:mx-auto xl:max-w-[1140px]">
		<div class="relative overflow-hidden rounded-[18px] border border-[#5fd8ca]/20 bg-[linear-gradient(115deg,#052e2a_0%,#0a5a52_40%,#0d6d62_60%,#08483f_80%,#052e2a_100%)] px-6 py-7 shadow-[0_22px_48px_rgba(0,0,0,0.45),0_0_50px_rgba(53,201,184,0.12)] md:flex md:items-center md:justify-between md:gap-8 md:px-10">
			<!-- soft light spot top left -->
			<div class="pointer-events-none absolute -top-24 -left-20 h-64 w-96 rounded-full bg-[#5fd8ca]/20 blur-3xl"></div>

			<div class="relative">
				<h2 class="text-[24px] lg:text-[30px]">{m.welcome_title()}</h2>
				<p class="mt-2 max-w-[560px] text-[16px] leading-relaxed text-[#c5e8e2] lg:text-[18px]">
					{#if data.welcome === 'actor'}
						{m.welcome_actor_text()}
					{:else if data.welcome === 'maker'}
						{m.welcome_maker_text()}
					{:else}
						{m.welcome_guest_text()}
					{/if}
				</p>
			</div>

			<div class="relative mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
				{#if data.welcome === 'actor'}
					<a href="/my-photos" class={primaryBtn}>{m.welcome_actor_photos()}</a>
					<a href="/my-videos" class={glassBtn}>{m.welcome_actor_video()}</a>
				{:else if data.welcome === 'maker'}
					<a href="/films/new" class={primaryBtn}>{m.welcome_maker_btn()}</a>
				{:else}
					<a href="/foryoupage" class={primaryBtn}>{m.welcome_guest_btn()}</a>
					<a href="/actors" class={glassBtn}>{m.welcome_browse_actors()}</a>
				{/if}
			</div>
		</div>
	</section>
{/if}

<!-- ===== FEATURED ACTORS ===== -->
<section class="pt-8 pb-11">
	<div class="mx-auto max-w-[1124px] px-5 md:px-10 lg:px-16 xl:px-5">
		<h2 class="mb-3 text-[28px] md:text-[25px] lg:text-[38px]">{m.home_featured_actors()}</h2>
		<!-- scrolls sideways when there are more cards -->
		<div class="flex gap-4 overflow-x-auto pb-2">
			   			{#each data.actors as actor}
   				<ActorCard
   					name={actor.name}
   					age={actor.age}
   					status={actor.availability}
   					image={actor.avatar_url}
   					href="/user/{actor.username}"
   					class="flex-none basis-[230px] md:basis-[200px] lg:basis-[269px]"
   				/>
   			{:else}
   				<p class="text-[#8a8f8c]">{m.home_no_actors()}</p>
			{/each}
		</div>
	</div>
</section>