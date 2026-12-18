import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Buzón de Santa · Escribe tu carta al Polo Norte",
  description:
    "Escribe tu carta a Santa y recibe su respuesta. Proyecto de los 12 días con Gemini de Código Facilito.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
