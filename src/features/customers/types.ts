import type { z } from "zod";
import type {
  createCustomerSchema,
  customerSchema,
  importCustomersResponseSchema,
  listBirthdayMonthCustomersQuerySchema,
  listCustomersQuerySchema,
  listInactiveCustomersQuerySchema,
  listVipCustomersQuerySchema,
  updateCustomerSchema,
} from "@/lib/api/schemas";

export type Customer = z.output<typeof customerSchema>;
export type ImportCustomersResponse = z.output<
  typeof importCustomersResponseSchema
>;
export type CreateCustomerInput = z.output<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.output<typeof updateCustomerSchema>;
export type ListCustomersQuery = z.output<typeof listCustomersQuerySchema>;
export type ListInactiveCustomersQuery = z.output<
  typeof listInactiveCustomersQuerySchema
>;
export type ListBirthdayMonthCustomersQuery = z.output<
  typeof listBirthdayMonthCustomersQuerySchema
>;
export type ListVipCustomersQuery = z.output<typeof listVipCustomersQuerySchema>;
