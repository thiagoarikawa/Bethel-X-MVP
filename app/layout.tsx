import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Bethel-X Faucet Portal",
  description: "Portal gamificado de incentivo com verificação via SMS",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}
