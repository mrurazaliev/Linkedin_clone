import type { Metadata } from "next";
import "./globals.css";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { APP_NAME } from "@/shared/lib/brand";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Professional network: profiles, feed, connections, jobs, messages.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        {/* one provider for every shadcn/ui Tooltip; a short wait like LinkedIn's */}
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
      </body>
    </html>
  );
}
