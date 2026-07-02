"use client";

import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import BusinessIcon from "@mui/icons-material/Business";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useBusinesses } from "@/features/businesses/hooks";
import {
  setActiveBusinessId,
  useActiveBusinessId,
} from "@/store/business-store";

export function BusinessSelector() {
  const activeBusinessId = useActiveBusinessId();
  const businessesQuery = useBusinesses({ page: 1, limit: 100 });
  const businesses = useMemo(
    () => businessesQuery.data?.data ?? [],
    [businessesQuery.data?.data],
  );

  useEffect(() => {
    if (!businessesQuery.isSuccess) {
      return;
    }

    if (businesses.length === 0) {
      setActiveBusinessId(null);
      return;
    }

    const hasActiveBusiness = businesses.some(
      (business) => business.id === activeBusinessId,
    );

    if (!activeBusinessId || !hasActiveBusiness) {
      setActiveBusinessId(businesses[0].id);
    }
  }, [activeBusinessId, businesses, businessesQuery.isSuccess]);

  if (businessesQuery.isLoading) {
    return <CircularProgress color="inherit" size={22} />;
  }

  if (businesses.length === 0) {
    return (
      <Button
        component={Link}
        href="/register"
        color="inherit"
        startIcon={<AddBusinessIcon />}
      >
        Cadastrar empresa
      </Button>
    );
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Tooltip title="Empresa ativa">
        <BusinessIcon fontSize="small" />
      </Tooltip>
      <TextField
        select
        size="small"
        value={activeBusinessId ?? ""}
        onChange={(event) => setActiveBusinessId(Number(event.target.value))}
        sx={{
          minWidth: { xs: 180, sm: 260 },
          "& .MuiInputBase-root": {
            bgcolor: "background.paper",
          },
        }}
      >
        {businesses.map((business) => (
          <MenuItem key={business.id} value={business.id}>
            {business.name}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
