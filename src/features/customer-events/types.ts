import type { z } from "zod";
import type {
  createCustomerEventSchema,
  customerEventDetailSchema,
  customerEventListItemSchema,
  customerEventSchema,
  listCustomerEventsQuerySchema,
} from "@/lib/api/schemas";

export type CustomerEvent = z.output<typeof customerEventSchema>;
export type CustomerEventListItem = z.output<typeof customerEventListItemSchema>;
export type CustomerEventDetail = z.output<typeof customerEventDetailSchema>;
export type CreateCustomerEventInput = z.output<
  typeof createCustomerEventSchema
>;
export type ListCustomerEventsQuery = z.output<
  typeof listCustomerEventsQuerySchema
>;
