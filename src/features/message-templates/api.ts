import { apiFetch } from "@/lib/api/client";
import {
  createMessageTemplateSchema,
  deletedResponseSchema,
  listMessageTemplatesQuerySchema,
  messageTemplateSchema,
  paginatedResponseSchema,
  updateMessageTemplateSchema,
} from "@/lib/api/schemas";
import type {
  CreateMessageTemplateInput,
  ListMessageTemplatesQuery,
  UpdateMessageTemplateInput,
} from "./types";

const messageTemplatesResponseSchema =
  paginatedResponseSchema(messageTemplateSchema);

export const createMessageTemplate = (body: CreateMessageTemplateInput) =>
  apiFetch("/message-templates", {
    method: "POST",
    body: createMessageTemplateSchema.parse(body),
    schema: messageTemplateSchema,
  });

export const listMessageTemplates = (query: ListMessageTemplatesQuery) =>
  apiFetch("/message-templates", {
    method: "GET",
    query: listMessageTemplatesQuerySchema.parse(query),
    schema: messageTemplatesResponseSchema,
  });

export const getMessageTemplate = (id: number) =>
  apiFetch(`/message-templates/${id}`, {
    method: "GET",
    schema: messageTemplateSchema,
  });

export const updateMessageTemplate = (
  id: number,
  body: UpdateMessageTemplateInput,
) =>
  apiFetch(`/message-templates/${id}`, {
    method: "PATCH",
    body: updateMessageTemplateSchema.parse(body),
    schema: messageTemplateSchema,
  });

export const deleteMessageTemplate = (id: number) =>
  apiFetch(`/message-templates/${id}`, {
    method: "DELETE",
    schema: deletedResponseSchema,
  });
