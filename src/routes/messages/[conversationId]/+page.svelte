<script>
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { onMount, untrack } from 'svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { getLocale } from '$lib/paraglide/runtime.js';

	let { data, form } = $props();

	function formatTime(dateStr) {
		return new Date(dateStr).toLocaleString(getLocale(), {
			day: 'numeric',
			month: 'short',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	const statusLabel = {
		pending: m.application_pending(),
		accepted: m.chat_accepted(),
		declined: m.chat_declined()
	};

	const statusClass = {
		pending: 'border-white/15 text-[#c9cdca]',
		accepted: 'border-teal-400 bg-teal-400/15 text-teal-300',
		declined: 'border-red-400/60 bg-red-400/10 text-red-300'
	};

	// ---- smart auto-scroll: never yank the reader back down ----
	let chatBox = $state();
	let atBottom = $state(true);
	let unseen = $state(0);
	let booted = false;
	let prevCount = 0;

	function onChatScroll() {
		if (!chatBox) return;
		const near = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 80;
		atBottom = near;
		if (near) unseen = 0;
	}

	function jumpToLatest() {
		if (!chatBox) return;
		chatBox.scrollTop = chatBox.scrollHeight;
		unseen = 0;
		atBottom = true;
	}

	$effect(() => {
		const count = data.messages.length;
		if (!chatBox) return;

		// first render: start at the newest message
		if (!booted) {
			chatBox.scrollTop = chatBox.scrollHeight;
			booted = true;
			prevCount = count;
			return;
		}

		if (count !== prevCount) {
			const added = count - prevCount;
			prevCount = count;
			if (untrack(() => atBottom)) {
				chatBox.scrollTop = chatBox.scrollHeight;
			} else if (added > 0) {
				unseen += added;
			}
		}
	});

	// poll for new messages every 3 s while the tab is visible
	onMount(() => {
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible') invalidateAll();
		}, 3000);
		return () => clearInterval(timer);
	});
</script>

<!-- Accept / Decline buttons: only the recipient sees them, only while pending -->
{#snippet respondButtons(msg)}
	{#if msg.status === 'pending' && msg.recipient_id === data.currentUserId}
		<div class="mt-3 flex gap-2">
			<form method="POST" action="?/accept" use:enhance>
				<input type="hidden" name="message_id" value={msg.id} />
				<button
					type="submit"
					class="rounded-lg bg-teal-400 px-4 py-2 text-[14px] font-medium text-[#032624] hover:bg-teal-300"
				>
					{m.chat_accept()}
				</button>
			</form>
			<form method="POST" action="?/decline" use:enhance>
				<input type="hidden" name="message_id" value={msg.id} />
				<button
					type="submit"
					class="rounded-lg border border-white/20 px-4 py-2 text-[14px] text-[#e4e6e4] hover:border-red-400 hover:text-red-300"
				>
					{m.chat_decline()}
				</button>
			</form>
		</div>
	{:else if msg.status === 'pending' && msg.sender_id === data.currentUserId}
		<p class="mt-3 text-[13px] text-[#8a8f8c]">{m.chat_waiting()}</p>
	{/if}
{/snippet}

<svelte:head>
	<title>{data.conversation.other_name} | HD Studios</title>
</svelte:head>

<div class="mx-auto flex h-[calc(100vh-120px)] max-w-[800px] flex-col px-5 py-6 text-[#f2f2f0] md:px-10">
	<a href="/messages" class="text-[14px] text-[#35c9b8] hover:underline">{m.chat_back()}</a>
	<h1 class="mt-3 text-[26px]">{data.conversation.other_name}</h1>

	<div class="relative mt-5 min-h-0 flex-1 overflow-hidden rounded-[15px] border border-[#2a302d] bg-[#1b201d]">
		<div bind:this={chatBox} onscroll={onChatScroll} class="themed-scroll h-full overflow-y-auto p-5">
			{#if data.messages.length === 0}
				<p class="text-[#8a8f8c]">{m.chat_empty()}</p>
			{:else}
				<div class="flex flex-col gap-3">
					{#each data.messages as msg (msg.id)}
						<div class={msg.sender_id === data.currentUserId ? 'ml-auto max-w-[70%]' : 'mr-auto max-w-[70%]'}>
							{#if msg.type === 'application'}
								<!-- Application card: film, actor, compatibility score and the message -->
								<div class="rounded-[15px] border border-teal-400/40 bg-[#162322] p-4">
									<div class="flex items-center justify-between gap-3">
										<p class="text-[12px] uppercase tracking-wide text-teal-300">{m.chat_application()}</p>
										{#if msg.status}
											<span class="rounded-full border px-2 py-0.5 text-[11px] {statusClass[msg.status]}">
												{statusLabel[msg.status]}
											</span>
										{/if}
									</div>

									<p class="mt-1 text-[17px] font-medium">{msg.film_title ?? msg.job_title ?? msg.subject}</p>

									<div class="mt-3 flex items-center gap-3">
										{#if msg.sender_avatar}
											<img src={msg.sender_avatar} alt="" class="h-11 w-11 rounded-full object-cover" />
										{:else}
											<div class="flex h-11 w-11 items-center justify-center rounded-full bg-teal-900 text-teal-200">
												{msg.sender_name?.[0] ?? '?'}
											</div>
										{/if}
										<div class="min-w-0">
											<a href="/user/{msg.sender_username}" class="font-medium text-[#35c9b8] hover:underline">
												{msg.sender_name}
											</a>
											<p class="text-[13px] text-[#8a8f8c]">
												@{msg.sender_username}{msg.sender_city ? ` · ${msg.sender_city}` : ''}
											</p>
										</div>
									</div>

									<!-- Compatibility score + breakdown, inside the card -->
									{#if msg.compatibilityScore && msg.recipient_id === data.currentUserId}
										{@const cs = msg.compatibilityScore}
										<div class="mt-4 rounded-[12px] border border-white/10 bg-[#101917] p-3">
											<div class="flex items-center justify-between gap-3">
												<p class="text-[12px] uppercase tracking-wide text-[#8a8f8c]">Compatibility</p>
												<span
													class="rounded-full px-2.5 py-0.5 text-[12px] font-bold {cs.score >= 80
														? 'bg-green-500/15 text-green-300'
														: cs.score >= 50
															? 'bg-amber-500/15 text-amber-300'
															: 'bg-red-500/15 text-red-300'}"
												>
													{cs.score}% match
												</span>
											</div>

											<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
												<div
													class="h-full rounded-full transition-all duration-500 {cs.score >= 80
														? 'bg-green-400'
														: cs.score >= 50
															? 'bg-amber-400'
															: 'bg-red-400'}"
													style="width:{cs.score}%"
												></div>
											</div>

											<ul class="mt-3 flex flex-col gap-1.5">
												{#each cs.breakdown as item}
													<li class="flex items-start gap-2 text-[12px]">
														<span
															class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full {item.status === 'match'
																? 'bg-green-500/20 text-green-300'
																: item.status === 'partial'
																	? 'bg-amber-500/20 text-amber-300'
																	: 'bg-red-500/20 text-red-300'}"
														>
															{#if item.status === 'match'}✓{:else if item.status === 'partial'}~{:else}✕{/if}
														</span>
														<span class="shrink-0 text-[#c9cdca]">{item.label}:</span>
														<span class="text-[#8a8f8c]">{item.detail}</span>
													</li>
												{/each}
											</ul>
										</div>
									{/if}

									{#if msg.body}
										<p class="mt-3 whitespace-pre-line text-[15px] text-[#e4e6e4]">{msg.body}</p>
									{/if}

									<a
										href="/user/{msg.sender_username}"
										class="mt-4 inline-block rounded-lg bg-teal-400 px-4 py-2 text-[14px] font-medium text-[#032624] hover:bg-teal-300"
									>
										{m.chat_view_profile()}
									</a>

									{@render respondButtons(msg)}

									{#if msg.status === 'accepted'}
										<p class="mt-4 rounded-lg border border-teal-400/50 bg-teal-400/10 px-3 py-2 text-[14px] font-medium text-teal-300">
											{m.chat_accepted()}
										</p>
									{:else if msg.status === 'declined'}
										<p class="mt-4 rounded-lg border border-red-400/50 bg-red-400/10 px-3 py-2 text-[14px] font-medium text-red-300">
											{m.chat_declined()}
										</p>
									{/if}
								</div>
							{:else if msg.type === 'notice'}
								<div
									class="rounded-[15px] border px-4 py-2 text-[14px] {msg.body.includes('declined')
										? 'border-red-400/40 bg-red-400/10 text-red-300'
										: 'border-teal-400/40 bg-teal-400/10 text-teal-300'}"
								>
									{msg.body}
								</div>
							{:else}
								<div
									class="rounded-[15px] px-4 py-2 {msg.sender_id === data.currentUserId
										? 'bg-teal-400 text-black'
										: 'bg-[#2a302d] text-white'}"
								>
									{msg.body}
								</div>
								{#if msg.type === 'invitation' && msg.status}
									<p class="mt-1 text-[12px] text-[#8a8f8c]">{m.chat_invitation({ status: statusLabel[msg.status] })}</p>
									{@render respondButtons(msg)}
								{/if}
							{/if}
							<p class="mt-1 text-[11px] text-[#5f655f]">{formatTime(msg.created_at)}</p>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- jump-to-latest pill: only when the reader scrolled up -->
		{#if !atBottom}
			<button
				type="button"
				onclick={jumpToLatest}
				class="absolute bottom-3 left-1/2 -translate-x-1/2 cursor-pointer rounded-full border border-teal-400/50 bg-[#0f2523]/95 px-4 py-1.5 text-[12px] font-medium text-teal-300 shadow-lg backdrop-blur transition hover:bg-[#162322]"
			>
				{unseen > 0 ? `${unseen} new message${unseen > 1 ? 's' : ''} ↓` : 'Jump to latest ↓'}
			</button>
		{/if}
	</div>

	{#if form?.error}
		<p class="mt-2 text-sm text-red-400">{form.error}</p>
	{/if}

	<form	
		method="POST"
		action="?/send"
		use:enhance={() => {
			return async ({ update }) => {
				await update();
				jumpToLatest();
			};
		}}
		class="mt-4 flex gap-3"
	>
		<input
			name="body"
			type="text"
			required
			placeholder={m.chat_input_ph()}
			class="flex-1 rounded-lg border border-white/10 bg-[#162322] px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-teal-400"
		/>
		<button
			type="submit"
			class="rounded-lg bg-teal-400 px-5 py-3 font-medium text-black transition hover:bg-teal-300"
		>
			{m.common_send()}
		</button>
	</form>
</div>

<style>
	.themed-scroll {
		scrollbar-width: thin;
		scrollbar-color: #2e332f #141917;
	}
	.themed-scroll::-webkit-scrollbar {
		display: block;
		width: 8px;
	}
	.themed-scroll::-webkit-scrollbar-track {
		background: #141917;
	}
	.themed-scroll::-webkit-scrollbar-thumb {
		background: #2e332f;
		border-radius: 8px;
	}
	.themed-scroll::-webkit-scrollbar-thumb:hover {
		background: #35c9b8;
	}
</style>