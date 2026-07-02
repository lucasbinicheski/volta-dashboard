"use client";

import LoginIcon from "@mui/icons-material/Login";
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
import { useLogin } from "@/features/auth/hooks";
import { getApiErrorMessage } from "@/lib/api/client";
import { loginSchema } from "@/lib/api/schemas";
import { setAuthSession } from "@/store/auth-store";
import { setActiveBusinessId } from "@/store/business-store";

type LoginFormValues = z.output<typeof loginSchema>;

const defaultValues: LoginFormValues = {
  email: "",
  password: "",
};

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const loginMutation = useLogin();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues,
  });

  const handleSubmit = async (values: LoginFormValues) => {
    const session = await loginMutation.mutateAsync(values);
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
        sx={{ width: "100%", maxWidth: 420, p: { xs: 2, sm: 3 } }}
      >
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h1">VoltaCliente</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Acesse sua conta
            </Typography>
          </Box>

          {loginMutation.error ? (
            <Alert severity="error">
              {getApiErrorMessage(loginMutation.error)}
            </Alert>
          ) : null}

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
            startIcon={<LoginIcon />}
            disabled={loginMutation.isPending}
          >
            Entrar
          </Button>

          <Typography color="text.secondary" sx={{ textAlign: "center" }}>
            Ainda nao tem conta?{" "}
            <Link component={NextLink} href="/register">
              Criar cadastro
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
