import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { PwaSetup } from "@/components/shared/PwaSetup";
import { ThemedToaster } from "@/components/theme/ThemedToaster";
import { ICONS } from "@/lib/icons";
import { DEFAULT_PREFERENCE, THEME_BOOT_SCRIPT } from "@/lib/theme";

// The product's name (NEXT_PUBLIC_APP_NAME); each organisation's own name is shown inside the app
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Serenx";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Your interior design projects, offers and designer chat.",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black-translucent" },
  // The Serenx logo: the same for every organisation (scripts/genIcons.js makes these)
  icons: {
    icon: [
      { url: ICONS.favicon32, sizes: "32x32", type: "image/png" },
      { url: ICONS.icon192, sizes: "192x192", type: "image/png" }
    ],
    apple: ICONS.appleTouch
  }
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-theme is replaced before first paint by the boot script (saved choice / OS setting),
    // hence suppressHydrationWarning on this element only
    <html lang="en" data-theme={DEFAULT_PREFERENCE === "system" ? undefined : DEFAULT_PREFERENCE} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100 selection:bg-violet-500/30">
        <Providers>
          {children}
          <PwaSetup />
          <ThemedToaster />
        </Providers>
      </body>
    </html>
  );
}
