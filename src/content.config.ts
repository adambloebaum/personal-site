import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectAreas } from './lib/catalog';

const blogs = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blogs' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    readTime: z.string(),
    ogImage: z.string(),
  }),
});

const works = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    short: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tools: z.string().optional(),
    topics: z.array(z.string()).default([]),
    methods: z.array(z.string()).default([]),
    features: z.array(z.string()).default([]),
    resources: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    relatedWork: z.array(z.string()).default([]),
    relatedWriting: z.array(z.string()).default([]),
    venue: z.string(),
    sample: z.array(z.string()).default([]),
    image: z.string().optional(),
    figureCaption: z.string().optional(),
    url: z.string().optional(),
    pdfUrl: z.string().optional(),
    demo: z.enum(['rink', 'blackjack', 'pitwall']).optional(),
  }).and(z.discriminatedUnion('type', [
    z.object({
      type: z.literal('publication'),
      area: z.string().min(1),
      status: z.enum(['Preprint', 'Accepted', 'Peer-reviewed']),
      authors: z.array(z.string().min(1)).min(1),
      doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
    }),
    z.object({
      type: z.literal('patent'),
      area: z.string().min(1),
      status: z.enum(['Published application', 'Granted patent']),
      inventors: z.array(z.string().min(1)).min(1),
    }),
    z.object({
      type: z.literal('project'),
      area: z.enum(projectAreas),
      name: z.string().min(1),
    }),
  ])),
});

export const collections = { blogs, works };
