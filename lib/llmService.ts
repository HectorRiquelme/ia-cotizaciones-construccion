import { calcularCotizacionDeterministica } from "./cotizadorFallback";
import {
  ItemCotizacion,
  PrecioUnitario,
  SolicitudCotizacion,
} from "./types";

/**
 * Servicio LLM Provider generico.
 *
 * Si hay credenciales configuradas (LLM_PROVIDER_API_KEY + LLM_PROVIDER_URL)
 * se envia la solicitud junto con la tabla de precios al proveedor configurado
 * y se espera una respuesta JSON con el detalle de la cotizacion.
 *
 * Si no hay credenciales o la llamada falla, se usa el motor deterministico
 * local basado en la tabla de precios (fallback 100% funcional).
 */

export interface ResultadoCotizacion {
  items: ItemCotizacion[];
  subtotal: number;
  iva: number;
  total: number;
  generada_por: "llm" | "fallback";
}

function construirPrompt(solicitud: SolicitudCotizacion, precios: PrecioUnitario[]): string {
  const tablaPrecios = precios
    .map(
      (p) =>
        `${p.codigo} | ${p.categoria} | ${p.nombre} | ${p.unidad} | $${p.precio_clp}`
    )
    .join("\n");

  return `Eres un experto en presupuestos de construccion en Chile.
Genera una cotizacion detallada para la siguiente solicitud, usando EXCLUSIVAMENTE los codigos de la tabla de precios.

SOLICITUD:
- Tipo de trabajo: ${solicitud.tipo_trabajo}
- Metros cuadrados: ${solicitud.metros_cuadrados}
- Material preferido: ${solicitud.material_preferido}
- Comuna: ${solicitud.comuna}
- Descripcion: ${solicitud.descripcion || "(sin detalle adicional)"}

TABLA DE PRECIOS UNITARIOS (CLP):
${tablaPrecios}

Responde SOLO con un objeto JSON valido con esta estructura:
{
  "items": [
    {"codigo": "MAT-VOLC", "nombre": "...", "unidad": "m2", "cantidad": 40, "precio_unitario": 4200, "subtotal": 168000}
  ],
  "subtotal": 0,
  "iva": 0,
  "total": 0
}
El IVA debe ser el 19% del subtotal. Todos los montos en CLP enteros.`;
}

async function llamarProveedorLLM(
  solicitud: SolicitudCotizacion,
  precios: PrecioUnitario[]
): Promise<ResultadoCotizacion | null> {
  const apiKey = process.env.LLM_PROVIDER_API_KEY;
  const url = process.env.LLM_PROVIDER_URL;
  const model = process.env.LLM_PROVIDER_MODEL || "default";

  if (!apiKey || !url) return null;

  try {
    const prompt = construirPrompt(solicitud, precios);

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "Responde siempre con JSON valido." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!resp.ok) return null;

    const data = await resp.json();
    const content: string =
      data?.choices?.[0]?.message?.content ??
      data?.content?.[0]?.text ??
      data?.output_text ??
      "";

    if (!content) return null;

    // Extrae el primer bloque JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.items || !Array.isArray(parsed.items)) return null;

    const items: ItemCotizacion[] = parsed.items.map((it: any) => ({
      codigo: String(it.codigo || ""),
      nombre: String(it.nombre || ""),
      unidad: String(it.unidad || ""),
      cantidad: Number(it.cantidad || 0),
      precio_unitario: Number(it.precio_unitario || 0),
      subtotal: Number(it.subtotal || 0),
    }));

    const subtotal = Number(parsed.subtotal) || items.reduce((a, i) => a + i.subtotal, 0);
    const iva = Number(parsed.iva) || Math.round(subtotal * 0.19);
    const total = Number(parsed.total) || subtotal + iva;

    return { items, subtotal, iva, total, generada_por: "llm" };
  } catch (e) {
    return null;
  }
}

export async function generarCotizacion(
  solicitud: SolicitudCotizacion,
  precios: PrecioUnitario[]
): Promise<ResultadoCotizacion> {
  const resultadoLLM = await llamarProveedorLLM(solicitud, precios);
  if (resultadoLLM) return resultadoLLM;

  const calc = calcularCotizacionDeterministica(solicitud, precios);
  return { ...calc, generada_por: "fallback" };
}
