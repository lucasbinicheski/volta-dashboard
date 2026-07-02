"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import { getDashboardReport, getInactiveSummaryReport } from "./api";

export const useDashboardReport = (businessId?: number | null) =>
  useQuery({
    queryKey: queryKeys.dashboard.report(businessId),
    queryFn: () => getDashboardReport(businessId as number),
    enabled: Boolean(businessId),
  });

export const useInactiveSummaryReport = (businessId?: number | null) =>
  useQuery({
    queryKey: queryKeys.dashboard.inactiveSummary(businessId),
    queryFn: () => getInactiveSummaryReport(businessId as number),
    enabled: Boolean(businessId),
  });
