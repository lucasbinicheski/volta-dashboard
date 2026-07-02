import { apiFetch } from "@/lib/api/client";
import {
  businessSchema,
  createBusinessSchema,
  deletedResponseSchema,
  listBusinessesQuerySchema,
  paginatedResponseSchema,
  updateBusinessSchema,
} from "@/lib/api/schemas";
import type {
  CreateBusinessInput,
  ListBusinessesQuery,
  UpdateBusinessInput,
} from "./types";

const businessesResponseSchema = paginatedResponseSchema(businessSchema);

export const listBusinesses = (query: ListBusinessesQuery = {}) =>
  apiFetch("/businesses", {
    method: "GET",
    query: listBusinessesQuerySchema.parse(query),
    schema: businessesResponseSchema,
  });

export const getBusiness = (id: number) =>
  apiFetch(`/businesses/${id}`, {
    method: "GET",
    schema: businessSchema,
  });

export const createBusiness = (body: CreateBusinessInput) =>
  apiFetch("/businesses", {
    method: "POST",
    body: createBusinessSchema.parse(body),
    schema: businessSchema,
  });

export const updateBusiness = (id: number, body: UpdateBusinessInput) =>
  apiFetch(`/businesses/${id}`, {
    method: "PATCH",
    body: updateBusinessSchema.parse(body),
    schema: businessSchema,
  });

export const deleteBusiness = (id: number) =>
  apiFetch(`/businesses/${id}`, {
    method: "DELETE",
    schema: deletedResponseSchema,
  });
