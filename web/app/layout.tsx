import type { Metadata } from "next";
import "./globals.css";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { APP_NAME } from "@/shared/lib/brand";
import { LangProvider } from "@/shared/lib/i18n-client";
import { getLang } from "@/shared/lib/i18n-server";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Professional network: profiles, feed, connections, jobs, messages.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body className="min-h-screen font-sans">
        {/* one provider for every shadcn/ui Tooltip; a short wait like LinkedIn's */}
        <LangProvider lang={lang}>
          <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        </LangProvider>
      </body>
    </html>
  );
}
