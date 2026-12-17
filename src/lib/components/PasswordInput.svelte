<script>
	// Password field with an eye button.
	// The password is only visible WHILE the button is held down.
	let { value = $bindable(''), placeholder = '', autocomplete = 'current-password' } = $props();

	let visible = $state(false);

	function show(e) {
		e.preventDefault(); // keeps the cursor in the input
		visible = true;
	}

	function hide() {
		visible = false;
	}

	// keyboard users: hold Space or Enter on the button
	function keyDown(e) {
		if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			visible = true;
		}
	}
</script>

<div class="relative">
	<input
		name="password"
		type={visible ? 'text' : 'password'}
		bind:value
		required
		{placeholder}
		{autocomplete}
		class="w-full rounded-lg border border-white/10 bg-[#162322] py-3 pr-12 pl-4 text-white outline-none transition placeholder:text-gray-400 focus:border-teal-400"
	/>

	<button
		type="button"
		aria-label="Hold to show password"
		onpointerdown={show}
		onpointerup={hide}
		onpointerleave={hide}
		onpointercancel={hide}
		onkeydown={keyDown}
		onkeyup={hide}
		onblur={hide}
		oncontextmenu={(e) => e.preventDefault()}
		class="absolute inset-y-0 right-0 flex w-12 cursor-pointer touch-none items-center justify-center select-none transition-colors hover:text-teal-400 {visible ? 'text-teal-400' : 'text-gray-400'}"
	>
		{#if visible}
			<!-- open eye -->
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
		{:else}
			<!-- crossed eye -->
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7c2 0 3.7.6 5.1 1.5M22 12s-3.5 7-10 7c-2 0-3.7-.6-5.1-1.5" /><path d="M3 3l18 18" /></svg>
		{/if}
	</button>
</div>