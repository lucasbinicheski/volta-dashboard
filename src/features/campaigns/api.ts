import { apiFetch } from "@/lib/api/client";
import {
  campaignDetailSchema,
  campaignPreviewItemSchema,
  campaignSchema,
  createCampaignSchema,
  deletedResponseSchema,
  listCampaignsQuerySchema,
  paginatedResponseSchema,
  previewCampaignSchema,
  updateCampaignSchema,
} from "@/lib/api/schemas";
import type {
  CreateCampaignInput,
  ListCampaignsQuery,
  PreviewCampaignInput,
  UpdateCampaignInput,
} from "./types";

const campaignsResponseSchema = paginatedResponseSchema(campaignSchema);

export const createCampaign = (body: CreateCampaignInput) =>
  apiFetch("/campaigns", {
    method: "POST",
    body: createCampaignSchema.parse(body),
    schema: campaignSchema,
  });

export const listCampaigns = (query: ListCampaignsQuery) =>
  apiFetch("/campaigns", {
    method: "GET",
    query: listCampaignsQuerySchema.parse(query),
    schema: campaignsResponseSchema,
  });

export const getCampaign = (id: number) =>
  apiFetch(`/campaigns/${id}`, {
    method: "GET",
    schema: campaignDetailSchema,
  });

export const updateCampaign = (id: number, body: UpdateCampaignInput) =>
  apiFetch(`/campaigns/${id}`, {
    method: "PATCH",
    body: updateCampaignSchema.parse(body),
    schema: campaignSchema,
  });

export const deleteCampaign = (id: number) =>
  apiFetch(`/campaigns/${id}`, {
    method: "DELETE",
    schema: deletedResponseSchema,
  });

export const previewCampaign = (id: number, body: PreviewCampaignInput = {}) =>
  apiFetch(`/campaigns/${id}/preview`, {
    method: "POST",
    body: previewCampaignSchema.parse(body),
    schema: campaignPreviewItemSchema.array(),
  });
