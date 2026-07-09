import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lychnidia Menu",
  description: "Digital restaurant menu for Lychnidia.",
  icons: {
    icon: "/images/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mk">
      <body>{children}</body>
    </html>
  );
}
