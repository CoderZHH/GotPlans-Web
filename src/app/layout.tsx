import type { Metadata } from "next";
import "./globals.css";
import { SiteProvider } from "@/components/SiteContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://gotplans.top"),
  title: "有事么 · GotPlans?",
  description:
    "发个微信，事情全记好。支持 Mac、iPhone、iPad 与 Apple Watch 的全端待办、笔记、课表与专注工具。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="paper-grain min-h-screen antialiased">
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
