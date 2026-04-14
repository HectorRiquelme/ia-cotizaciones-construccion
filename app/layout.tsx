import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Asistente de Cotizaciones - Construccion Chile",
  description:
    "Asistente automatico de cotizaciones para empresa de construccion chilena",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-brand-600 rounded-md flex items-center justify-center text-white font-bold">
                CC
              </div>
              <div>
                <div className="font-bold text-gray-900">
                  Construcciones Cordillera
                </div>
                <div className="text-xs text-gray-500">
                  Asistente de Cotizaciones
                </div>
              </div>
            </Link>
            <nav className="flex gap-2">
              <Link href="/" className="btn btn-secondary text-sm">
                Cotizar
              </Link>
              <Link href="/admin" className="btn btn-secondary text-sm">
                Admin
              </Link>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
        <footer className="max-w-6xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
          Construcciones Cordillera &copy; {new Date().getFullYear()} - Hecho
          por Hector Riquelme
        </footer>
      </body>
    </html>
  );
}
