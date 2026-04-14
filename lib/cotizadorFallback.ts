import {
  ItemCotizacion,
  MaterialPreferido,
  PrecioUnitario,
  SolicitudCotizacion,
  TipoTrabajo,
} from "./types";

/**
 * Motor deterministico de cotizacion.
 * Calcula items, cantidades y subtotales a partir de la tabla de precios
 * sin depender de un LLM externo. Se usa como fallback.
 */

// Factores de complejidad por tipo de trabajo (aumentan mano de obra y servicios)
const FACTOR_TRABAJO: Record<TipoTrabajo, number> = {
  ampliacion: 1.15,
  remodelacion: 1.05,
  obra_nueva: 1.3,
  terminaciones: 0.85,
};

// Mapea material preferido al codigo de material estructural principal
const CODIGO_MATERIAL: Record<MaterialPreferido, string> = {
  volcanita: "MAT-VOLC",
  internit: "MAT-INTE",
  ladrillo: "MAT-LADR",
  hormigon: "MAT-HORM",
};

// Para obras nuevas o ampliaciones usamos hormigon como estructura base
const REQUIERE_HORMIGON: TipoTrabajo[] = ["obra_nueva", "ampliacion"];

function precioPorCodigo(precios: PrecioUnitario[], codigo: string): PrecioUnitario | undefined {
  return precios.find((p) => p.codigo === codigo);
}

function redondear(n: number): number {
  return Math.round(n);
}

export function calcularCotizacionDeterministica(
  solicitud: SolicitudCotizacion,
  precios: PrecioUnitario[]
): { items: ItemCotizacion[]; subtotal: number; iva: number; total: number } {
  const m2 = Math.max(1, Number(solicitud.metros_cuadrados) || 0);
  const factor = FACTOR_TRABAJO[solicitud.tipo_trabajo] ?? 1;
  const items: ItemCotizacion[] = [];

  const agregar = (
    precio: PrecioUnitario | undefined,
    cantidad: number,
    notaCantidad?: string
  ) => {
    if (!precio) return;
    const cant = Number(cantidad.toFixed(2));
    const subtotal = redondear(cant * precio.precio_clp);
    items.push({
      codigo: precio.codigo,
      nombre: notaCantidad ? `${precio.nombre} (${notaCantidad})` : precio.nombre,
      unidad: precio.unidad,
      cantidad: cant,
      precio_unitario: precio.precio_clp,
      subtotal,
    });
  };

  // 1. Material principal segun preferencia del cliente
  const matPrincipal = precioPorCodigo(precios, CODIGO_MATERIAL[solicitud.material_preferido]);
  if (matPrincipal) {
    const cantidad = matPrincipal.unidad === "m3" ? m2 * 0.15 : m2;
    agregar(matPrincipal, cantidad);
  }

  // 2. Hormigon estructural adicional para obra nueva / ampliacion
  if (REQUIERE_HORMIGON.includes(solicitud.tipo_trabajo) && solicitud.material_preferido !== "hormigon") {
    agregar(precioPorCodigo(precios, "MAT-HORM"), m2 * 0.12, "radier y fundaciones");
  }

  // 3. Terminaciones (siempre)
  agregar(precioPorCodigo(precios, "MAT-PINT"), m2);
  agregar(precioPorCodigo(precios, "MAT-PISO"), m2 * 0.7);
  if (solicitud.tipo_trabajo === "terminaciones" || solicitud.tipo_trabajo === "remodelacion") {
    agregar(precioPorCodigo(precios, "MAT-CERA"), m2 * 0.3);
  }

  // 4. Techumbre para obra nueva / ampliacion
  if (REQUIERE_HORMIGON.includes(solicitud.tipo_trabajo)) {
    agregar(precioPorCodigo(precios, "MAT-TECH"), m2 * 1.1, "cubierta");
  }

  // 5. Mano de obra
  const maestro = precioPorCodigo(precios, "MO-MAESTRO");
  const ayudante = precioPorCodigo(precios, "MO-AYUD");
  if (maestro) agregar(maestro, m2 * factor);
  if (ayudante) agregar(ayudante, m2 * factor);

  // 6. Instalaciones para obra nueva / ampliacion
  if (REQUIERE_HORMIGON.includes(solicitud.tipo_trabajo)) {
    agregar(precioPorCodigo(precios, "MO-GASFIT"), 1);
    agregar(precioPorCodigo(precios, "MO-ELEC"), 1);
  }

  // 7. Servicios generales
  agregar(precioPorCodigo(precios, "SER-FLETE"), 1);
  if (REQUIERE_HORMIGON.includes(solicitud.tipo_trabajo)) {
    agregar(precioPorCodigo(precios, "SER-PERM"), 1);
  }
  agregar(precioPorCodigo(precios, "SER-ASEO"), m2);

  const subtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
  const iva = Math.round(subtotal * 0.19);
  const total = subtotal + iva;

  return { items, subtotal, iva, total };
}
