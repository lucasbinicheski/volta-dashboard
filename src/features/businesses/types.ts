import type { z } from "zod";
import type {
  businessSchema,
  createBusinessSchema,
  listBusinessesQuerySchema,
  updateBusinessSchema,
} from "@/lib/api/schemas";

export type Business = z.output<typeof businessSchema>;
export type CreateBusinessInput = z.output<typeof createBusinessSchema>;
export type UpdateBusinessInput = z.output<typeof updateBusinessSchema>;
export type ListBusinessesQuery = z.output<typeof listBusinessesQuerySchema>;
