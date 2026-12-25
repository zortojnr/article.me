const badges = document.querySelectorAll<HTMLElement>(
	"[data-article-read-count]",
);
const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

function markUnavailable(badge: HTMLElement): void {
	badge.dataset.countState = "unavailable";
	badge.setAttribute("aria-label", "Reader count unavailable");
	badge.title = "Reader count unavailable";
}

function showCount(badge: HTMLElement, count: number): void {
	const value = badge.querySelector<HTMLElement>("[data-read-value]");

	if (!value) {
		console.error("Reader count badge is missing its value element.");
		markUnavailable(badge);
		return;
	}

	const formattedCount = new Intl.NumberFormat("en").format(count);
	value.textContent = formattedCount;
	badge.dataset.countState = "loaded";
	badge.setAttribute(
		"aria-label",
		`${formattedCount} estimated ${count === 1 ? "reader" : "readers"}`,
	);
	badge.title = `${formattedCount} estimated ${count === 1 ? "reader" : "readers"}`;
}

async function fetchArticleReads(slug: string): Promise<number> {
	const storageKey = `zortojnr:article-read:${slug}`;
	const today = new Date().toISOString().slice(0, 10);
	const alreadyCounted = localStorage.getItem(storageKey) === today;
	const functionName = alreadyCounted
		? "get_article_read_count"
		: "record_article_read";
	const response = await fetch(
		`${supabaseUrl}/rest/v1/rpc/${functionName}`,
		{
			method: "POST",
			headers: {
				apikey: supabaseAnonKey ?? "",
				Authorization: `Bearer ${supabaseAnonKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ p_article_slug: slug }),
		},
	);

	if (!response.ok) {
		const details = await response.text();
		throw new Error(
			`Reader count request failed (${response.status}): ${details}`,
		);
	}

	const count: unknown = await response.json();
	if (
		typeof count !== "number" ||
		!Number.isSafeInteger(count) ||
		count < 0
	) {
		throw new Error("Reader count response was not a valid non-negative integer.");
	}

	if (!alreadyCounted) localStorage.setItem(storageKey, today);
	return count;
}

if (badges.length > 0) {
	if (!supabaseUrl || !supabaseAnonKey) {
		console.error(
			"Reader counts need PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY.",
		);
		badges.forEach(markUnavailable);
	} else {
		const requests = new Map<string, Promise<number>>();

		badges.forEach((badge) => {
			const slug = badge.dataset.articleSlug;
			if (!slug) {
				console.error("Reader count badge is missing its article slug.");
				markUnavailable(badge);
				return;
			}

			let request = requests.get(slug);
			if (!request) {
				request = fetchArticleReads(slug).catch((error: unknown) => {
					console.error(`Unable to load reader count for "${slug}".`, error);
					throw error;
				});
				requests.set(slug, request);
			}

			void request
				.then((count) => showCount(badge, count))
				.catch(() => markUnavailable(badge));
		});
	}
}
