"use client";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataState } from "@/components/common/DataState";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { FormTextField } from "@/components/forms/FormTextField";
import {
  useBirthdayMonthCustomers,
  useCreateCustomer,
  useCustomers,
  useDeleteCustomer,
  useImportCustomersCsv,
  useInactiveCustomers,
  useUpdateCustomer,
  useVipCustomers,
} from "@/features/customers/hooks";
import type {
  Customer,
  ImportCustomersResponse,
} from "@/features/customers/types";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  dateInputToIso,
  formatCurrency,
  formatDate,
  joinTags,
  splitTags,
  toDateInputValue,
} from "@/lib/utils/formatters";
import { useActiveBusinessId } from "@/store/business-store";

const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome."),
  phone: z.string().trim().min(1, "Informe o telefone."),
  email: z
    .union([z.string().email("Informe um e-mail valido."), z.literal("")])
    .optional(),
  birthDate: z.string().optional(),
  notes: z.string().optional(),
  tagsText: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerFormSchema>;
type CustomerTab = "all" | "inactive" | "birthday" | "vip";

const defaultCustomerValues: CustomerFormValues = {
  name: "",
  phone: "",
  email: "",
  birthDate: "",
  notes: "",
  tagsText: "",
};

function CustomerForm({
  businessId,
  customer,
  loading,
  error,
  onCancel,
  onSubmit,
}: {
  businessId: number;
  customer?: Customer;
  loading?: boolean;
  error?: unknown;
  onCancel: () => void;
  onSubmit: (values: CustomerFormValues) => Promise<void>;
}) {
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: customer
      ? {
          name: customer.name,
          phone: customer.phone,
          email: customer.email ?? "",
          birthDate: toDateInputValue(customer.birthDate),
          notes: customer.notes ?? "",
          tagsText: joinTags(customer.tags),
        }
      : defaultCustomerValues,
  });

  return (
    <Box
      component="form"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset(defaultCustomerValues);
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
          name="phone"
          label="Telefone"
          fullWidth
          required
        />
        <FormTextField
          control={form.control}
          name="email"
          label="E-mail"
          fullWidth
        />
        <FormTextField
          control={form.control}
          name="birthDate"
          label="Data de nascimento"
          type="date"
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <FormTextField
          control={form.control}
          name="tagsText"
          label="Tags"
          helperText="Separe por virgula"
          fullWidth
        />
        <FormTextField
          control={form.control}
          name="notes"
          label="Observacoes"
          multiline
          minRows={3}
          fullWidth
        />
        <Stack
          direction="row"
          spacing={1}
          sx={{ justifyContent: "space-between" }}
        >
          <Chip label={`Empresa #${businessId}`} size="small" />
          <Stack direction="row" spacing={1}>
            <Button onClick={onCancel} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {customer ? "Salvar" : "Criar cliente"}
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
}

function CustomerTable({
  customers,
  onEdit,
  onDelete,
}: {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}) {
  return (
    <Paper variant="outlined" sx={{ overflow: "auto" }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Cliente</TableCell>
            <TableCell>Telefone</TableCell>
            <TableCell>Total gasto</TableCell>
            <TableCell>Ultima visita</TableCell>
            <TableCell>Tags</TableCell>
            <TableCell align="right">Acoes</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id} hover>
              <TableCell>{customer.name}</TableCell>
              <TableCell>{customer.phone}</TableCell>
              <TableCell>{formatCurrency(customer.totalSpent)}</TableCell>
              <TableCell>{formatDate(customer.lastVisitAt)}</TableCell>
              <TableCell>
                <Stack
                  direction="row"
                  spacing={0.5}
                  useFlexGap
                  sx={{ flexWrap: "wrap" }}
                >
                  {customer.tags.length ? (
                    customer.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" />
                    ))
                  ) : (
                    <span>-</span>
                  )}
                </Stack>
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Detalhes">
                  <IconButton component={Link} href={`/customers/${customer.id}`}>
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Editar">
                  <IconButton onClick={() => onEdit(customer)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Excluir">
                  <IconButton color="error" onClick={() => onDelete(customer)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

const monthOptions = Array.from({ length: 12 }, (_, index) => index + 1);

export default function CustomersPage() {
  const businessId = useActiveBusinessId();
  const [tab, setTab] = useState<CustomerTab>("all");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [days, setDays] = useState(30);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importFileError, setImportFileError] = useState("");
  const [importResult, setImportResult] =
    useState<ImportCustomersResponse | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(
    null,
  );

  const customersQuery = useCustomers(
    { businessId, page: 1, limit: 50, search, tag },
    tab === "all",
  );
  const inactiveQuery = useInactiveCustomers(
    { businessId, page: 1, limit: 50, days },
    tab === "inactive",
  );
  const birthdayQuery = useBirthdayMonthCustomers(
    { businessId, page: 1, limit: 50, month },
    tab === "birthday",
  );
  const vipQuery = useVipCustomers(
    { businessId, limit: 50 },
    tab === "vip",
  );
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const deleteMutation = useDeleteCustomer();
  const importMutation = useImportCustomersCsv();

  if (!businessId) {
    return (
      <>
        <PageHeader title="Clientes" />
        <EmptyState
          title="Selecione uma empresa"
          description="Clientes pertencem a uma empresa ativa."
        />
      </>
    );
  }

  const activeQuery =
    tab === "all"
      ? customersQuery
      : tab === "inactive"
        ? inactiveQuery
        : tab === "birthday"
          ? birthdayQuery
          : vipQuery;

  const customers =
    tab === "vip"
      ? (vipQuery.data ?? [])
      : (activeQuery.data as { data?: Customer[] } | undefined)?.data ?? [];

  const submitCustomer = async (values: CustomerFormValues) => {
    const body = {
      name: values.name,
      phone: values.phone,
      email: values.email || undefined,
      birthDate: dateInputToIso(values.birthDate),
      notes: values.notes || undefined,
      tags: splitTags(values.tagsText ?? ""),
    };

    if (editingCustomer) {
      await updateMutation.mutateAsync({
        id: editingCustomer.id,
        body,
      });
    } else {
      await createMutation.mutateAsync({
        businessId,
        ...body,
      });
    }

    setEditingCustomer(null);
    setFormOpen(false);
  };

  const handleDelete = async () => {
    if (!deletingCustomer) {
      return;
    }

    await deleteMutation.mutateAsync(deletingCustomer.id);
    setDeletingCustomer(null);
  };

  const closeImportDialog = () => {
    setImportOpen(false);
    setImportFile(null);
    setImportFileError("");
  };

  const submitImport = async () => {
    if (!importFile) {
      setImportFileError("Selecione um arquivo CSV.");
      return;
    }

    setImportFileError("");
    const result = await importMutation.mutateAsync({
      businessId,
      file: importFile,
    });
    setImportResult(result);

    if (result.imported > 0) {
      setTab("all");
    }
  };

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Cadastro, filtros e segmentos do VoltaCliente"
        actions={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              variant="outlined"
              startIcon={<UploadFileIcon />}
              onClick={() => {
                setImportResult(null);
                setImportOpen(true);
              }}
            >
              Importar CSV
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditingCustomer(null);
                setFormOpen(true);
              }}
            >
              Novo cliente
            </Button>
          </Stack>
        }
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack spacing={2}>
          <Tabs
            value={tab}
            onChange={(_, value: CustomerTab) => setTab(value)}
            variant="scrollable"
            allowScrollButtonsMobile
          >
            <Tab value="all" label="Todos" />
            <Tab value="inactive" label="Inativos" />
            <Tab value="birthday" label="Aniversario do mes" />
            <Tab value="vip" label="VIP" />
          </Tabs>
          {tab === "all" ? (
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <TextField
                label="Buscar"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                fullWidth
              />
              <TextField
                label="Tag"
                value={tag}
                onChange={(event) => setTag(event.target.value)}
                sx={{ minWidth: { md: 220 } }}
              />
            </Stack>
          ) : null}
          {tab === "inactive" ? (
            <FormControl sx={{ maxWidth: 240 }}>
              <InputLabel id="inactive-days-label">Dias sem visita</InputLabel>
              <Select
                labelId="inactive-days-label"
                label="Dias sem visita"
                value={days}
                onChange={(event) => setDays(Number(event.target.value))}
              >
                {[30, 60, 90].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option} dias
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : null}
          {tab === "birthday" ? (
            <FormControl sx={{ maxWidth: 240 }}>
              <InputLabel id="birthday-month-label">Mes</InputLabel>
              <Select
                labelId="birthday-month-label"
                label="Mes"
                value={month}
                onChange={(event) => setMonth(Number(event.target.value))}
              >
                {monthOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : null}
        </Stack>
      </Paper>

      <DataState
        isLoading={activeQuery.isLoading}
        error={activeQuery.error}
        isEmpty={customers.length === 0}
        emptyTitle="Nenhum cliente encontrado"
      >
        <CustomerTable
          customers={customers}
          onEdit={(customer) => {
            setEditingCustomer(customer);
            setFormOpen(true);
          }}
          onDelete={setDeletingCustomer}
        />
      </DataState>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingCustomer ? "Editar cliente" : "Novo cliente"}
        </DialogTitle>
        <DialogContent>
          <CustomerForm
            key={editingCustomer?.id ?? "new"}
            businessId={businessId}
            customer={editingCustomer ?? undefined}
            loading={createMutation.isPending || updateMutation.isPending}
            error={createMutation.error ?? updateMutation.error}
            onCancel={() => setFormOpen(false)}
            onSubmit={submitCustomer}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={importOpen}
        onClose={closeImportDialog}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Importar clientes por CSV</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {importMutation.error ? (
              <Alert severity="error">
                {getApiErrorMessage(importMutation.error)}
              </Alert>
            ) : null}
            {importFileError ? (
              <Alert severity="warning">{importFileError}</Alert>
            ) : null}
            {importResult ? (
              <Alert severity={importResult.skipped ? "warning" : "success"}>
                Importados: {importResult.imported}. Ignorados:{" "}
                {importResult.skipped}. Linhas lidas: {importResult.totalRows}.
              </Alert>
            ) : null}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <input
                id="customers-csv-file"
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={(event) => {
                  setImportFile(event.target.files?.[0] ?? null);
                  setImportFileError("");
                }}
              />
              <label htmlFor="customers-csv-file">
                <Button
                  component="span"
                  variant="outlined"
                  startIcon={<UploadFileIcon />}
                >
                  Selecionar arquivo
                </Button>
              </label>
              <Button
                variant="contained"
                onClick={submitImport}
                disabled={importMutation.isPending}
              >
                Importar
              </Button>
            </Stack>
            {importFile ? (
              <Chip
                label={`${importFile.name} (${Math.ceil(importFile.size / 1024)} KB)`}
                sx={{ alignSelf: "flex-start" }}
              />
            ) : null}
            {importResult?.errors.length ? (
              <Paper variant="outlined" sx={{ overflow: "auto" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Linha</TableCell>
                      <TableCell>Telefone</TableCell>
                      <TableCell>Mensagem</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {importResult.errors.map((error) => (
                      <TableRow
                        key={`${error.row}-${error.phone ?? error.message}`}
                      >
                        <TableCell>{error.row}</TableCell>
                        <TableCell>{error.phone ?? "-"}</TableCell>
                        <TableCell>{error.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            ) : null}
          </Stack>
        </DialogContent>
      </Dialog>

      {deleteMutation.error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getApiErrorMessage(deleteMutation.error)}
        </Alert>
      ) : null}
      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        title="Excluir cliente"
        description="Os eventos relacionados tambem serao removidos."
        confirmLabel="Excluir"
        loading={deleteMutation.isPending}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
