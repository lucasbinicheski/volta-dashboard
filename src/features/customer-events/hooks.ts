"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import {
  createCustomerEvent,
  deleteCustomerEvent,
  getCustomerEvent,
  listCustomerEvents,
} from "./api";
import type {
  CreateCustomerEventInput,
  ListCustomerEventsQuery,
} from "./types";

type CustomerEventsQueryParams = Omit<
  Partial<ListCustomerEventsQuery>,
  "businessId"
> & {
  businessId?: number | null;
};

export const useCustomerEvents = (
  query: CustomerEventsQueryParams,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.customerEvents.list(query),
    queryFn: () => listCustomerEvents(query as ListCustomerEventsQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useCustomerEvent = (id?: number | null) =>
  useQuery({
    queryKey: id ? queryKeys.customerEvents.detail(id) : ["customer-event", { id }],
    queryFn: () => getCustomerEvent(id as number),
    enabled: Boolean(id),
  });

export const useCreateCustomerEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["customer-events", "create"],
    mutationFn: (body: CreateCustomerEventInput) => createCustomerEvent(body),
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customerEvents.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.customers.detail(event.customerId),
      });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
};

export const useDeleteCustomerEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["customer-events", "delete"],
    mutationFn: (id: number) => deleteCustomerEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customerEvents.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
};
