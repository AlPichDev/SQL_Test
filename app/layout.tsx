import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Зачет по SQL",
  description: "Приложение для сдачи зачета по SQL"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
