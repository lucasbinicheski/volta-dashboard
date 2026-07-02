import { apiFetch } from "@/lib/api/client";
import {
  createCustomerEventSchema,
  customerEventDetailSchema,
  customerEventListItemSchema,
  customerEventSchema,
  deletedResponseSchema,
  listCustomerEventsQuerySchema,
  paginatedResponseSchema,
} from "@/lib/api/schemas";
import type {
  CreateCustomerEventInput,
  ListCustomerEventsQuery,
} from "./types";

const customerEventsResponseSchema = paginatedResponseSchema(
  customerEventListItemSchema,
);

export const createCustomerEvent = (body: CreateCustomerEventInput) =>
  apiFetch("/customer-events", {
    method: "POST",
    body: createCustomerEventSchema.parse(body),
    schema: customerEventSchema,
  });

export const listCustomerEvents = (query: ListCustomerEventsQuery) =>
  apiFetch("/customer-events", {
    method: "GET",
    query: listCustomerEventsQuerySchema.parse(query),
    schema: customerEventsResponseSchema,
  });

export const getCustomerEvent = (id: number) =>
  apiFetch(`/customer-events/${id}`, {
    method: "GET",
    schema: customerEventDetailSchema,
  });

export const deleteCustomerEvent = (id: number) =>
  apiFetch(`/customer-events/${id}`, {
    method: "DELETE",
    schema: deletedResponseSchema,
  });
