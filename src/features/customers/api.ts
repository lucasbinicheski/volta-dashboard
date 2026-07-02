import { apiFetch, apiFormDataFetch } from "@/lib/api/client";
import {
  createCustomerSchema,
  customerSchema,
  deletedResponseSchema,
  importCustomersResponseSchema,
  listBirthdayMonthCustomersQuerySchema,
  listCustomersQuerySchema,
  listInactiveCustomersQuerySchema,
  listVipCustomersQuerySchema,
  paginatedResponseSchema,
  updateCustomerSchema,
} from "@/lib/api/schemas";
import type {
  CreateCustomerInput,
  ListBirthdayMonthCustomersQuery,
  ListCustomersQuery,
  ListInactiveCustomersQuery,
  ListVipCustomersQuery,
  UpdateCustomerInput,
} from "./types";

const customersResponseSchema = paginatedResponseSchema(customerSchema);

export const listCustomers = (query: ListCustomersQuery) =>
  apiFetch("/customers", {
    method: "GET",
    query: listCustomersQuerySchema.parse(query),
    schema: customersResponseSchema,
  });

export const listInactiveCustomers = (query: ListInactiveCustomersQuery) =>
  apiFetch("/customers/segments/inactive", {
    method: "GET",
    query: listInactiveCustomersQuerySchema.parse(query),
    schema: customersResponseSchema,
  });

export const listBirthdayMonthCustomers = (
  query: ListBirthdayMonthCustomersQuery,
) =>
  apiFetch("/customers/segments/birthday-month", {
    method: "GET",
    query: listBirthdayMonthCustomersQuerySchema.parse(query),
    schema: customersResponseSchema,
  });

export const listVipCustomers = (query: ListVipCustomersQuery) =>
  apiFetch("/customers/segments/vip", {
    method: "GET",
    query: listVipCustomersQuerySchema.parse(query),
    schema: customerSchema.array(),
  });

export const getCustomer = (id: number) =>
  apiFetch(`/customers/${id}`, {
    method: "GET",
    schema: customerSchema,
  });

export const createCustomer = (body: CreateCustomerInput) =>
  apiFetch("/customers", {
    method: "POST",
    body: createCustomerSchema.parse(body),
    schema: customerSchema,
  });

export const updateCustomer = (id: number, body: UpdateCustomerInput) =>
  apiFetch(`/customers/${id}`, {
    method: "PATCH",
    body: updateCustomerSchema.parse(body),
    schema: customerSchema,
  });

export const deleteCustomer = (id: number) =>
  apiFetch(`/customers/${id}`, {
    method: "DELETE",
    schema: deletedResponseSchema,
  });

export const importCustomersCsv = ({
  businessId,
  file,
}: {
  businessId: number;
  file: File;
}) => {
  const formData = new FormData();
  formData.set("businessId", String(businessId));
  formData.set("file", file);

  return apiFormDataFetch("/imports/customers", {
    method: "POST",
    body: formData,
    schema: importCustomersResponseSchema,
  });
};
