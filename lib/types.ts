export type TipoTrabajo =
  | "ampliacion"
  | "remodelacion"
  | "obra_nueva"
  | "terminaciones";

export type MaterialPreferido =
  | "volcanita"
  | "internit"
  | "ladrillo"
  | "hormigon";

export type EstadoCotizacion = "enviada" | "aceptada" | "rechazada";

export interface PrecioUnitario {
  id?: number;
  codigo: string;
  categoria: "material" | "mano_obra" | "servicio";
  nombre: string;
  unidad: string;
  precio_clp: number;
  descripcion?: string;
  activo?: boolean;
}

export interface ItemCotizacion {
  codigo: string;
  nombre: string;
  unidad: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface SolicitudCotizacion {
  cliente_nombre: string;
  cliente_email?: string;
  cliente_telefono?: string;
  tipo_trabajo: TipoTrabajo;
  metros_cuadrados: number;
  material_preferido: MaterialPreferido;
  comuna: string;
  descripcion?: string;
}

export interface Cotizacion {
  id?: number;
  folio: string;
  cliente_nombre: string;
  cliente_email?: string;
  cliente_telefono?: string;
  tipo_trabajo: TipoTrabajo;
  metros_cuadrados: number;
  material_preferido: MaterialPreferido;
  comuna: string;
  descripcion?: string;
  items: ItemCotizacion[];
  subtotal: number;
  iva: number;
  total: number;
  estado: EstadoCotizacion;
  generada_por: "llm" | "fallback";
  created_at?: string;
}

export const TIPOS_TRABAJO: { value: TipoTrabajo; label: string }[] = [
  { value: "ampliacion", label: "Ampliacion" },
  { value: "remodelacion", label: "Remodelacion" },
  { value: "obra_nueva", label: "Obra Nueva" },
  { value: "terminaciones", label: "Terminaciones" },
];

export const MATERIALES: { value: MaterialPreferido; label: string }[] = [
  { value: "volcanita", label: "Volcanita" },
  { value: "internit", label: "Internit" },
  { value: "ladrillo", label: "Ladrillo" },
  { value: "hormigon", label: "Hormigon" },
];
