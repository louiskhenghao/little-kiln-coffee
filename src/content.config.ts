import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One collection per file in src/content/; each file carries its own `sample` mark.
const one = <S extends z.ZodRawShape>(pattern: string, shape: S) =>
  defineCollection({
    loader: glob({ pattern, base: './src/content' }),
    schema: z.strictObject({ sample: z.boolean().default(false), ...shape }),
  });

const text = z.string().min(1);

export const collections = {
  story: one('story.md', { headline: text, intro: text, title: text }),
  beans: one('beans.yaml', {
    season: text,
    beans: z
      .array(
        z.strictObject({
          name: text,
          origin: text,
          producer: text,
          process: text,
          roast: z.enum(['light', 'medium', 'dark']),
          notes: z.array(text).min(1),
          price: z.number().positive(),
          bagGrams: z.number().int().positive(),
        }),
      )
      .min(1),
  }),
  menu: one('menu.yaml', {
    groups: z
      .array(
        z.strictObject({
          name: text,
          items: z
            .array(
              z.strictObject({
                name: text,
                description: text.optional(),
                price: z.number().nonnegative(),
              }),
            )
            .min(1),
        }),
      )
      .min(1),
  }),
  visit: one('visit.yaml', {
    address: z.strictObject({ street: text, city: text, region: text, postcode: text }),
    hours: z.array(z.strictObject({ days: text, hours: text })).min(1),
    phone: text,
    email: z.email(),
  }),
};
