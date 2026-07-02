"use client";

import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { DataState } from "@/components/common/DataState";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import {
  useDashboardReport,
  useInactiveSummaryReport,
} from "@/features/dashboard/hooks";
import { formatCurrency } from "@/lib/utils/formatters";
import { useActiveBusinessId } from "@/store/business-store";

const metricLabel = {
  totalCustomers: "Clientes",
  totalSpent: "Receita total",
  inactive30Days: "Inativos 30 dias",
  inactive60Days: "Inativos 60 dias",
  inactive90Days: "Inativos 90 dias",
  birthdayMonth: "Aniversariantes",
  vipCustomers: "Clientes VIP",
};

export default function DashboardPage() {
  const businessId = useActiveBusinessId();
  const dashboardQuery = useDashboardReport(businessId);
  const inactiveSummaryQuery = useInactiveSummaryReport(businessId);

  if (!businessId) {
    return (
      <>
        <PageHeader title="Dashboard" description="Resumo da empresa ativa" />
        <EmptyState
          title="Crie ou selecione uma empresa"
          description="Os relatorios precisam de um businessId ativo."
          action={
            <Button
              component={Link}
              href="/businesses"
              variant="contained"
              startIcon={<AddBusinessIcon />}
            >
              Ir para empresas
            </Button>
          }
        />
      </>
    );
  }

  const report = dashboardQuery.data;
  const inactiveSummary = inactiveSummaryQuery.data;

  const metrics = report
    ? [
        {
          label: metricLabel.totalCustomers,
          value: report.totalCustomers,
        },
        {
          label: metricLabel.totalSpent,
          value: formatCurrency(report.totalSpent),
        },
        {
          label: metricLabel.inactive30Days,
          value: report.inactive30Days,
        },
        {
          label: metricLabel.inactive60Days,
          value: report.inactive60Days,
        },
        {
          label: metricLabel.inactive90Days,
          value: report.inactive90Days,
        },
        {
          label: metricLabel.birthdayMonth,
          value: report.birthdayMonth,
        },
        {
          label: metricLabel.vipCustomers,
          value: report.vipCustomers,
        },
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Indicadores principais da empresa selecionada"
      />
      <DataState
        isLoading={dashboardQuery.isLoading}
        error={dashboardQuery.error}
      >
        <Grid container spacing={2}>
          {metrics.map((metric) => (
            <Grid key={metric.label} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    {metric.label}
                  </Typography>
                  <Typography variant="h2">{metric.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </DataState>

      <Box sx={{ mt: 3 }}>
        <DataState
          isLoading={inactiveSummaryQuery.isLoading}
          error={inactiveSummaryQuery.error}
        >
          {inactiveSummary ? (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h2" sx={{ mb: 2 }}>
                  Resumo de inatividade
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Typography color="text.secondary">Total</Typography>
                    <Typography variant="h3">
                      {inactiveSummary.totalCustomers}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Typography color="text.secondary">30 dias</Typography>
                    <Typography variant="h3">
                      {inactiveSummary.inactive30Days}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Typography color="text.secondary">60 dias</Typography>
                    <Typography variant="h3">
                      {inactiveSummary.inactive60Days}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Typography color="text.secondary">90 dias</Typography>
                    <Typography variant="h3">
                      {inactiveSummary.inactive90Days}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ) : null}
        </DataState>
      </Box>
    </>
  );
}
