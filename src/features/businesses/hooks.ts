"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import {
  createBusiness,
  deleteBusiness,
  getBusiness,
  listBusinesses,
  updateBusiness,
} from "./api";
import type {
  CreateBusinessInput,
  ListBusinessesQuery,
  UpdateBusinessInput,
} from "./types";

export const useBusinesses = (query: ListBusinessesQuery = {}) =>
  useQuery({
    queryKey: queryKeys.businesses.list(query),
    queryFn: () => listBusinesses(query),
  });

export const useBusiness = (id?: number | null) =>
  useQuery({
    queryKey: id ? queryKeys.businesses.detail(id) : ["business", { id }],
    queryFn: () => getBusiness(id as number),
    enabled: Boolean(id),
  });

export const useCreateBusiness = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["businesses", "create"],
    mutationFn: (body: CreateBusinessInput) => createBusiness(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.businesses.all });
    },
  });
};

export const useUpdateBusiness = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["businesses", "update"],
    mutationFn: ({
      id,
      body,
    }: {
      id: number;
      body: UpdateBusinessInput;
    }) => updateBusiness(id, body),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.businesses.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.businesses.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
};

export const useDeleteBusiness = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["businesses", "delete"],
    mutationFn: (id: number) => deleteBusiness(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.businesses.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.customerEvents.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.messageTemplates.all,
      });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
};
