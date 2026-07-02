"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import {
  createCampaign,
  deleteCampaign,
  getCampaign,
  listCampaigns,
  previewCampaign,
  updateCampaign,
} from "./api";
import type {
  CreateCampaignInput,
  ListCampaignsQuery,
  PreviewCampaignInput,
  UpdateCampaignInput,
} from "./types";

type CampaignsQueryParams = Omit<Partial<ListCampaignsQuery>, "businessId"> & {
  businessId?: number | null;
};

export const useCampaigns = (
  query: CampaignsQueryParams,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.campaigns.list(query),
    queryFn: () => listCampaigns(query as ListCampaignsQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useCampaign = (id?: number | null) =>
  useQuery({
    queryKey: id ? queryKeys.campaigns.detail(id) : ["campaign", { id }],
    queryFn: () => getCampaign(id as number),
    enabled: Boolean(id),
  });

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["campaigns", "create"],
    mutationFn: (body: CreateCampaignInput) => createCampaign(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
};

export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["campaigns", "update"],
    mutationFn: ({
      id,
      body,
    }: {
      id: number;
      body: UpdateCampaignInput;
    }) => updateCampaign(id, body),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.campaigns.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.campaigns.preview(variables.id),
      });
    },
  });
};

export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["campaigns", "delete"],
    mutationFn: (id: number) => deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
};

export const usePreviewCampaign = (id: number) =>
  useMutation({
    mutationKey: ["campaigns", "preview", id],
    mutationFn: (body: PreviewCampaignInput = {}) => previewCampaign(id, body),
  });
