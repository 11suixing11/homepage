<script lang="ts">
	import { onMount } from "svelte";
	import type { PostForList } from "../utils/content-utils";
	import { formatDateToYYYYMMDD } from "../utils/date-utils";
	import { getCategoryUrl, getPostUrlBySlug, getTagUrl, url } from "../utils/url-utils";

	let { sortedPosts }: { sortedPosts: PostForList[] } = $props();
	let params = $state(new URLSearchParams());

	const categories = $derived([...new Set(sortedPosts.flatMap(({ data }) => data.category ? [data.category] : []))]
		.sort((first, second) => first.localeCompare(second, "zh-CN")));
	const tags = $derived([...new Set(sortedPosts.flatMap(({ data }) => data.tags))]
		.sort((first, second) => first.localeCompare(second, "zh-CN")));
	const unclassified = $derived(sortedPosts.some(({ data }) => !data.category));
	const activeCategories = $derived(params.getAll("category"));
	const activeTags = $derived(params.getAll("tag"));
	const onlyUnclassified = $derived(params.has("uncategorized"));
	const filtered = $derived(activeCategories.length > 0 || activeTags.length > 0 || onlyUnclassified);

	const groups = $derived.by(() => {
		const postsByYear = new Map<string, PostForList[]>();
		for (const post of sortedPosts) {
			const { category, tags, published } = post.data;
			if (activeCategories.length && (!category || !activeCategories.includes(category))) continue;
			if (activeTags.length && !tags.some((tag) => activeTags.includes(tag))) continue;
			if (onlyUnclassified && category) continue;
			const year = formatDateToYYYYMMDD(published).slice(0, 4);
			const group = postsByYear.get(year);
			if (group) group.push(post);
			else postsByYear.set(year, [post]);
		}
		return [...postsByYear];
	});

	onMount(() => {
		const readFilters = () => { params = new URLSearchParams(window.location.search); };
		readFilters();
		document.addEventListener("swup:page:view", readFilters);
		window.addEventListener("popstate", readFilters);
		return () => {
			document.removeEventListener("swup:page:view", readFilters);
			window.removeEventListener("popstate", readFilters);
		};
	});
</script>

<div class="archive">
	<nav class="filter-links" aria-label="按分类查看文章">
		<a href={url("/archive/")} aria-current={!filtered ? "true" : undefined}>全部</a>
		{#each categories as category (category)}
			<a href={getCategoryUrl(category)} aria-current={activeCategories.includes(category) ? "true" : undefined}>{category}</a>
		{/each}
		{#if unclassified}
			<a href={getCategoryUrl(null)} aria-current={onlyUnclassified ? "true" : undefined}>未分类</a>
		{/if}
	</nav>

	{#if tags.length}
		<details class="tag-filter" open={activeTags.length > 0}>
			<summary>按标签查看</summary>
			<nav class="filter-links" aria-label="按标签查看文章">
				{#each tags as tag (tag)}
					<a href={getTagUrl(tag)} aria-current={activeTags.includes(tag) ? "true" : undefined}>{tag}</a>
				{/each}
			</nav>
		</details>
	{/if}

	{#each groups as [year, posts] (year)}
		<section aria-labelledby={`archive-${year}`} class="archive-year">
			<h2 id={`archive-${year}`}>{year}</h2>
			<ul class="archive-list">
				{#each posts as post (post.slug)}
					<li>
						<a class="archive-item" href={getPostUrlBySlug(post.slug)}>
							<time datetime={formatDateToYYYYMMDD(post.data.published)}>{formatDateToYYYYMMDD(post.data.published).slice(5)}</time>
							<h3>{post.data.title}</h3>
							<span>{post.data.category || "未分类"}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{:else}
		<p class="archive-empty" role="status">没有符合当前筛选条件的文章。</p>
	{/each}
</div>

<style>
	.filter-links { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem clamp(.8rem, 3vw, 1.65rem); }
	.filter-links a { padding: .3rem 0; border-bottom: 3px solid transparent; color: var(--site-muted); font-size: .9375rem; line-height: 1.5; }
	.filter-links a:hover { color: var(--primary); }
	.filter-links a[aria-current="true"] { border-color: var(--site-gold); color: var(--site-ink); font-weight: 700; }
	.tag-filter { margin-top: .85rem; color: var(--site-muted); font-size: .875rem; }
	.tag-filter summary { cursor: pointer; width: max-content; padding: 0.3rem 0; }
	.tag-filter nav { margin-top: 0.55rem; }
	.archive-year { display: grid; grid-template-columns: 7rem minmax(0, 1fr); margin-top: 2rem; border-top: 1px solid var(--site-border); }
	.archive-year h2 { padding: 1.15rem 0; font: 700 1.32rem/1.4 var(--site-mono); }
	.archive-list > li + li { border-top: 1px solid var(--site-border); }
	.archive-item { display: grid; grid-template-columns: 4rem minmax(0, 1fr) auto; align-items: baseline; gap: .5rem; padding: 1.25rem 0; }
	.archive-item:hover { color: var(--primary); }
	.archive-item time { font: .85rem/1.4 var(--site-mono); color: var(--site-muted); }
	.archive-item h3 { font-size: 1.075rem; font-weight: 500; line-height: 1.6; }
	.archive-item span { font-size: .875rem; color: var(--site-muted); }
	.archive-empty { padding: 2rem 0; color: var(--site-muted); }

	@media (max-width: 700px) {
		.archive-year { display: block; margin-top: 1.3rem; }
		.archive-year h2 { padding-bottom: .3rem; }
		.archive-item { grid-template-columns: 3.45rem minmax(0, 1fr); padding: 1rem 0; }
		.archive-item h3 { font-size: 1rem; }
		.archive-item span { display: none; }
		.filter-links a { font-size: .875rem; }
	}
</style>
