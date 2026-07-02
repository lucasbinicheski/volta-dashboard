import type { z } from "zod";
import type {
  campaignDetailSchema,
  campaignPreviewItemSchema,
  campaignSchema,
  createCampaignSchema,
  listCampaignsQuerySchema,
  previewCampaignSchema,
  updateCampaignSchema,
} from "@/lib/api/schemas";

export type Campaign = z.output<typeof campaignSchema>;
export type CampaignDetail = z.output<typeof campaignDetailSchema>;
export type CampaignPreviewItem = z.output<typeof campaignPreviewItemSchema>;
export type CreateCampaignInput = z.output<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.output<typeof updateCampaignSchema>;
export type ListCampaignsQuery = z.output<typeof listCampaignsQuerySchema>;
export type PreviewCampaignInput = z.output<typeof previewCampaignSchema>;
