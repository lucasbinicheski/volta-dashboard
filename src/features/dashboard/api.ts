import { apiFetch } from "@/lib/api/client";
import {
  dashboardReportSchema,
  inactiveSummaryReportSchema,
} from "@/lib/api/schemas";

export const getDashboardReport = (businessId: number) =>
  apiFetch("/reports/dashboard", {
    method: "GET",
    query: { businessId },
    schema: dashboardReportSchema,
  });

export const getInactiveSummaryReport = (businessId: number) =>
  apiFetch("/reports/inactive-summary", {
    method: "GET",
    query: { businessId },
    schema: inactiveSummaryReportSchema,
  });
