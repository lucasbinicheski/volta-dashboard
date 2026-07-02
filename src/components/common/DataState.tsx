import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import type { ReactNode } from "react";
import { getApiErrorMessage } from "@/lib/api/client";
import { EmptyState } from "./EmptyState";

type DataStateProps = {
  isLoading?: boolean;
  error?: unknown;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  children: ReactNode;
};

export function DataState({
  isLoading,
  error,
  isEmpty,
  emptyTitle = "Nada encontrado",
  emptyDescription,
  children,
}: DataStateProps) {
  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{getApiErrorMessage(error)}</Alert>;
  }

  if (isEmpty) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} />
    );
  }

  return children;
}
