"use client";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import StoreIcon from "@mui/icons-material/Store";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tooltip from "@mui/material/Tooltip";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataState } from "@/components/common/DataState";
import { PageHeader } from "@/components/common/PageHeader";
import { FormTextField } from "@/components/forms/FormTextField";
import {
  useBusinesses,
  useDeleteBusiness,
  useUpdateBusiness,
} from "@/features/businesses/hooks";
import type { Business } from "@/features/businesses/types";
import { getApiErrorMessage } from "@/lib/api/client";
import { clearAuthSession } from "@/store/auth-store";
import {
  setActiveBusinessId,
  useActiveBusinessId,
} from "@/store/business-store";

const businessFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da empresa."),
  phone: z.string().optional(),
  pixKey: z.string().optional(),
});

type BusinessFormValues = z.infer<typeof businessFormSchema>;

const emptyBusinessValues: BusinessFormValues = {
  name: "",
  phone: "",
  pixKey: "",
};

function BusinessForm({
  initialValues,
  submitLabel,
  loading,
  error,
  onCancel,
  onSubmit,
}: {
  initialValues?: BusinessFormValues;
  submitLabel: string;
  loading?: boolean;
  error?: unknown;
  onCancel?: () => void;
  onSubmit: (values: BusinessFormValues) => Promise<void>;
}) {
  const form = useForm<BusinessFormValues>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: initialValues ?? emptyBusinessValues,
  });

  return (
    <Box
      component="form"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset(emptyBusinessValues);
      })}
    >
      <Stack spacing={2}>
        {error ? <Alert severity="error">{getApiErrorMessage(error)}</Alert> : null}
        <FormTextField
          control={form.control}
          name="name"
          label="Nome"
          fullWidth
          required
        />
        <FormTextField
          control={form.control}
          name="phone"
          label="Telefone"
          fullWidth
        />
        <FormTextField
          control={form.control}
          name="pixKey"
          label="Chave Pix"
          fullWidth
        />
        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
          {onCancel ? (
            <Button onClick={onCancel} disabled={loading}>
              Cancelar
            </Button>
          ) : null}
          <Button
            type="submit"
            variant="contained"
            startIcon={<StoreIcon />}
            disabled={loading}
          >
            {submitLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

export default function BusinessesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeBusinessId = useActiveBusinessId();
  const businessesQuery = useBusinesses({ page: 1, limit: 100 });
  const updateMutation = useUpdateBusiness();
  const deleteMutation = useDeleteBusiness();
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [deletingBusiness, setDeletingBusiness] = useState<Business | null>(null);

  const businesses = businessesQuery.data?.data ?? [];

  const handleUpdate = async (values: BusinessFormValues) => {
    if (!editingBusiness) {
      return;
    }

    await updateMutation.mutateAsync({
      id: editingBusiness.id,
      body: values,
    });
    setEditingBusiness(null);
  };

  const handleDelete = async () => {
    if (!deletingBusiness) {
      return;
    }

    await deleteMutation.mutateAsync(deletingBusiness.id);
    if (activeBusinessId === deletingBusiness.id) {
      setActiveBusinessId(null);
    }
    clearAuthSession();
    queryClient.clear();
    setDeletingBusiness(null);
    router.replace("/register");
  };

  return (
    <>
      <PageHeader
        title="Empresas"
        description="Dados da empresa vinculada ao seu usuario"
      />

      <DataState
        isLoading={businessesQuery.isLoading}
        error={businessesQuery.error}
        isEmpty={businesses.length === 0}
        emptyTitle="Nenhuma empresa vinculada"
        emptyDescription="Crie um novo cadastro para vincular uma empresa."
      >
        <Paper variant="outlined" sx={{ overflow: "hidden" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Empresa</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Pix</TableCell>
                <TableCell>Ativa</TableCell>
                <TableCell align="right">Acoes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {businesses.map((business) => (
                <TableRow key={business.id} hover>
                  <TableCell>{business.name}</TableCell>
                  <TableCell>{business.phone ?? "-"}</TableCell>
                  <TableCell>{business.pixKey ?? "-"}</TableCell>
                  <TableCell>
                    {activeBusinessId === business.id ? (
                      <Chip color="success" label="Selecionada" size="small" />
                    ) : (
                      <Button
                        size="small"
                        onClick={() => setActiveBusinessId(business.id)}
                      >
                        Selecionar
                      </Button>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Editar">
                      <IconButton onClick={() => setEditingBusiness(business)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir">
                      <IconButton
                        color="error"
                        onClick={() => setDeletingBusiness(business)}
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
        open={Boolean(editingBusiness)}
        onClose={() => setEditingBusiness(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Editar empresa</DialogTitle>
        <DialogContent>
          {editingBusiness ? (
            <BusinessForm
              key={editingBusiness.id}
              submitLabel="Salvar"
              loading={updateMutation.isPending}
              error={updateMutation.error}
              initialValues={{
                name: editingBusiness.name,
                phone: editingBusiness.phone ?? "",
                pixKey: editingBusiness.pixKey ?? "",
              }}
              onCancel={() => setEditingBusiness(null)}
              onSubmit={handleUpdate}
            />
          ) : null}
        </DialogContent>
        <DialogActions />
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingBusiness)}
        title="Excluir empresa"
        description="Essa acao remove clientes, eventos, campanhas, templates e encerra o acesso deste usuario."
        confirmLabel="Excluir"
        loading={deleteMutation.isPending}
        onClose={() => setDeletingBusiness(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
