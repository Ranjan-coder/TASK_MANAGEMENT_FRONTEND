"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, ReactNode } from "react";
import { initTheme } from "@/lib/theme";

export function Providers({ children }: { children: ReactNode }) {
  // Load the saved theme and follow OS / other-tab changes
  useEffect(() => initTheme(), []);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 2, // 2 mins
            refetchOnWindowFocus: false
          }
        }
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
