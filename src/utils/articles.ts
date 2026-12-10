import type { CollectionEntry } from "astro:content";

export type Article = CollectionEntry<"articles">;

export function sortArticles(articles: Article[]): Article[] {
	return [...articles].sort(
		(first, second) =>
			second.data.publishedAt.getTime() - first.data.publishedAt.getTime(),
	);
}

export function getArticleUrl(article: Article): string {
	return `/thoughts/${article.data.slug}/`;
}

export function getReadingTime(article: Article): number {
	if (article.data.readingTime) return article.data.readingTime;

	const words = article.body
		.replace(/!\[[^\]]*\]\([^)]*\)|\[[^\]]*\]\([^)]*\)/g, " ")
		.replace(/[`*_>#~-]/g, " ")
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;

	return Math.max(1, Math.ceil(words / 220));
}

export function formatDate(date: Date): string {
	return new Intl.DateTimeFormat("en", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(date);
}

export function categorySlug(category: string): string {
	return category
		.toLowerCase()
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}
