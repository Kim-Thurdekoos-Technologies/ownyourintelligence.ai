import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { listAuthorSlugs } from './lib/authors.ts';

const validAuthorSlugs = new Set(listAuthorSlugs());

const authorSlugSchema = z.string().refine((slug) => validAuthorSlugs.has(slug), {
  message: 'Author slug must match an entry in src/data/authors.json.',
});

const httpsUrlSchema = z.url().refine((value) => value.startsWith('https://'), {
  message: 'External links must use https://.',
});

const essays = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/essays' }),
  schema: z.object({
    title: z.string().min(3),
    description: z.string().min(10).max(240),
    author: authorSlugSchema,
    publishedDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string().min(1)).default([]),
    draft: z.boolean().default(false),
  }),
});

const papers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string().min(3),
    summary: z.string().min(10).max(320),
    authors: z.array(authorSlugSchema).min(1),
    publishedDate: z.coerce.date(),
    status: z.enum(['Published', 'Working Draft', 'Archived']).default('Published'),
    externalUrl: httpsUrlSchema,
    repoUrl: httpsUrlSchema.optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { essays, papers };
