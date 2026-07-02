"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  importCustomersCsv,
  listBirthdayMonthCustomers,
  listCustomers,
  listInactiveCustomers,
  listVipCustomers,
  updateCustomer,
} from "./api";
import type {
  CreateCustomerInput,
  ListBirthdayMonthCustomersQuery,
  ListCustomersQuery,
  ListInactiveCustomersQuery,
  ListVipCustomersQuery,
  UpdateCustomerInput,
} from "./types";

type BusinessScopedQuery<TQuery extends { businessId: number }> = Omit<
  Partial<TQuery>,
  "businessId"
> & {
  businessId?: number | null;
};

export const useCustomers = (
  query: BusinessScopedQuery<ListCustomersQuery>,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.customers.list(query),
    queryFn: () => listCustomers(query as ListCustomersQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useInactiveCustomers = (
  query: BusinessScopedQuery<ListInactiveCustomersQuery>,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.customers.inactive(query),
    queryFn: () => listInactiveCustomers(query as ListInactiveCustomersQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useBirthdayMonthCustomers = (
  query: BusinessScopedQuery<ListBirthdayMonthCustomersQuery>,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.customers.birthdayMonth(query),
    queryFn: () =>
      listBirthdayMonthCustomers(query as ListBirthdayMonthCustomersQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useVipCustomers = (
  query: BusinessScopedQuery<ListVipCustomersQuery>,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.customers.vip(query),
    queryFn: () => listVipCustomers(query as ListVipCustomersQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useCustomer = (id?: number | null) =>
  useQuery({
    queryKey: id ? queryKeys.customers.detail(id) : ["customer", { id }],
    queryFn: () => getCustomer(id as number),
    enabled: Boolean(id),
  });

const invalidateCustomerCollections = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
  queryClient.invalidateQueries({ queryKey: ["reports"] });
};

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["customers", "create"],
    mutationFn: (body: CreateCustomerInput) => createCustomer(body),
    onSuccess: () => {
      invalidateCustomerCollections(queryClient);
    },
  });
};

export const useImportCustomersCsv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["customers", "import-csv"],
    mutationFn: importCustomersCsv,
    onSuccess: () => {
      invalidateCustomerCollections(queryClient);
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["customers", "update"],
    mutationFn: ({
      id,
      body,
    }: {
      id: number;
      body: UpdateCustomerInput;
    }) => updateCustomer(id, body),
    onSuccess: (_, variables) => {
      invalidateCustomerCollections(queryClient);
      queryClient.invalidateQueries({
        queryKey: queryKeys.customers.detail(variables.id),
      });
    },
  });
};

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["customers", "delete"],
    mutationFn: (id: number) => deleteCustomer(id),
    onSuccess: () => {
      invalidateCustomerCollections(queryClient);
      queryClient.invalidateQueries({ queryKey: queryKeys.customerEvents.all });
    },
  });
};
