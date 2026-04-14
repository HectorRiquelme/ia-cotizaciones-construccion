import { Cotizacion, EstadoCotizacion, PrecioUnitario } from "./types";
import { getSupabase } from "./supabaseClient";
import { getStore } from "./memoryStore";

/**
 * Capa de acceso a datos. Intenta Supabase primero; si no esta
 * configurado (o falla) usa un store en memoria para que la app
 * sea funcional sin credenciales.
 */

// ---------- PRECIOS ----------

export async function listarPrecios(): Promise<PrecioUnitario[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("precios_unitarios")
      .select("*")
      .eq("activo", true)
      .order("categoria", { ascending: true })
      .order("codigo", { ascending: true });
    if (!error && data) return data as PrecioUnitario[];
  }
  return getStore().precios.filter((p) => p.activo !== false);
}

export async function actualizarPrecio(
  codigo: string,
  precio_clp: number
): Promise<PrecioUnitario | null> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("precios_unitarios")
      .update({ precio_clp, updated_at: new Date().toISOString() })
      .eq("codigo", codigo)
      .select()
      .single();
    if (!error && data) return data as PrecioUnitario;
  }
  const store = getStore();
  const p = store.precios.find((x) => x.codigo === codigo);
  if (p) {
    p.precio_clp = precio_clp;
    return p;
  }
  return null;
}

export async function crearPrecio(
  precio: Omit<PrecioUnitario, "id">
): Promise<PrecioUnitario> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("precios_unitarios")
      .insert(precio)
      .select()
      .single();
    if (!error && data) return data as PrecioUnitario;
  }
  const store = getStore();
  const nuevo: PrecioUnitario = { ...precio, id: store.nextPrecioId++, activo: true };
  store.precios.push(nuevo);
  return nuevo;
}

export async function eliminarPrecio(codigo: string): Promise<boolean> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb
      .from("precios_unitarios")
      .update({ activo: false })
      .eq("codigo", codigo);
    if (!error) return true;
  }
  const store = getStore();
  const p = store.precios.find((x) => x.codigo === codigo);
  if (p) {
    p.activo = false;
    return true;
  }
  return false;
}

// ---------- COTIZACIONES ----------

export async function guardarCotizacion(c: Cotizacion): Promise<Cotizacion> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("cotizaciones")
      .insert(c)
      .select()
      .single();
    if (!error && data) return data as Cotizacion;
  }
  const store = getStore();
  const nueva: Cotizacion = {
    ...c,
    id: store.nextCotizacionId++,
    created_at: new Date().toISOString(),
  };
  store.cotizaciones.push(nueva);
  return nueva;
}

export async function listarCotizaciones(): Promise<Cotizacion[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("cotizaciones")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as Cotizacion[];
  }
  return [...getStore().cotizaciones].sort((a, b) =>
    (b.created_at || "").localeCompare(a.created_at || "")
  );
}

export async function actualizarEstadoCotizacion(
  id: number,
  estado: EstadoCotizacion
): Promise<boolean> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb
      .from("cotizaciones")
      .update({ estado, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (!error) return true;
  }
  const store = getStore();
  const c = store.cotizaciones.find((x) => x.id === id);
  if (c) {
    c.estado = estado;
    return true;
  }
  return false;
}
