import { z } from "zod";

export const snippetFormSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  language: z.string().min(2),
  topics: z.string().optional(),
  code: z.string().min(10),
  tagIds: z.array(z.string()).default([]),
  isPublic: z.boolean().default(true),
});

export type SnippetFormValues = z.infer<typeof snippetFormSchema>;

export const signUpSchema = z.object({
  name: z.string().min(2),
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
});

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
