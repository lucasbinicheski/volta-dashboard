"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataState } from "@/components/common/DataState";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextField } from "@/components/forms/FormTextField";
import {
  useCampaigns,
  useCreateCampaign,
  useDeleteCampaign,
  useUpdateCampaign,
} from "@/features/campaigns/hooks";
import type { Campaign } from "@/features/campaigns/types";
import { getApiErrorMessage } from "@/lib/api/client";
import { campaignSegmentSchema, campaignStatusSchema } from "@/lib/api/schemas";
import { useActiveBusinessId } from "@/store/business-store";

const segmentOptions = [
  { label: "Inativos 30 dias", value: "INACTIVE_30_DAYS" },
  { label: "Inativos 60 dias", value: "INACTIVE_60_DAYS" },
  { label: "Inativos 90 dias", value: "INACTIVE_90_DAYS" },
  { label: "Aniversariantes do mes", value: "BIRTHDAY_MONTH" },
  { label: "Clientes VIP", value: "VIP_CUSTOMERS" },
  { label: "Todos os clientes", value: "ALL_CUSTOMERS" },
];

const statusOptions = [
  { label: "Rascunho", value: "DRAFT" },
  { label: "Ativa", value: "ACTIVE" },
  { label: "Finalizada", value: "FINISHED" },
  { label: "Cancelada", value: "CANCELED" },
];

const campaignFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome."),
  segment: campaignSegmentSchema,
  message: z.string().trim().min(1, "Informe a mensagem."),
  couponCode: z.string().optional(),
  status: campaignStatusSchema.optional(),
});

type CampaignFormValues = z.infer<typeof campaignFormSchema>;
type CampaignStatus = z.infer<typeof campaignStatusSchema>;

const defaultCampaignValues: CampaignFormValues = {
  name: "",
  segment: "INACTIVE_30_DAYS",
  message: "",
  couponCode: "",
  status: "DRAFT",
};

function CampaignForm({
  campaign,
  loading,
  error,
  onCancel,
  onSubmit,
}: {
  campaign?: Campaign;
  loading?: boolean;
  error?: unknown;
  onCancel: () => void;
  onSubmit: (values: CampaignFormValues) => Promise<void>;
}) {
  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: campaign
      ? {
          name: campaign.name,
          segment: campaign.segment,
          message: campaign.message,
          couponCode: campaign.couponCode ?? "",
          status: campaign.status,
        }
      : defaultCampaignValues,
  });

  return (
    <Box
      component="form"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset(defaultCampaignValues);
      })}
    >
      <Stack spacing={2} sx={{ pt: 1 }}>
        {error ? <Alert severity="error">{getApiErrorMessage(error)}</Alert> : null}
        <FormTextField
          control={form.control}
          name="name"
          label="Nome"
          fullWidth
          required
        />
        <FormSelect
          control={form.control}
          name="segment"
          label="Segmento"
          options={segmentOptions}
          fullWidth
        />
        {campaign ? (
          <FormSelect
            control={form.control}
            name="status"
            label="Status"
            options={statusOptions}
            fullWidth
          />
        ) : null}
        <FormTextField
          control={form.control}
          name="couponCode"
          label="Cupom"
          fullWidth
        />
        <FormTextField
          control={form.control}
          name="message"
          label="Mensagem"
          helperText="Variaveis: {{name}}, {{businessName}}, {{couponCode}}, {{totalSpent}}"
          multiline
          minRows={5}
          fullWidth
          required
        />
        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
          <Button onClick={onCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {campaign ? "Salvar" : "Criar campanha"}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

export default function CampaignsPage() {
  const businessId = useActiveBusinessId();
  const [status, setStatus] = useState<"" | CampaignStatus>("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [deletingCampaign, setDeletingCampaign] =
    useState<Campaign | null>(null);
  const campaignsQuery = useCampaigns({
    businessId,
    status: status || undefined,
    page: 1,
    limit: 50,
  });
  const createMutation = useCreateCampaign();
  const updateMutation = useUpdateCampaign();
  const deleteMutation = useDeleteCampaign();

  if (!businessId) {
    return (
      <>
        <PageHeader title="Campanhas" />
        <EmptyState
          title="Selecione uma empresa"
          description="Campanhas pertencem a uma empresa ativa."
        />
      </>
    );
  }

  const campaigns = campaignsQuery.data?.data ?? [];

  const submitCampaign = async (values: CampaignFormValues) => {
    const body = {
      name: values.name,
      segment: values.segment,
      message: values.message,
      couponCode: values.couponCode || undefined,
    };

    if (editingCampaign) {
      await updateMutation.mutateAsync({
        id: editingCampaign.id,
        body: {
          ...body,
          status: values.status,
        },
      });
    } else {
      await createMutation.mutateAsync({
        businessId,
        ...body,
      });
    }

    setEditingCampaign(null);
    setFormOpen(false);
  };

  const handleDelete = async () => {
    if (!deletingCampaign) {
      return;
    }

    await deleteMutation.mutateAsync(deletingCampaign.id);
    setDeletingCampaign(null);
  };

  return (
    <>
      <PageHeader
        title="Campanhas"
        description="Campanhas por segmento com preview de WhatsApp"
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingCampaign(null);
              setFormOpen(true);
            }}
          >
            Nova campanha
          </Button>
        }
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <TextField
          select
          label="Status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as "" | CampaignStatus)
          }
          sx={{ minWidth: 240 }}
        >
          <MenuItem value="">Todos</MenuItem>
          {statusOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      <DataState
        isLoading={campaignsQuery.isLoading}
        error={campaignsQuery.error}
        isEmpty={campaigns.length === 0}
        emptyTitle="Nenhuma campanha encontrada"
      >
        <Paper variant="outlined" sx={{ overflow: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Segmento</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Cupom</TableCell>
                <TableCell align="right">Acoes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {campaigns.map((campaign) => (
                <TableRow key={campaign.id} hover>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>
                      {campaign.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{campaign.segment}</TableCell>
                  <TableCell>
                    <Chip label={campaign.status} size="small" />
                  </TableCell>
                  <TableCell>{campaign.couponCode ?? "-"}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Preview">
                      <IconButton
                        component={Link}
                        href={`/campaigns/${campaign.id}`}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Editar">
                      <IconButton
                        onClick={() => {
                          setEditingCampaign(campaign);
                          setFormOpen(true);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir">
                      <IconButton
                        color="error"
                        onClick={() => setDeletingCampaign(campaign)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </DataState>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingCampaign ? "Editar campanha" : "Nova campanha"}
        </DialogTitle>
        <DialogContent>
          <CampaignForm
            key={editingCampaign?.id ?? "new"}
            campaign={editingCampaign ?? undefined}
            loading={createMutation.isPending || updateMutation.isPending}
            error={createMutation.error ?? updateMutation.error}
            onCancel={() => setFormOpen(false)}
            onSubmit={submitCampaign}
          />
        </DialogContent>
      </Dialog>

      {deleteMutation.error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getApiErrorMessage(deleteMutation.error)}
        </Alert>
      ) : null}
      <ConfirmDialog
        open={Boolean(deletingCampaign)}
        title="Excluir campanha"
        description="A campanha sera removida da empresa ativa."
        confirmLabel="Excluir"
        loading={deleteMutation.isPending}
        onClose={() => setDeletingCampaign(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
