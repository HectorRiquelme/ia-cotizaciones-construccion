"use client";

import { useState } from "react";
import {
  Cotizacion,
  MATERIALES,
  MaterialPreferido,
  SolicitudCotizacion,
  TIPOS_TRABAJO,
  TipoTrabajo,
} from "@/lib/types";
import CotizacionView from "@/components/CotizacionView";

const initialForm: SolicitudCotizacion = {
  cliente_nombre: "",
  cliente_email: "",
  cliente_telefono: "",
  tipo_trabajo: "remodelacion",
  metros_cuadrados: 50,
  material_preferido: "volcanita",
  comuna: "",
  descripcion: "",
};

export default function Home() {
  const [form, setForm] = useState<SolicitudCotizacion>(initialForm);
  const [loading, setLoading] = useState(false);
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof SolicitudCotizacion>(
    k: K,
    v: SolicitudCotizacion[K]
  ) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCotizacion(null);
    try {
      const resp = await fetch("/api/cotizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Error generando cotizacion");
      } else {
        setCotizacion(data);
      }
    } catch (err: any) {
      setError(err?.message || "Error de red");
    } finally {
      setLoading(false);
    }
  }

  function nuevaCotizacion() {
    setCotizacion(null);
    setForm(initialForm);
  }

  if (cotizacion) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={nuevaCotizacion}>
            Nueva cotizacion
          </button>
        </div>
        <CotizacionView cotizacion={cotizacion} />
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2">
        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Solicita tu cotizacion
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Completa el formulario y recibiras al instante una cotizacion
            detallada con items, precios, IVA (19%) y total en CLP.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="label">Nombre completo *</label>
                <input
                  required
                  className="input"
                  value={form.cliente_nombre}
                  onChange={(e) => update("cliente_nombre", e.target.value)}
                  placeholder="Juan Perez"
                />
              </div>
              <div>
                <label className="label">Comuna *</label>
                <input
                  required
                  className="input"
                  value={form.comuna}
                  onChange={(e) => update("comuna", e.target.value)}
                  placeholder="Providencia"
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={form.cliente_email}
                  onChange={(e) => update("cliente_email", e.target.value)}
                  placeholder="juan@correo.cl"
                />
              </div>
              <div>
                <label className="label">Telefono</label>
                <input
                  className="input"
                  value={form.cliente_telefono}
                  onChange={(e) => update("cliente_telefono", e.target.value)}
                  placeholder="+56 9 1234 5678"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="label">Tipo de trabajo *</label>
                <select
                  className="input"
                  value={form.tipo_trabajo}
                  onChange={(e) =>
                    update("tipo_trabajo", e.target.value as TipoTrabajo)
                  }
                >
                  {TIPOS_TRABAJO.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Metros cuadrados *</label>
                <input
                  required
                  type="number"
                  min={1}
                  className="input"
                  value={form.metros_cuadrados}
                  onChange={(e) =>
                    update("metros_cuadrados", Number(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="label">Material preferido *</label>
                <select
                  className="input"
                  value={form.material_preferido}
                  onChange={(e) =>
                    update(
                      "material_preferido",
                      e.target.value as MaterialPreferido
                    )
                  }
                >
                  {MATERIALES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label">Descripcion adicional</label>
              <textarea
                className="input"
                rows={4}
                value={form.descripcion}
                onChange={(e) => update("descripcion", e.target.value)}
                placeholder="Detalles del proyecto, plazos, requerimientos especiales..."
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-md text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? "Generando cotizacion..." : "Generar cotizacion"}
            </button>
          </form>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-2">Como funciona</h2>
          <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
            <li>Completas el formulario</li>
            <li>El asistente consulta la tabla de precios</li>
            <li>Se genera cotizacion detallada con IVA</li>
            <li>Puedes descargarla como PDF</li>
            <li>Queda registrada para seguimiento</li>
          </ol>
        </div>
        <div className="card bg-brand-50 border-brand-100">
          <h2 className="font-bold text-brand-900 mb-2">
            Precios mercado 2026
          </h2>
          <p className="text-sm text-brand-900">
            Tabla de precios unitarios actualizada para el mercado chileno con
            IVA 19% incluido en el total final.
          </p>
        </div>
      </aside>
    </div>
  );
}
