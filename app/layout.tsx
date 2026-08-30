import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "Personal Marketing OS",
  description: "Personal digital marketing command center",
  icons: {
    icon: "/pmo-logo.svg",
    shortcut: "/pmo-logo.svg",
    apple: "/pmo-logo.svg",
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>{children}</ThemeProvider></body></html>;
}
