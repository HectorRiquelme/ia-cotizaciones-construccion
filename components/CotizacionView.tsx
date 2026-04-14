"use client";

import { Cotizacion, MATERIALES, TIPOS_TRABAJO } from "@/lib/types";
import { formatCLP, formatFecha } from "@/lib/format";
import { descargarCotizacionPDF } from "@/lib/pdf";

interface Props {
  cotizacion: Cotizacion;
}

function labelTipo(v: string) {
  return TIPOS_TRABAJO.find((t) => t.value === v)?.label || v;
}
function labelMaterial(v: string) {
  return MATERIALES.find((m) => m.value === v)?.label || v;
}

export default function CotizacionView({ cotizacion }: Props) {
  return (
    <div className="card">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-6 border-b border-gray-200">
        <div>
          <div className="text-sm text-gray-500">Folio</div>
          <h1 className="text-2xl font-bold text-gray-900">
            {cotizacion.folio}
          </h1>
          <div className="text-sm text-gray-500 mt-1">
            {formatFecha(cotizacion.created_at)}
          </div>
          <div className="mt-2 flex gap-2">
            <span className="badge bg-blue-100 text-blue-700">
              {cotizacion.estado.toUpperCase()}
            </span>
            <span className="badge bg-gray-100 text-gray-700">
              Generada por {cotizacion.generada_por === "llm" ? "LLM Provider" : "Motor local"}
            </span>
          </div>
        </div>
        <button
          onClick={() => descargarCotizacionPDF(cotizacion)}
          className="btn btn-primary"
        >
          Descargar PDF
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Cliente</h3>
          <div className="text-sm text-gray-700 space-y-1">
            <div>{cotizacion.cliente_nombre}</div>
            {cotizacion.cliente_email && <div>{cotizacion.cliente_email}</div>}
            {cotizacion.cliente_telefono && (
              <div>{cotizacion.cliente_telefono}</div>
            )}
            <div>Comuna: {cotizacion.comuna}</div>
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Proyecto</h3>
          <div className="text-sm text-gray-700 space-y-1">
            <div>Tipo: {labelTipo(cotizacion.tipo_trabajo)}</div>
            <div>Material: {labelMaterial(cotizacion.material_preferido)}</div>
            <div>Superficie: {cotizacion.metros_cuadrados} m2</div>
            {cotizacion.descripcion && (
              <div className="italic text-gray-600">
                "{cotizacion.descripcion}"
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-y border-gray-200 text-left text-gray-600">
              <th className="px-3 py-2">Codigo</th>
              <th className="px-3 py-2">Descripcion</th>
              <th className="px-3 py-2 text-right">Cantidad</th>
              <th className="px-3 py-2">Unidad</th>
              <th className="px-3 py-2 text-right">P. unit.</th>
              <th className="px-3 py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {cotizacion.items.map((it, i) => (
              <tr
                key={`${it.codigo}-${i}`}
                className="border-b border-gray-100"
              >
                <td className="px-3 py-2 font-mono text-xs">{it.codigo}</td>
                <td className="px-3 py-2">{it.nombre}</td>
                <td className="px-3 py-2 text-right">{it.cantidad}</td>
                <td className="px-3 py-2">{it.unidad}</td>
                <td className="px-3 py-2 text-right">
                  {formatCLP(it.precio_unitario)}
                </td>
                <td className="px-3 py-2 text-right font-medium">
                  {formatCLP(it.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-end">
        <div className="w-full md:w-80 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal neto</span>
            <span className="font-medium">
              {formatCLP(cotizacion.subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">IVA (19%)</span>
            <span className="font-medium">{formatCLP(cotizacion.iva)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
            <span>Total</span>
            <span className="text-brand-700">
              {formatCLP(cotizacion.total)}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs text-gray-500">
        Cotizacion referencial valida por 15 dias corridos. Los precios
        incluyen IVA y estan expresados en pesos chilenos (CLP). Los valores
        pueden variar segun visita tecnica a terreno.
      </p>
    </div>
  );
}
