# ZortoJnr

An independent editorial publication built with Astro. Articles are written as
Markdown and rendered into static, SEO-ready pages.

## Run locally

```sh
npm install
npm run dev
```

Create and verify a production build with `npm run build`. Preview it locally
with `npm run preview`.

## Publishing an article

Add a Markdown file under `src/content/articles/`. Its filename provides a
stable collection ID; the frontmatter `slug` determines its public URL.

```yaml
---
title: "An essay title"
slug: "an-essay-title"
excerpt: "A short introduction for the article list and search previews."
category: "Philosophy & Ideas"
publishedAt: 2026-12-10
featured: false
seoTitle: "Optional search and social title"
seoDescription: "Optional search and social description"
# readingTime: 6
# coverImage: "/images/an-essay-title.jpg"
# coverImageAlt: "Description of the image"
# coverImageCaption: "Image caption or credit"
---

Write the essay in Markdown. Headings, paragraphs, quotations, links, images,
and captions are supported.
```

The required category must match an entry in `src/data/categories.ts`. Add new
subjects there; article cards, filters, counts, and routes are generated from
the content collection. Reading time is estimated at 220 words per minute and
can be overridden in frontmatter. Mark one article `featured: true` to choose
the homepage feature; if none is marked, the most recently published article is
featured automatically.
