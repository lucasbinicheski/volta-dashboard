"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { DataState } from "@/components/common/DataState";
import { PageHeader } from "@/components/common/PageHeader";
import { useCampaign, usePreviewCampaign } from "@/features/campaigns/hooks";
import { getApiErrorMessage } from "@/lib/api/client";

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>();
  const campaignId = Number(params.id);
  const [limit, setLimit] = useState(20);
  const campaignQuery = useCampaign(campaignId);
  const previewMutation = usePreviewCampaign(campaignId);

  const preview = previewMutation.data ?? [];

  return (
    <>
      <PageHeader
        title={campaignQuery.data?.name ?? "Campanha"}
        description="Detalhe e preview de mensagens"
        actions={
          <Button component={Link} href="/campaigns" startIcon={<ArrowBackIcon />}>
            Voltar
          </Button>
        }
      />

      <DataState isLoading={campaignQuery.isLoading} error={campaignQuery.error}>
        {campaignQuery.data ? (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Card variant="outlined">
                <CardContent>
                  <Stack spacing={1.5}>
                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      sx={{ flexWrap: "wrap" }}
                    >
                      <Chip label={campaignQuery.data.status} color="primary" />
                      <Chip label={campaignQuery.data.segment} />
                    </Stack>
                    <Typography>
                      <strong>Empresa:</strong>{" "}
                      {campaignQuery.data.business.name}
                    </Typography>
                    <Typography>
                      <strong>Cupom:</strong>{" "}
                      {campaignQuery.data.couponCode ?? "-"}
                    </Typography>
                    <Typography sx={{ whiteSpace: "pre-wrap" }}>
                      {campaignQuery.data.message}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 7 }}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h2" sx={{ mb: 2 }}>
                  Preview
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="Limite"
                    type="number"
                    value={limit}
                    onChange={(event) => setLimit(Number(event.target.value))}
                    sx={{ maxWidth: 160 }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<WhatsAppIcon />}
                    disabled={previewMutation.isPending}
                    onClick={() => previewMutation.mutate({ limit })}
                  >
                    Gerar preview
                  </Button>
                </Stack>
                {previewMutation.error ? (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {getApiErrorMessage(previewMutation.error)}
                  </Alert>
                ) : null}
              </Paper>
            </Grid>
          </Grid>
        ) : null}
      </DataState>

      <Box sx={{ mt: 3 }}>
        <DataState
          isLoading={previewMutation.isPending}
          error={undefined}
          isEmpty={previewMutation.isSuccess && preview.length === 0}
          emptyTitle="Preview sem clientes"
        >
          {preview.length ? (
            <Paper variant="outlined" sx={{ overflow: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Cliente</TableCell>
                    <TableCell>Telefone</TableCell>
                    <TableCell>Mensagem</TableCell>
                    <TableCell align="right">WhatsApp</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.map((item) => (
                    <TableRow key={item.customerId} hover>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.phone}</TableCell>
                      <TableCell sx={{ minWidth: 360 }}>
                        <Typography sx={{ whiteSpace: "pre-wrap" }}>
                          {item.message}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          component="a"
                          href={item.whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          startIcon={<WhatsAppIcon />}
                        >
                          Abrir
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          ) : null}
        </DataState>
      </Box>
    </>
  );
}
