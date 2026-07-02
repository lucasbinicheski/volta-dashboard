import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }

  return value;
};

const optionalStringSchema = z.preprocess(
  emptyToUndefined,
  z.string().trim().optional(),
);

const optionalEmailSchema = z.preprocess(
  emptyToUndefined,
  z.string().trim().email("Informe um e-mail valido.").optional(),
);

export const decimalResponseSchema = z
  .union([z.string(), z.number()])
  .transform((value) => Number(value));

export const dateTimeSchema = z.string().datetime();

export const customerEventTypeSchema = z.enum([
  "PURCHASE",
  "VISIT",
  "MESSAGE_SENT",
  "NOTE",
]);

export const campaignStatusSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "FINISHED",
  "CANCELED",
]);

export const campaignSegmentSchema = z.enum([
  "INACTIVE_30_DAYS",
  "INACTIVE_60_DAYS",
  "INACTIVE_90_DAYS",
  "BIRTHDAY_MONTH",
  "VIP_CUSTOMERS",
  "ALL_CUSTOMERS",
]);

export const userRoleSchema = z.enum(["OWNER", "STAFF"]);

export const apiErrorSchema = z.object({
  statusCode: z.number(),
  message: z.union([z.string(), z.array(z.string())]),
  error: z.string().optional(),
});

export const deletedResponseSchema = z.object({
  deleted: z.boolean(),
});

export const paginationMetaSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const paginatedResponseSchema = <TItem extends z.ZodType>(
  itemSchema: TItem,
) =>
  z.object({
    data: z.array(itemSchema),
    meta: paginationMetaSchema,
  });

export const businessSchema = z.object({
  id: z.number(),
  name: z.string(),
  phone: z.string().nullable(),
  pixKey: z.string().nullable(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const userSchema = z.object({
  id: z.number(),
  businessId: z.number(),
  name: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const authSessionSchema = z.object({
  accessToken: z.string(),
  user: userSchema,
  business: businessSchema,
});

export const authMeSchema = z.object({
  user: userSchema,
  business: businessSchema,
});

export const customerSchema = z.object({
  id: z.number(),
  businessId: z.number(),
  name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  birthDate: dateTimeSchema.nullable(),
  notes: z.string().nullable(),
  tags: z.array(z.string()),
  totalSpent: decimalResponseSchema,
  lastVisitAt: dateTimeSchema.nullable(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const importCustomersErrorSchema = z.object({
  row: z.number(),
  phone: z.string().optional(),
  message: z.string(),
});

export const importCustomersResponseSchema = z.object({
  imported: z.number(),
  skipped: z.number(),
  totalRows: z.number(),
  customers: z.array(customerSchema),
  errors: z.array(importCustomersErrorSchema),
});

export const customerEventSchema = z.object({
  id: z.number(),
  businessId: z.number(),
  customerId: z.number(),
  type: customerEventTypeSchema,
  amount: decimalResponseSchema.nullable(),
  notes: z.string().nullable(),
  occurredAt: dateTimeSchema,
  createdAt: dateTimeSchema,
});

export const customerEventListItemSchema = customerEventSchema.extend({
  customer: customerSchema,
});

export const customerEventDetailSchema = customerEventListItemSchema.extend({
  business: businessSchema,
});

export const campaignSchema = z.object({
  id: z.number(),
  businessId: z.number(),
  name: z.string(),
  segment: campaignSegmentSchema,
  message: z.string(),
  couponCode: z.string().nullable(),
  status: campaignStatusSchema,
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const campaignDetailSchema = campaignSchema.extend({
  business: businessSchema,
});

export const campaignPreviewItemSchema = z.object({
  customerId: z.number(),
  name: z.string(),
  phone: z.string(),
  message: z.string(),
  whatsappUrl: z.string(),
});

export const messageTemplateSchema = z.object({
  id: z.number(),
  businessId: z.number(),
  name: z.string(),
  content: z.string(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const dashboardReportSchema = z.object({
  totalCustomers: z.number(),
  totalSpent: z.number(),
  inactive30Days: z.number(),
  inactive60Days: z.number(),
  inactive90Days: z.number(),
  birthdayMonth: z.number(),
  vipCustomers: z.number(),
});

export const inactiveSummaryReportSchema = z.object({
  totalCustomers: z.number(),
  inactive30Days: z.number(),
  inactive60Days: z.number(),
  inactive90Days: z.number(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail valido."),
  password: z.string().min(8, "Informe ao menos 8 caracteres."),
});

export const registerSchema = z.object({
  businessName: z.string().trim().min(1, "Informe o nome da empresa."),
  businessPhone: optionalStringSchema,
  pixKey: optionalStringSchema,
  name: z.string().trim().min(1, "Informe seu nome."),
  email: z.string().trim().email("Informe um e-mail valido."),
  password: z.string().min(8, "Informe ao menos 8 caracteres."),
});

export const createBusinessSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da empresa."),
  phone: optionalStringSchema,
  pixKey: optionalStringSchema,
});

export const updateBusinessSchema = createBusinessSchema.partial();

export const listBusinessesQuerySchema = paginationQuerySchema.extend({
  search: optionalStringSchema,
});

export const createCustomerSchema = z.object({
  businessId: z.number().int(),
  name: z.string().trim().min(1, "Informe o nome do cliente."),
  phone: z.string().trim().min(1, "Informe o telefone."),
  email: optionalEmailSchema,
  birthDate: optionalStringSchema,
  notes: optionalStringSchema,
  tags: z.array(z.string()).optional(),
});

export const updateCustomerSchema = createCustomerSchema
  .omit({ businessId: true })
  .partial();

export const listCustomersQuerySchema = paginationQuerySchema.extend({
  businessId: z.coerce.number().int(),
  search: optionalStringSchema,
  tag: optionalStringSchema,
});

export const listInactiveCustomersQuerySchema = paginationQuerySchema.extend({
  businessId: z.coerce.number().int(),
  days: z.coerce.number().int().min(1).optional(),
});

export const listBirthdayMonthCustomersQuerySchema =
  paginationQuerySchema.extend({
    businessId: z.coerce.number().int(),
    month: z.coerce.number().int().min(1).max(12).optional(),
  });

export const listVipCustomersQuerySchema = z.object({
  businessId: z.coerce.number().int(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const createCustomerEventSchema = z
  .object({
    businessId: z.number().int(),
    customerId: z.number().int(),
    type: customerEventTypeSchema,
    amount: z.coerce.number().min(0).optional(),
    notes: optionalStringSchema,
    occurredAt: optionalStringSchema,
  })
  .superRefine((value, ctx) => {
    if (value.type === "PURCHASE" && (!value.amount || value.amount <= 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["amount"],
        message: "Compra precisa informar um valor maior que zero.",
      });
    }
  });

export const listCustomerEventsQuerySchema = paginationQuerySchema.extend({
  businessId: z.coerce.number().int(),
  customerId: z.coerce.number().int().optional(),
  type: customerEventTypeSchema.optional(),
});

export const createCampaignSchema = z.object({
  businessId: z.number().int(),
  name: z.string().trim().min(1, "Informe o nome da campanha."),
  segment: campaignSegmentSchema,
  message: z.string().trim().min(1, "Informe a mensagem."),
  couponCode: optionalStringSchema,
});

export const updateCampaignSchema = createCampaignSchema
  .omit({ businessId: true })
  .extend({ status: campaignStatusSchema.optional() })
  .partial();

export const listCampaignsQuerySchema = paginationQuerySchema.extend({
  businessId: z.coerce.number().int(),
  status: campaignStatusSchema.optional(),
});

export const previewCampaignSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const createMessageTemplateSchema = z.object({
  businessId: z.number().int(),
  name: z.string().trim().min(1, "Informe o nome do modelo."),
  content: z.string().trim().min(1, "Informe o conteudo."),
});

export const updateMessageTemplateSchema = createMessageTemplateSchema
  .omit({ businessId: true })
  .partial();

export const listMessageTemplatesQuerySchema = paginationQuerySchema.extend({
  businessId: z.coerce.number().int(),
  search: optionalStringSchema,
});
