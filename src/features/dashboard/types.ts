import type { z } from "zod";
import type {
  dashboardReportSchema,
  inactiveSummaryReportSchema,
} from "@/lib/api/schemas";

export type DashboardReport = z.output<typeof dashboardReportSchema>;
export type InactiveSummaryReport = z.output<
  typeof inactiveSummaryReportSchema
>;
