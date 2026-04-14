"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Cotizacion, EstadoCotizacion, PrecioUnitario } from "@/lib/types";
import { formatCLP, formatFecha } from "@/lib/format";

type Tab = "metricas" | "precios" | "historial";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("metricas");
  const [precios, setPrecios] = useState<PrecioUnitario[]>([]);
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [loading, setLoading] = useState(true);

  async function cargar() {
    setLoading(true);
    const [p, c] = await Promise.all([
      fetch("/api/precios").then((r) => r.json()),
      fetch("/api/cotizaciones").then((r) => r.json()),
    ]);
    setPrecios(p);
    setCotizaciones(c);
    setLoading(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  async function actualizarPrecio(codigo: string, precio_clp: number) {
    await fetch("/api/precios", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo, precio_clp }),
    });
    await cargar();
  }

  async function cambiarEstado(id: number, estado: EstadoCotizacion) {
    await fetch("/api/cotizaciones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, estado }),
    });
    await cargar();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Panel de administracion</h1>
        <p className="text-sm text-gray-600">
          Gestiona la tabla de precios, revisa el historial y metricas de
          cotizaciones.
        </p>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        {([
          { k: "metricas", label: "Metricas" },
          { k: "precios", label: "Tabla de precios" },
          { k: "historial", label: "Historial" },
        ] as { k: Tab; label: string }[]).map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
              tab === t.k
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-gray-500 py-12">Cargando...</div>
      ) : (
        <>
          {tab === "metricas" && <Metricas cotizaciones={cotizaciones} />}
          {tab === "precios" && (
            <PreciosTable precios={precios} onUpdate={actualizarPrecio} />
          )}
          {tab === "historial" && (
            <Historial
              cotizaciones={cotizaciones}
              onEstado={cambiarEstado}
            />
          )}
        </>
      )}

      <div>
        <Link href="/" className="text-sm text-brand-700 hover:underline">
          &larr; Volver al formulario
        </Link>
      </div>
    </div>
  );
}

function Metricas({ cotizaciones }: { cotizaciones: Cotizacion[] }) {
  const stats = useMemo(() => {
    const total = cotizaciones.length;
    const aceptadas = cotizaciones.filter((c) => c.estado === "aceptada").length;
    const rechazadas = cotizaciones.filter((c) => c.estado === "rechazada").length;
    const enviadas = cotizaciones.filter((c) => c.estado === "enviada").length;
    const montoAceptado = cotizaciones
      .filter((c) => c.estado === "aceptada")
      .reduce((a, c) => a + c.total, 0);
    const montoTotal = cotizaciones.reduce((a, c) => a + c.total, 0);
    const ticketPromedio = total > 0 ? Math.round(montoTotal / total) : 0;
    const tasaConversion =
      total > 0 ? Math.round((aceptadas / total) * 100) : 0;
    return {
      total,
      aceptadas,
      rechazadas,
      enviadas,
      montoAceptado,
      montoTotal,
      ticketPromedio,
      tasaConversion,
    };
  }, [cotizaciones]);

  const card = (label: string, value: string, sub?: string) => (
    <div className="card">
      <div className="text-xs uppercase text-gray-500">{label}</div>
      <div className="text-2xl font-bold text-gray-900 mt-1">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );

  return (
    <div className="grid md:grid-cols-4 gap-4">
      {card("Total cotizaciones", String(stats.total))}
      {card("Aceptadas", String(stats.aceptadas), `${stats.tasaConversion}% conversion`)}
      {card("Pendientes", String(stats.enviadas))}
      {card("Rechazadas", String(stats.rechazadas))}
      {card("Monto cotizado", formatCLP(stats.montoTotal))}
      {card("Monto aceptado", formatCLP(stats.montoAceptado))}
      {card("Ticket promedio", formatCLP(stats.ticketPromedio))}
      {card("Tasa conversion", `${stats.tasaConversion}%`)}
    </div>
  );
}

function PreciosTable({
  precios,
  onUpdate,
}: {
  precios: PrecioUnitario[];
  onUpdate: (codigo: string, precio: number) => void;
}) {
  const [editing, setEditing] = useState<Record<string, string>>({});

  function setVal(codigo: string, v: string) {
    setEditing((e) => ({ ...e, [codigo]: v }));
  }

  function guardar(p: PrecioUnitario) {
    const v = Number(editing[p.codigo]);
    if (!isNaN(v) && v > 0 && v !== p.precio_clp) {
      onUpdate(p.codigo, v);
    }
    setEditing((e) => {
      const c = { ...e };
      delete c[p.codigo];
      return c;
    });
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 text-left text-gray-600 border-b border-gray-200">
            <th className="px-3 py-2">Codigo</th>
            <th className="px-3 py-2">Categoria</th>
            <th className="px-3 py-2">Nombre</th>
            <th className="px-3 py-2">Unidad</th>
            <th className="px-3 py-2 text-right">Precio (CLP)</th>
            <th className="px-3 py-2"></th>
          </tr>
        </thead>
        <tbody>
          {precios.map((p) => (
            <tr key={p.codigo} className="border-b border-gray-100">
              <td className="px-3 py-2 font-mono text-xs">{p.codigo}</td>
              <td className="px-3 py-2">
                <span className="badge bg-gray-100 text-gray-700">
                  {p.categoria}
                </span>
              </td>
              <td className="px-3 py-2">{p.nombre}</td>
              <td className="px-3 py-2">{p.unidad}</td>
              <td className="px-3 py-2 text-right">
                <input
                  type="number"
                  className="input text-right"
                  value={editing[p.codigo] ?? p.precio_clp}
                  onChange={(e) => setVal(p.codigo, e.target.value)}
                />
              </td>
              <td className="px-3 py-2 text-right">
                <button
                  className="btn btn-primary text-xs"
                  onClick={() => guardar(p)}
                  disabled={
                    editing[p.codigo] == null ||
                    Number(editing[p.codigo]) === p.precio_clp
                  }
                >
                  Guardar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Historial({
  cotizaciones,
  onEstado,
}: {
  cotizaciones: Cotizacion[];
  onEstado: (id: number, estado: EstadoCotizacion) => void;
}) {
  if (cotizaciones.length === 0) {
    return (
      <div className="card text-center text-gray-500">
        Aun no se han generado cotizaciones.
      </div>
    );
  }
  const color: Record<EstadoCotizacion, string> = {
    enviada: "bg-blue-100 text-blue-700",
    aceptada: "bg-green-100 text-green-700",
    rechazada: "bg-red-100 text-red-700",
  };
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 text-left text-gray-600 border-b border-gray-200">
            <th className="px-3 py-2">Folio</th>
            <th className="px-3 py-2">Fecha</th>
            <th className="px-3 py-2">Cliente</th>
            <th className="px-3 py-2">Comuna</th>
            <th className="px-3 py-2">Tipo</th>
            <th className="px-3 py-2 text-right">m2</th>
            <th className="px-3 py-2 text-right">Total</th>
            <th className="px-3 py-2">Estado</th>
            <th className="px-3 py-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {cotizaciones.map((c) => (
            <tr key={c.id} className="border-b border-gray-100">
              <td className="px-3 py-2 font-mono text-xs">{c.folio}</td>
              <td className="px-3 py-2 text-xs text-gray-500">
                {formatFecha(c.created_at)}
              </td>
              <td className="px-3 py-2">{c.cliente_nombre}</td>
              <td className="px-3 py-2">{c.comuna}</td>
              <td className="px-3 py-2">{c.tipo_trabajo}</td>
              <td className="px-3 py-2 text-right">{c.metros_cuadrados}</td>
              <td className="px-3 py-2 text-right font-medium">
                {formatCLP(c.total)}
              </td>
              <td className="px-3 py-2">
                <span className={`badge ${color[c.estado]}`}>{c.estado}</span>
              </td>
              <td className="px-3 py-2">
                <div className="flex gap-1">
                  <button
                    className="btn btn-secondary text-xs"
                    onClick={() => c.id && onEstado(c.id, "aceptada")}
                    disabled={c.estado === "aceptada"}
                  >
                    Aceptar
                  </button>
                  <button
                    className="btn btn-secondary text-xs"
                    onClick={() => c.id && onEstado(c.id, "rechazada")}
                    disabled={c.estado === "rechazada"}
                  >
                    Rechazar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
