"use client";

import HowToRegIcon from "@mui/icons-material/HowToReg";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormTextField } from "@/components/forms/FormTextField";
import { useRegister } from "@/features/auth/hooks";
import { getApiErrorMessage } from "@/lib/api/client";
import { registerSchema } from "@/lib/api/schemas";
import { setAuthSession } from "@/store/auth-store";
import { setActiveBusinessId } from "@/store/business-store";

type RegisterFormValues = z.input<typeof registerSchema>;

const defaultValues: RegisterFormValues = {
  businessName: "",
  businessPhone: "",
  pixKey: "",
  name: "",
  email: "",
  password: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const registerMutation = useRegister();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues,
  });

  const handleSubmit = async (values: RegisterFormValues) => {
    const session = await registerMutation.mutateAsync(registerSchema.parse(values));
    queryClient.clear();
    setAuthSession(session);
    setActiveBusinessId(session.business.id);
    router.replace("/dashboard");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Paper
        component="form"
        variant="outlined"
        onSubmit={form.handleSubmit(handleSubmit)}
        sx={{ width: "100%", maxWidth: 520, p: { xs: 2, sm: 3 } }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h1">Criar cadastro</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Empresa e usuario dono
            </Typography>
          </Box>

          {registerMutation.error ? (
            <Alert severity="error">
              {getApiErrorMessage(registerMutation.error)}
            </Alert>
          ) : null}

          <FormTextField
            control={form.control}
            name="businessName"
            label="Empresa"
            fullWidth
            required
          />
          <FormTextField
            control={form.control}
            name="businessPhone"
            label="Telefone da empresa"
            fullWidth
          />
          <FormTextField
            control={form.control}
            name="pixKey"
            label="Chave Pix"
            fullWidth
          />
          <FormTextField
            control={form.control}
            name="name"
            label="Seu nome"
            fullWidth
            required
          />
          <FormTextField
            control={form.control}
            name="email"
            label="E-mail"
            type="email"
            fullWidth
            required
          />
          <FormTextField
            control={form.control}
            name="password"
            label="Senha"
            type="password"
            fullWidth
            required
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={<HowToRegIcon />}
            disabled={registerMutation.isPending}
          >
            Criar conta
          </Button>

          <Typography color="text.secondary" sx={{ textAlign: "center" }}>
            Ja tem conta?{" "}
            <Link component={NextLink} href="/login">
              Entrar
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
