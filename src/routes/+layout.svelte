<script>
  import { resolve } from '$app/paths';
  import { locales, localizeHref } from '$lib/paraglide/runtime.js';
  import './layout.css';
  import { page } from '$app/state';
  import Nav from '$lib/components/Nav.svelte';
  import Footer from '$lib/components/Footer.svelte';
  
  let { data, children } = $props();
  
  const noNavPages = ['/login', '/register'];
  let showNav = $derived(!noNavPages.includes(page.url.pathname));
</script>

<div class="flex min-h-screen flex-col bg-[#101413] font-['Segoe_UI',system-ui,sans-serif] text-[#f2f2f0]">
  {#if showNav}
    <Nav user={data.user} />
  {/if}
  
  <main class="flex-1">
    {@render children()}
  </main>
  
  {#if showNav}
    <Footer />
  {/if}
</div>

<div style="display:none">
  {#each locales as locale (locale)}
    <a href={resolve(localizeHref(page.url.pathname, { locale }))}>{locale}</a>
  {/each}
</div>

<style>
  :global(html, body) {
    margin: 0;
    background: #101413;
  }
  :global(*) {
    scrollbar-width: none;
  }
  :global(*::-webkit-scrollbar) {
    display: none;
  }
</style>