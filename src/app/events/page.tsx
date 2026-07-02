"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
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
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataState } from "@/components/common/DataState";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextField } from "@/components/forms/FormTextField";
import {
  useCreateCustomerEvent,
  useCustomerEvents,
  useDeleteCustomerEvent,
} from "@/features/customer-events/hooks";
import type { CustomerEventListItem } from "@/features/customer-events/types";
import { useCustomers } from "@/features/customers/hooks";
import { getApiErrorMessage } from "@/lib/api/client";
import { customerEventTypeSchema } from "@/lib/api/schemas";
import { formatCurrency, formatDateTime } from "@/lib/utils/formatters";
import { useActiveBusinessId } from "@/store/business-store";

const eventFormSchema = z.object({
  customerId: z.coerce.number().int().min(1, "Selecione um cliente."),
  type: customerEventTypeSchema,
  amount: z.string().optional(),
  notes: z.string().optional(),
  occurredAt: z.string().optional(),
});

type EventFormValues = z.input<typeof eventFormSchema>;
type CustomerEventType = z.infer<typeof customerEventTypeSchema>;

const eventTypeOptions = [
  { label: "Compra", value: "PURCHASE" },
  { label: "Visita", value: "VISIT" },
  { label: "Mensagem enviada", value: "MESSAGE_SENT" },
  { label: "Nota", value: "NOTE" },
];

export default function EventsPage() {
  const businessId = useActiveBusinessId();
  const [typeFilter, setTypeFilter] = useState<"" | CustomerEventType>("");
  const [deletingEvent, setDeletingEvent] =
    useState<CustomerEventListItem | null>(null);
  const customersQuery = useCustomers(
    { businessId, page: 1, limit: 100 },
    Boolean(businessId),
  );
  const eventsQuery = useCustomerEvents({
    businessId,
    type: typeFilter || undefined,
    page: 1,
    limit: 50,
  });
  const createMutation = useCreateCustomerEvent();
  const deleteMutation = useDeleteCustomerEvent();
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      customerId: "",
      type: "VISIT",
      amount: "",
      notes: "",
      occurredAt: "",
    },
  });
  const selectedType = useWatch({ control: form.control, name: "type" });

  if (!businessId) {
    return (
      <>
        <PageHeader title="Eventos" />
        <EmptyState
          title="Selecione uma empresa"
          description="Eventos precisam de uma empresa ativa."
        />
      </>
    );
  }

  const customers = customersQuery.data?.data ?? [];
  const events = eventsQuery.data?.data ?? [];

  const submitEvent = async (values: EventFormValues) => {
    const parsed = eventFormSchema.parse(values);

    await createMutation.mutateAsync({
      businessId,
      customerId: parsed.customerId,
      type: parsed.type,
      amount: parsed.amount ? Number(parsed.amount) : undefined,
      notes: parsed.notes || undefined,
      occurredAt: parsed.occurredAt
        ? new Date(parsed.occurredAt).toISOString()
        : undefined,
    });
    form.reset({
      customerId: "",
      type: "VISIT",
      amount: "",
      notes: "",
      occurredAt: "",
    });
  };

  const handleDelete = async () => {
    if (!deletingEvent) {
      return;
    }

    await deleteMutation.mutateAsync(deletingEvent.id);
    setDeletingEvent(null);
  };

  return (
    <>
      <PageHeader
        title="Eventos"
        description="Registre compras, visitas, mensagens e notas"
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Typography variant="h2" sx={{ mb: 2 }}>
          Novo evento
        </Typography>
        <Box component="form" onSubmit={form.handleSubmit(submitEvent)}>
          <Stack spacing={2}>
            {createMutation.error ? (
              <Alert severity="error">
                {getApiErrorMessage(createMutation.error)}
              </Alert>
            ) : null}
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <FormSelect
                  control={form.control}
                  name="customerId"
                  label="Cliente"
                  fullWidth
                  options={customers.map((customer) => ({
                    label: customer.name,
                    value: customer.id,
                  }))}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <FormSelect
                  control={form.control}
                  name="type"
                  label="Tipo"
                  fullWidth
                  options={eventTypeOptions}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 2 }}>
                <FormTextField
                  control={form.control}
                  name="amount"
                  label="Valor"
                  type="number"
                  fullWidth
                  disabled={selectedType !== "PURCHASE"}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <FormTextField
                  control={form.control}
                  name="occurredAt"
                  label="Ocorrido em"
                  type="datetime-local"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormTextField
                  control={form.control}
                  name="notes"
                  label="Notas"
                  multiline
                  minRows={2}
                  fullWidth
                />
              </Grid>
            </Grid>
            <Box>
              <Button
                type="submit"
                variant="contained"
                startIcon={<AddIcon />}
                disabled={createMutation.isPending || customers.length === 0}
              >
                Registrar evento
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 2, justifyContent: "space-between" }}
      >
        <Typography variant="h2">Historico</Typography>
        <TextField
          select
          label="Tipo"
          value={typeFilter}
          onChange={(event) =>
            setTypeFilter(event.target.value as "" | CustomerEventType)
          }
          sx={{ minWidth: 240 }}
        >
          <MenuItem value="">Todos</MenuItem>
          {eventTypeOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <DataState
        isLoading={eventsQuery.isLoading}
        error={eventsQuery.error}
        isEmpty={events.length === 0}
        emptyTitle="Nenhum evento encontrado"
      >
        <Paper variant="outlined" sx={{ overflow: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Valor</TableCell>
                <TableCell>Notas</TableCell>
                <TableCell>Ocorrido em</TableCell>
                <TableCell align="right">Acoes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id} hover>
                  <TableCell>{event.customer.name}</TableCell>
                  <TableCell>{event.type}</TableCell>
                  <TableCell>
                    {event.amount === null ? "-" : formatCurrency(event.amount)}
                  </TableCell>
                  <TableCell>{event.notes ?? "-"}</TableCell>
                  <TableCell>{formatDateTime(event.occurredAt)}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Excluir">
                      <IconButton
                        color="error"
                        onClick={() => setDeletingEvent(event)}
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

      {deleteMutation.error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getApiErrorMessage(deleteMutation.error)}
        </Alert>
      ) : null}
      <ConfirmDialog
        open={Boolean(deletingEvent)}
        title="Excluir evento"
        description="Ao excluir uma compra, o backend nao recalcula totalSpent nem restaura lastVisitAt."
        confirmLabel="Excluir"
        loading={deleteMutation.isPending}
        onClose={() => setDeletingEvent(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
