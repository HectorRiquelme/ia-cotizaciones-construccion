import { Cotizacion, PrecioUnitario } from "./types";
import { PRECIOS_SEED } from "./preciosSeed";

/**
 * Almacenamiento en memoria usado cuando Supabase no esta configurado.
 * Persiste durante la vida del proceso.
 */
type Store = {
  precios: PrecioUnitario[];
  cotizaciones: Cotizacion[];
  nextPrecioId: number;
  nextCotizacionId: number;
};

const globalKey = "__asistente_cotizaciones_store__";

function initStore(): Store {
  return {
    precios: PRECIOS_SEED.map((p, i) => ({ ...p, id: i + 1, activo: true })),
    cotizaciones: [],
    nextPrecioId: PRECIOS_SEED.length + 1,
    nextCotizacionId: 1,
  };
}

export function getStore(): Store {
  const g = globalThis as unknown as Record<string, Store>;
  if (!g[globalKey]) {
    g[globalKey] = initStore();
  }
  return g[globalKey];
}
