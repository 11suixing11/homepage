<script lang="ts">
	import { onMount } from "svelte";
	let { src }: { src: string } = $props();

	const inks = [
		{ name: "杏黄", color: "#ffcf78" },
		{ name: "薄荷绿", color: "#74e0d6" },
		{ name: "浅紫", color: "#b5aeff" },
	];
	let ready = $state(false);
	let picture: HTMLImageElement;
	let dialog: HTMLDialogElement;
	let canvas: HTMLCanvasElement;
	let ink = $state(inks[0].color);
	let width = $state(5);
	let history = $state.raw<ImageData[]>([]);
	let pointer: number | null = null;
	let initialized = false;
	onMount(() => {
		if (picture.complete && picture.naturalWidth) ready = true;
		else picture.addEventListener("load", () => { ready = true; }, { once: true });
	});

	function snapshot(context: CanvasRenderingContext2D) {
		history = [...history.slice(-15), context.getImageData(0, 0, canvas.width, canvas.height)];
	}

	function reset(tree: boolean) {
		const context = canvas.getContext("2d");
		if (!context) return;
		if (initialized) snapshot(context);
		context.fillStyle = "#182646";
		context.fillRect(0, 0, canvas.width, canvas.height);
		if (tree) context.drawImage(picture, 198 * 3, 22 * 3, 131 * 3, 68 * 3, 0, 0, canvas.width, canvas.height);
		initialized = true;
	}

	function undo() {
		const previous = history.at(-1);
		if (!previous) return;
		canvas.getContext("2d")?.putImageData(previous, 0, 0);
		history = history.slice(0, -1);
	}

	function draw(event: PointerEvent) {
		const context = canvas.getContext("2d");
		if (!context || !event.isPrimary) return;
		const rect = canvas.getBoundingClientRect();
		const left = (event.clientX - rect.left) * canvas.width / rect.width;
		const top = (event.clientY - rect.top) * canvas.height / rect.height;
		if (event.type === "pointerdown" && event.button === 0) {
			pointer = event.pointerId;
			canvas.setPointerCapture(pointer);
			snapshot(context);
			context.strokeStyle = ink;
			context.lineWidth = width;
			context.lineCap = "round";
			context.beginPath();
			context.moveTo(left, top);
		}
		if (pointer !== event.pointerId) return;
		context.lineTo(left, top);
		context.stroke();
		context.beginPath();
		context.moveTo(left, top);
	}

	function save() {
		const download = document.createElement("a");
		download.download = "after-class.png";
		download.href = canvas.toDataURL();
		download.click();
	}
</script>

<div class="desk" id="benchmark">
	<img bind:this={picture} {src} width="1344" height="408" alt="晚自习的书桌，屏幕上画着一棵二叉树，橘猫趴在书上打盹。" fetchpriority="high" />
	{#if ready}
		<button class="monitor" type="button" aria-haspopup="dialog" onclick={() => { if (!initialized) reset(true); dialog.showModal(); }}>
			<span>打开画板</span>
		</button>
		<button class="lamp" type="button" data-desk-lamp><span>切换明暗</span></button>
	{/if}
</div>

<dialog bind:this={dialog} aria-labelledby="sketch-title">
	<header>
		<h2 id="sketch-title">给这棵树添个叶子？</h2>
		<button type="button" aria-label="关闭画板" onclick={() => dialog.close()}>×</button>
	</header>
	<canvas width="1048" height="544" bind:this={canvas} aria-label="用鼠标或手指画画" onpointerdown={draw} onpointermove={draw} onpointerup={draw} onlostpointercapture={() => { pointer = null; }}></canvas>
	<div class="tools">
		<div class="pens">
			{#each inks as pen}
				<button class="swatch" type="button" aria-label={pen.name} aria-pressed={ink === pen.color} style:--ink={pen.color} onclick={() => { ink = pen.color; }}></button>
			{/each}
			<select aria-label="笔宽" bind:value={width}>
				<option value={3}>细</option><option value={5}>中</option><option value={10}>粗</option>
			</select>
		</div>
		<button type="button" onclick={undo} disabled={!history.length}>撤销</button>
		<button type="button" onclick={() => reset(false)}>清空</button>
		<button type="button" onclick={() => reset(true)}>原图</button>
		<button type="button" class="save" onclick={save}>存为 PNG</button>
	</div>
	<p>离开首页后画板会清空，记得先保存。</p>
</dialog>

<style>
	.desk { position: relative; border-radius: .8rem; overflow: hidden; background: #29284e; }
	.desk img { width: 100%; height: auto; display: block; }
	.desk button { position: absolute; display: grid; place-items: center; border-radius: .25rem; }
	.desk button:focus-visible { outline: 2px dashed #ffe2a8; }
	.monitor { inset: 10% 25% 27% 43%; cursor: crosshair; }
	.lamp { inset: 10% 3% 20% 77%; }
	.desk span { padding: .4rem .7rem; opacity: 0; background: #1d1a36eb; color: #fff3ce; border: 2px solid #ffe2a8; font-size: clamp(.7rem, 2vw, .9rem); }
	.desk button:focus-visible span { opacity: 1; }
	@media (hover: hover) { .desk button:hover span { opacity: 1; } }
	dialog { width: min(44rem, 94vw); padding: 1rem; margin: auto; background: var(--card-bg); color: var(--site-ink); border-radius: 1rem; }
	dialog::backdrop { background: #10142dab; }
	header, .tools, .pens { display: flex; align-items: center; justify-content: space-between; gap: .25rem; }
	header { margin-bottom: .65rem; }
	header h2 { font-size: 1.0625rem; font-weight: 700; }
	header button { font-size: 1.5rem; }
	canvas { display: block; width: 100%; height: auto; touch-action: none; cursor: crosshair; border-radius: .45rem; }
	.tools { flex-wrap: wrap; font-size: .875rem; margin-block: .75rem .4rem; }
	.pens { margin-right: auto; }
	dialog button, select { min-height: 2.4rem; min-width: 2.3rem; padding: .3rem .55rem; border-radius: .4rem; }
	dialog button:disabled { opacity: .5; cursor: default; }
	dialog button:enabled:hover, select, .save { background: var(--site-hover); color: var(--primary); }
	.swatch::before { display: block; content: ""; width: 1.2rem; height: 1.2rem; border-radius: 50%; background: var(--ink); }
	.swatch[aria-pressed="true"]::before { outline: 2px solid var(--site-ink); outline-offset: 2px; }
	p { font-size: .8rem; color: var(--site-muted); }
	@media (max-width: 540px) {
		.desk { border-radius: .5rem; }
		.pens { width: 100%; justify-content: start; margin-bottom: .2rem; }
		.desk span { padding: .2rem; }
	}
</style>
