import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { categoryNames } from "./data/categories";

const articles = defineCollection({
	loader: glob({ base: "./src/content/articles", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string().min(1),
		slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
		excerpt: z.string().min(1),
		category: z.enum(categoryNames),
		publishedAt: z.coerce.date(),
		readingTime: z.number().int().positive().optional(),
		featuredQuote: z.string().min(1).optional(),
		coverImage: z.string().optional(),
		coverImageAlt: z.string().optional(),
		coverImageCaption: z.string().optional(),
		featured: z.boolean().default(false),
		locked: z.boolean().default(false),
		lockedMessage: z.string().optional(),
		seoTitle: z.string().optional(),
		seoDescription: z.string().optional(),
	}),
});

export const collections = { articles };
