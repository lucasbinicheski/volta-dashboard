"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Toolbar from "@mui/material/Toolbar";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMe } from "@/features/auth/hooks";
import { ApiError } from "@/lib/api/client";
import { clearAuthSession, setAuthSession, useAuthSession } from "@/store/auth-store";
import { setActiveBusinessId } from "@/store/business-store";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

const drawerWidth = 248;

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const session = useAuthSession();
  const isAuthRoute = useMemo(
    () => pathname === "/login" || pathname === "/register",
    [pathname],
  );
  const meQuery = useMe(Boolean(session?.accessToken));

  useEffect(() => {
    if (!session && !isAuthRoute) {
      router.replace("/login");
    }
  }, [isAuthRoute, router, session]);

  useEffect(() => {
    if (session && isAuthRoute) {
      router.replace("/dashboard");
    }
  }, [isAuthRoute, router, session]);

  useEffect(() => {
    if (session?.business.id) {
      setActiveBusinessId(session.business.id);
    }
  }, [session?.business.id]);

  useEffect(() => {
    if (!session?.accessToken || !meQuery.data) {
      return;
    }

    setAuthSession({
      accessToken: session.accessToken,
      user: meQuery.data.user,
      business: meQuery.data.business,
    });
    setActiveBusinessId(meQuery.data.business.id);
  }, [meQuery.data, session?.accessToken]);

  useEffect(() => {
    if (meQuery.error instanceof ApiError && meQuery.error.statusCode === 401) {
      clearAuthSession();
      setActiveBusinessId(null);
      router.replace("/login");
    }
  }, [meQuery.error, router]);

  if (isAuthRoute) {
    return <>{children}</>;
  }

  if (!session) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          bgcolor: "background.default",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Header
        drawerWidth={drawerWidth}
        onMenuClick={() => setMobileOpen(true)}
      />
      <Sidebar
        drawerWidth={drawerWidth}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minWidth: 0,
          p: { xs: 2, md: 3 },
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
