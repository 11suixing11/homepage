<script lang="ts">
	import { onMount } from "svelte";
	import { AUTO_MODE, DARK_MODE, LIGHT_MODE } from "@constants/constants";
	import { applyThemeToDocument, getDefaultHue, getHue, getStoredTheme, setHue, setTheme } from "@utils/setting-utils";
	import type { LIGHT_DARK_MODE } from "@/types/config";

	let { label }: { label: string } = $props();
	const options = [[LIGHT_MODE, "浅色"], [DARK_MODE, "深色"], [AUTO_MODE, "跟随系统"]] as const;
	let mode = $state<LIGHT_DARK_MODE>(AUTO_MODE);
	let hue = $state(0);
	let panel: HTMLDivElement;

	function choose(value: LIGHT_DARK_MODE) {
		mode = value;
		setTheme(mode);
		panel.hidePopover();
	}

	function recolor(value: number) {
		hue = value;
		setHue(value);
	}

	onMount(() => {
		mode = getStoredTheme();
		hue = getHue();
		const preference = matchMedia("(prefers-color-scheme: dark)");
		const sync = () => applyThemeToDocument(mode);
		const toggleLamp = (event: MouseEvent) => {
			if (event.target instanceof Element && event.target.closest("[data-desk-lamp]")) {
				choose(document.documentElement.classList.contains("dark") ? LIGHT_MODE : DARK_MODE);
			}
		};
		preference.addEventListener("change", sync);
		document.addEventListener("click", toggleLamp);
		return () => {
			preference.removeEventListener("change", sync);
			document.removeEventListener("click", toggleLamp);
		};
	});
</script>

<button id="scheme-switch" type="button" aria-label={label} title={label} popovertarget="scheme-panel">
	<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
		<g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
		<path class="moon" d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/>
	</svg>
</button>
<div id="scheme-panel" popover="auto" bind:this={panel}>
	<div class="choices">
		{#each options as [key, text]}
			<button type="button" aria-pressed={mode === key} onclick={() => choose(key)}>{text}</button>
		{/each}
	</div>
	<div class="palette">
		<label for="hue">主题色</label>
		<input id="hue" type="range" min="0" max="360" step="5" value={hue} oninput={(event) => recolor(event.currentTarget.valueAsNumber)} />
		<button type="button" onclick={() => recolor(getDefaultHue())}>重置</button>
	</div>
</div>

<style>
	#scheme-switch { width: 2.75rem; height: 2.75rem; display: grid; place-items: center; border-radius: .5rem; }
	#scheme-switch:hover { color: var(--primary); background: var(--site-hover); }
	.moon, :global(.dark) .sun { display: none; }
	:global(.dark) .moon { display: block; }
	#scheme-panel {
		position: absolute;
		inset: 4.15rem max(var(--gutter), (100% - var(--site-width)) / 2) auto auto;
		margin: 0;
		padding: .65rem;
		font-size: .875rem;
		background: var(--card-bg);
		color: var(--site-ink);
		border: 1px solid var(--site-border);
		border-radius: .75rem;
		box-shadow: 0 .7rem 2rem #191f3a1f;
	}
	.choices, .palette { display: flex; align-items: center; justify-content: space-between; }
	.choices button { padding: .55rem .75rem; border-radius: .4rem; }
	.choices button:hover, .choices button[aria-pressed="true"] { background: var(--site-hover); color: var(--primary); }
	.palette { gap: .8rem; margin-top: .6rem; border-top: 1px solid var(--site-border); padding: .6rem .45rem 0; font-size: .8rem; color: var(--site-muted); }
	.palette input { appearance: none; width: 7rem; height: .65rem; border-radius: .25rem; background: var(--color-selection-bar); accent-color: var(--primary); }
	.palette button { padding: .35rem 0; color: var(--primary); }
</style>
