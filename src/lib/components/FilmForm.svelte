<script>
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import { m } from '$lib/paraglide/messages.js';

	let { form, initial = {}, submitLabel = m.common_save(), cancelHref = '/films' } = $props();

	// $derived: reacts when a failed submit returns values
	let start = $derived(form?.values ?? initial);


	let stage = $state(untrack(() => initial.stage ?? 'casting'));


	let fileInput = $state();
	let objectUrl = $state(null);
	let currentUrl = $state(untrack(() => initial.poster_url ?? ''));

	function onFile() {
		if (objectUrl) URL.revokeObjectURL(objectUrl);
		objectUrl = null;
		const file = fileInput?.files?.[0];
		if (file) objectUrl = URL.createObjectURL(file);
	}

	let preview = $derived(objectUrl ?? currentUrl);

	$effect(() => () => {
		if (objectUrl) URL.revokeObjectURL(objectUrl);
	});

	const inputClass =
		'w-full rounded-lg border border-white/10 bg-[#162322] px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-teal-400';
	const labelClass = 'mb-1 block text-[14px] text-[#c9cdca]';
	const hintClass = 'mt-1 text-[13px] text-[#8a8f8c]';
	const fileInputClass =
		'block w-full text-[14px] text-[#a9b0ab] file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#232825] file:px-4 file:py-2 file:text-[#f2f2f0] hover:file:bg-[#2e332f]';
</script>

<form method="POST" enctype="multipart/form-data" use:enhance class="mt-8 space-y-6">
	<div>
		<label for="title" class={labelClass}>{m.filmform_title()}</label>
		<input id="title" name="title" type="text" required maxlength="150" value={start.title ?? ''} class={inputClass} />
	</div>

	<div class="grid gap-6 sm:grid-cols-2">
		<div>
			<label for="year" class={labelClass}>{m.filmform_year()}</label>
			<input id="year" name="year" type="number" min="1900" max="2100" placeholder="2027" value={start.year ?? ''} class={inputClass} />
		</div>
		<div>
			<label for="stage" class={labelClass}>{m.filmform_stage()}</label>
			<select id="stage" name="stage" bind:value={stage} class={inputClass}>
				<option value="coming_soon">{m.stage_coming_soon_title()}</option>
				<option value="casting">{m.stage_casting_badge()}</option>
				<option value="in_production">{m.stage_in_production_title()}</option>
				<option value="released">{m.stage_released_title()}</option>
			</select>
		</div>
	</div>

	{#if stage === 'casting'}
		<div>
			<label for="casting_deadline" class={labelClass}>{m.filmform_deadline()}</label>
			<input id="casting_deadline" name="casting_deadline" type="date" required value={start.casting_deadline ?? ''} class={inputClass} />
			<p class={hintClass}>{m.filmform_deadline_hint()}</p>
		</div>

		<fieldset class="rounded-[12px] border border-teal-400/30 bg-[#101917] p-4">
			<legend class="px-1 text-[14px] font-medium text-teal-300">{m.filmform_requirements()}</legend>
			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="wanted_gender" class={labelClass}>{m.filmform_gender()}</label>
					<select id="wanted_gender" name="wanted_gender" class={inputClass}>
						<option value="any" selected={(start.wanted_gender ?? 'any') === 'any'}>{m.filmform_gender_any()}</option>
						<option value="male" selected={start.wanted_gender === 'male'}>{m.filmform_gender_male()}</option>
						<option value="female" selected={start.wanted_gender === 'female'}>{m.filmform_gender_female()}</option>
						<option value="diverse" selected={start.wanted_gender === 'diverse'}>{m.filmform_gender_diverse()}</option>
					</select>
				</div>
				<div>
					<label for="city" class={labelClass}>{m.filmform_city()}</label>
					<input id="city" name="city" type="text" maxlength="120" placeholder="Tirana" value={start.city ?? ''} class={inputClass} />
				</div>
				<div>
					<label for="wanted_age_min" class={labelClass}>{m.filmform_age_min()}</label>
					<input id="wanted_age_min" name="wanted_age_min" type="number" min="0" max="120" placeholder="25" value={start.wanted_age_min ?? ''} class={inputClass} />
				</div>
				<div>
					<label for="wanted_age_max" class={labelClass}>{m.filmform_age_max()}</label>
					<input id="wanted_age_max" name="wanted_age_max" type="number" min="0" max="120" placeholder="40" value={start.wanted_age_max ?? ''} class={inputClass} />
				</div>
			</div>
			<p class={hintClass}>{m.filmform_requirements_hint()}</p>
		</fieldset>
	{/if}

	<div>
		<label for="description" class={labelClass}>{m.filmform_description()}</label>
		<textarea id="description" name="description" rows="6" maxlength="3000" placeholder={m.filmform_description_ph()} class={inputClass}>{start.description ?? ''}</textarea>
	</div>

	<div>
		<label for="poster" class={labelClass}>{m.filmform_poster()}</label>
		<div class="flex flex-col gap-3 sm:flex-row sm:items-start">
			{#if preview}
				<img src={preview} alt="Poster" class="h-[150px] w-[100px] shrink-0 rounded-lg border border-white/10 object-cover" />
			{/if}
			<div class="flex min-w-0 flex-1 flex-col gap-2">
				<input id="poster" name="poster" type="file" accept="image/jpeg,image/png,image/webp" bind:this={fileInput} onchange={onFile} class={fileInputClass} />
				{#if initial.poster_url}
					<label class="flex cursor-pointer items-center gap-2 text-[13px] text-[#8a8f8c]">
						<input type="checkbox" name="removePoster" value="yes" class="accent-[#35c9b8]" />
						Remove the current poster
					</label>
				{/if}
				<input id="poster_url" name="poster_url" type="text" maxlength="500" placeholder={m.filmform_poster_ph()} bind:value={currentUrl} class={inputClass} />
				<p class={hintClass}>Pick a file to upload, or paste a link — a chosen file wins.</p>
			</div>
		</div>
	</div>

	<div>
		<label for="trailer_url" class={labelClass}>{m.filmform_trailer()}</label>
		<input id="trailer_url" name="trailer_url" type="text" maxlength="500" placeholder="https://www.youtube.com/watch?v=..." value={start.trailer_url ?? ''} class={inputClass} />
	</div>

	{#if form?.error}
		<p role="alert" class="rounded-lg border border-red-400/40 bg-red-400/10 px-4 py-3 text-red-300">{form.error}</p>
	{/if}

	<div class="flex gap-3">
		<button type="submit" class="rounded-lg bg-teal-400 px-6 py-3 font-medium text-[#032624] transition hover:bg-teal-300">{submitLabel}</button>
		<a href={cancelHref} class="rounded-lg border border-white/20 px-6 py-3 text-[#e4e6e4] transition hover:border-white/40">{m.common_cancel()}</a>
	</div>
</form>