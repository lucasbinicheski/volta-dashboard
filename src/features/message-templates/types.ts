import type { z } from "zod";
import type {
  createMessageTemplateSchema,
  listMessageTemplatesQuerySchema,
  messageTemplateSchema,
  updateMessageTemplateSchema,
} from "@/lib/api/schemas";

export type MessageTemplate = z.output<typeof messageTemplateSchema>;
export type CreateMessageTemplateInput = z.output<
  typeof createMessageTemplateSchema
>;
export type UpdateMessageTemplateInput = z.output<
  typeof updateMessageTemplateSchema
>;
export type ListMessageTemplatesQuery = z.output<
  typeof listMessageTemplatesQuerySchema
>;
