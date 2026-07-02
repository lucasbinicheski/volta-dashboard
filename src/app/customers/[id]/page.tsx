"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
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
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { DataState } from "@/components/common/DataState";
import { PageHeader } from "@/components/common/PageHeader";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextField } from "@/components/forms/FormTextField";
import { useCreateCustomerEvent, useCustomerEvents } from "@/features/customer-events/hooks";
import { useCustomer } from "@/features/customers/hooks";
import { customerEventTypeSchema } from "@/lib/api/schemas";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/utils/formatters";
import { useActiveBusinessId } from "@/store/business-store";

const eventFormSchema = z.object({
  type: customerEventTypeSchema,
  amount: z.string().optional(),
  notes: z.string().optional(),
  occurredAt: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

const eventTypeOptions = [
  { label: "Compra", value: "PURCHASE" },
  { label: "Visita", value: "VISIT" },
  { label: "Mensagem enviada", value: "MESSAGE_SENT" },
  { label: "Nota", value: "NOTE" },
];

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const customerId = Number(params.id);
  const activeBusinessId = useActiveBusinessId();
  const customerQuery = useCustomer(customerId);
  const customer = customerQuery.data;
  const businessId = activeBusinessId ?? customer?.businessId ?? null;
  const eventsQuery = useCustomerEvents(
    { businessId, customerId, page: 1, limit: 50 },
    Boolean(customer),
  );
  const createEventMutation = useCreateCustomerEvent();
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      type: "VISIT",
      amount: "",
      notes: "",
      occurredAt: "",
    },
  });
  const selectedType = useWatch({ control: form.control, name: "type" });

  const submitEvent = async (values: EventFormValues) => {
    if (!businessId) {
      return;
    }

    await createEventMutation.mutateAsync({
      businessId,
      customerId,
      type: values.type,
      amount: values.amount ? Number(values.amount) : undefined,
      notes: values.notes || undefined,
      occurredAt: values.occurredAt
        ? new Date(values.occurredAt).toISOString()
        : undefined,
    });
    form.reset({
      type: "VISIT",
      amount: "",
      notes: "",
      occurredAt: "",
    });
  };

  return (
    <>
      <PageHeader
        title={customer?.name ?? "Cliente"}
        description="Detalhes e historico do cliente"
        actions={
          <Button component={Link} href="/customers" startIcon={<ArrowBackIcon />}>
            Voltar
          </Button>
        }
      />

      <DataState isLoading={customerQuery.isLoading} error={customerQuery.error}>
        {customer ? (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h2" sx={{ mb: 2 }}>
                    Cadastro
                  </Typography>
                  <Stack spacing={1.5}>
                    <Typography>
                      <strong>Telefone:</strong> {customer.phone}
                    </Typography>
                    <Typography>
                      <strong>E-mail:</strong> {customer.email ?? "-"}
                    </Typography>
                    <Typography>
                      <strong>Nascimento:</strong>{" "}
                      {formatDate(customer.birthDate)}
                    </Typography>
                    <Typography>
                      <strong>Total gasto:</strong>{" "}
                      {formatCurrency(customer.totalSpent)}
                    </Typography>
                    <Typography>
                      <strong>Ultima visita:</strong>{" "}
                      {formatDate(customer.lastVisitAt)}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={0.5}
                      useFlexGap
                      sx={{ flexWrap: "wrap" }}
                    >
                      {customer.tags.map((tag) => (
                        <Chip key={tag} label={tag} size="small" />
                      ))}
                    </Stack>
                    {customer.notes ? (
                      <Typography color="text.secondary">{customer.notes}</Typography>
                    ) : null}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h2" sx={{ mb: 2 }}>
                  Novo evento
                </Typography>
                <Box component="form" onSubmit={form.handleSubmit(submitEvent)}>
                  <Stack spacing={2}>
                    {createEventMutation.error ? (
                      <Alert severity="error">
                        {getApiErrorMessage(createEventMutation.error)}
                      </Alert>
                    ) : null}
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <FormSelect
                          control={form.control}
                          name="type"
                          label="Tipo"
                          options={eventTypeOptions}
                          fullWidth
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <FormTextField
                          control={form.control}
                          name="amount"
                          label="Valor"
                          type="number"
                          fullWidth
                          disabled={selectedType !== "PURCHASE"}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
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
                          fullWidth
                          multiline
                          minRows={2}
                        />
                      </Grid>
                    </Grid>
                    <Box>
                      <Button
                        type="submit"
                        variant="contained"
                        startIcon={<AddIcon />}
                        disabled={createEventMutation.isPending || !businessId}
                      >
                        Registrar evento
                      </Button>
                    </Box>
                  </Stack>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        ) : null}
      </DataState>

      <Box sx={{ mt: 3 }}>
        <Typography variant="h2" sx={{ mb: 2 }}>
          Historico
        </Typography>
        <DataState
          isLoading={eventsQuery.isLoading}
          error={eventsQuery.error}
          isEmpty={(eventsQuery.data?.data ?? []).length === 0}
          emptyTitle="Nenhum evento registrado"
        >
          <Paper variant="outlined" sx={{ overflow: "auto" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Valor</TableCell>
                  <TableCell>Notas</TableCell>
                  <TableCell>Ocorrido em</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(eventsQuery.data?.data ?? []).map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>{event.type}</TableCell>
                    <TableCell>
                      {event.amount === null ? "-" : formatCurrency(event.amount)}
                    </TableCell>
                    <TableCell>{event.notes ?? "-"}</TableCell>
                    <TableCell>{formatDateTime(event.occurredAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </DataState>
      </Box>
    </>
  );
}
