import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CenaRadar BG",
  description: "Demo Bulgarian grocery price comparison app"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bg">
      <body>{children}</body>
    </html>
  );
}
