type BusinessListParams = {
  page?: number;
  limit?: number;
  search?: string;
};

type CustomerListParams = {
  businessId?: number | null;
  page?: number;
  limit?: number;
  search?: string;
  tag?: string;
};

type CustomerInactiveParams = {
  businessId?: number | null;
  days?: number;
  page?: number;
  limit?: number;
};

type CustomerBirthdayParams = {
  businessId?: number | null;
  month?: number;
  page?: number;
  limit?: number;
};

type CustomerVipParams = {
  businessId?: number | null;
  limit?: number;
};

type CustomerEventParams = {
  businessId?: number | null;
  customerId?: number;
  type?: string;
  page?: number;
  limit?: number;
};

type CampaignListParams = {
  businessId?: number | null;
  status?: string;
  page?: number;
  limit?: number;
};

type TemplateListParams = {
  businessId?: number | null;
  search?: string;
  page?: number;
  limit?: number;
};

const cleanParams = <TParams extends Record<string, unknown>>(params: TParams) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  businesses: {
    all: ["businesses"] as const,
    list: (params: BusinessListParams = {}) =>
      ["businesses", cleanParams(params)] as const,
    detail: (id: number) => ["business", { id }] as const,
  },
  dashboard: {
    report: (businessId?: number | null) =>
      ["reports", "dashboard", { businessId }] as const,
    inactiveSummary: (businessId?: number | null) =>
      ["reports", "inactive-summary", { businessId }] as const,
  },
  customers: {
    all: ["customers"] as const,
    list: (params: CustomerListParams) =>
      ["customers", cleanParams(params)] as const,
    detail: (id: number) => ["customer", { id }] as const,
    inactive: (params: CustomerInactiveParams) =>
      ["customers", "segments", "inactive", cleanParams(params)] as const,
    birthdayMonth: (params: CustomerBirthdayParams) =>
      ["customers", "segments", "birthday-month", cleanParams(params)] as const,
    vip: (params: CustomerVipParams) =>
      ["customers", "segments", "vip", cleanParams(params)] as const,
  },
  customerEvents: {
    all: ["customer-events"] as const,
    list: (params: CustomerEventParams) =>
      ["customer-events", cleanParams(params)] as const,
    detail: (id: number) => ["customer-event", { id }] as const,
  },
  campaigns: {
    all: ["campaigns"] as const,
    list: (params: CampaignListParams) =>
      ["campaigns", cleanParams(params)] as const,
    detail: (id: number) => ["campaign", { id }] as const,
    preview: (id: number, limit?: number) =>
      ["campaign-preview", { id, limit }] as const,
  },
  messageTemplates: {
    all: ["message-templates"] as const,
    list: (params: TemplateListParams) =>
      ["message-templates", cleanParams(params)] as const,
    detail: (id: number) => ["message-template", { id }] as const,
  },
};
