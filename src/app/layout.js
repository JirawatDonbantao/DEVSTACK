import "./globals.css";
import { CompareTray } from "@/components/compare/compare-tray";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/toaster";

export const metadata = {
  title: "DEVSTACK — Choose your project's tools",
  description:
    "Understand what each web development tool does, compare trade-offs and start from a stack that fits your project.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full bg-background text-foreground">
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <a href="#main-content" className="sr-only z-50 rounded-md bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to main content</a>
            <SiteHeader />
            <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">{children}</main>
            <SiteFooter />
            <CompareTray />
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
