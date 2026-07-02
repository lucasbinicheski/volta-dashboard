"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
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
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataState } from "@/components/common/DataState";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { FormTextField } from "@/components/forms/FormTextField";
import {
  useCreateMessageTemplate,
  useDeleteMessageTemplate,
  useMessageTemplates,
  useUpdateMessageTemplate,
} from "@/features/message-templates/hooks";
import type { MessageTemplate } from "@/features/message-templates/types";
import { getApiErrorMessage } from "@/lib/api/client";
import { useActiveBusinessId } from "@/store/business-store";

const templateFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome."),
  content: z.string().trim().min(1, "Informe o conteudo."),
});

type TemplateFormValues = z.infer<typeof templateFormSchema>;

const defaultTemplateValues: TemplateFormValues = {
  name: "",
  content: "",
};

function TemplateForm({
  template,
  loading,
  error,
  onCancel,
  onSubmit,
}: {
  template?: MessageTemplate;
  loading?: boolean;
  error?: unknown;
  onCancel: () => void;
  onSubmit: (values: TemplateFormValues) => Promise<void>;
}) {
  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: template
      ? { name: template.name, content: template.content }
      : defaultTemplateValues,
  });

  return (
    <Box
      component="form"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset(defaultTemplateValues);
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
        <FormTextField
          control={form.control}
          name="content"
          label="Conteudo"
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
            {template ? "Salvar" : "Criar template"}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

export default function TemplatesPage() {
  const businessId = useActiveBusinessId();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(
    null,
  );
  const [deletingTemplate, setDeletingTemplate] =
    useState<MessageTemplate | null>(null);
  const templatesQuery = useMessageTemplates({
    businessId,
    search,
    page: 1,
    limit: 50,
  });
  const createMutation = useCreateMessageTemplate();
  const updateMutation = useUpdateMessageTemplate();
  const deleteMutation = useDeleteMessageTemplate();

  if (!businessId) {
    return (
      <>
        <PageHeader title="Templates" />
        <EmptyState
          title="Selecione uma empresa"
          description="Templates pertencem a uma empresa ativa."
        />
      </>
    );
  }

  const templates = templatesQuery.data?.data ?? [];

  const submitTemplate = async (values: TemplateFormValues) => {
    if (editingTemplate) {
      await updateMutation.mutateAsync({
        id: editingTemplate.id,
        body: values,
      });
    } else {
      await createMutation.mutateAsync({
        businessId,
        ...values,
      });
    }

    setEditingTemplate(null);
    setFormOpen(false);
  };

  const handleDelete = async () => {
    if (!deletingTemplate) {
      return;
    }

    await deleteMutation.mutateAsync(deletingTemplate.id);
    setDeletingTemplate(null);
  };

  return (
    <>
      <PageHeader
        title="Templates"
        description="Modelos reutilizaveis para mensagens de WhatsApp"
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingTemplate(null);
              setFormOpen(true);
            }}
          >
            Novo template
          </Button>
        }
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <TextField
          label="Buscar"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          fullWidth
        />
      </Paper>

      <DataState
        isLoading={templatesQuery.isLoading}
        error={templatesQuery.error}
        isEmpty={templates.length === 0}
        emptyTitle="Nenhum template encontrado"
      >
        <Paper variant="outlined" sx={{ overflow: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Conteudo</TableCell>
                <TableCell align="right">Acoes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {templates.map((template) => (
                <TableRow key={template.id} hover>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>
                      {template.name}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 520 }}>
                    <Typography color="text.secondary" noWrap>
                      {template.content}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Editar">
                      <IconButton
                        onClick={() => {
                          setEditingTemplate(template);
                          setFormOpen(true);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir">
                      <IconButton
                        color="error"
                        onClick={() => setDeletingTemplate(template)}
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
          {editingTemplate ? "Editar template" : "Novo template"}
        </DialogTitle>
        <DialogContent>
          <TemplateForm
            key={editingTemplate?.id ?? "new"}
            template={editingTemplate ?? undefined}
            loading={createMutation.isPending || updateMutation.isPending}
            error={createMutation.error ?? updateMutation.error}
            onCancel={() => setFormOpen(false)}
            onSubmit={submitTemplate}
          />
        </DialogContent>
      </Dialog>

      {deleteMutation.error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getApiErrorMessage(deleteMutation.error)}
        </Alert>
      ) : null}
      <ConfirmDialog
        open={Boolean(deletingTemplate)}
        title="Excluir template"
        description="Esse template sera removido da empresa ativa."
        confirmLabel="Excluir"
        loading={deleteMutation.isPending}
        onClose={() => setDeletingTemplate(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
