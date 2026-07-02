"use client";

import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { BusinessSelector } from "@/components/common/BusinessSelector";
import { clearAuthSession, useAuthSession } from "@/store/auth-store";
import { setActiveBusinessId } from "@/store/business-store";

type HeaderProps = {
  drawerWidth: number;
  onMenuClick: () => void;
};

export function Header({ drawerWidth, onMenuClick }: HeaderProps) {
  const session = useAuthSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    clearAuthSession();
    setActiveBusinessId(null);
    queryClient.clear();
    router.replace("/login");
  };

  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={0}
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuClick}
          sx={{ display: { md: "none" } }}
          aria-label="Abrir navegacao"
        >
          <MenuIcon />
        </IconButton>
        <Typography
          variant="h2"
          component="div"
          sx={{ flexGrow: 1, fontSize: { xs: "1rem", sm: "1.2rem" } }}
        >
          VoltaCliente
        </Typography>
        <Box sx={{ maxWidth: "70vw" }}>
          <BusinessSelector />
        </Box>
        <Typography
          color="text.secondary"
          sx={{ display: { xs: "none", md: "block" }, whiteSpace: "nowrap" }}
        >
          {session?.user.name}
        </Typography>
        <Tooltip title="Sair">
          <IconButton color="inherit" onClick={handleLogout} aria-label="Sair">
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
