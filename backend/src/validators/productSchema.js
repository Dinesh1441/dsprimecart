import { z } from "zod"

export const productCreateSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, hyphens"),
  shortdes: z.string().optional().default(""),
  longdes: z.string().optional().default(""),
  stock: z.coerce.number().int().min(0).default(0),
  mrp: z.coerce.number().min(0).optional().nullable(),
  price: z.coerce.number().positive("Price must be > 0"),
  hasVariant: z.boolean().optional().default(false),
  categoryIds: z.array(z.string()).min(1, "Select at least one category"),
  subcategoryIds: z.array(z.string()).optional().default([]),
  linkProductIds: z.array(z.string()).optional().default([]),
  image: z.string().optional().default(""),
  multiImage: z.array(z.string()).optional().default([]),
  metaTitle: z.string().max(60).optional().default(""),
  metaDescription: z.string().max(160).optional().default(""),
  metaTags: z.string().optional().default(""),
  amazonLink: z.string().optional().default(""),
  flipkartLink: z.string().optional().default(""),
  meeshoLink: z.string().optional().default(""),
})

export const productUpdateSchema = productCreateSchema.partial()