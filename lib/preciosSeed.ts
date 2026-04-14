import { PrecioUnitario } from "./types";

/**
 * Precios unitarios de referencia - mercado chileno 2026.
 * Se usa cuando Supabase no esta configurado.
 */
export const PRECIOS_SEED: PrecioUnitario[] = [
  { codigo: "MAT-VOLC",   categoria: "material", nombre: "Plancha de volcanita 10mm",       unidad: "m2",     precio_clp: 4200,   descripcion: "Plancha yeso-carton estandar instalada" },
  { codigo: "MAT-INTE",   categoria: "material", nombre: "Plancha internit fibrocemento",   unidad: "m2",     precio_clp: 7800,   descripcion: "Plancha fibrocemento exterior/humedo" },
  { codigo: "MAT-LADR",   categoria: "material", nombre: "Ladrillo fiscal hecho a maquina", unidad: "m2",     precio_clp: 38500,  descripcion: "Muro de ladrillo con mortero" },
  { codigo: "MAT-HORM",   categoria: "material", nombre: "Hormigon H25 en obra",            unidad: "m3",     precio_clp: 145000, descripcion: "Hormigon premezclado H25 colocado" },
  { codigo: "MAT-CERA",   categoria: "material", nombre: "Ceramica nacional 45x45",         unidad: "m2",     precio_clp: 12500,  descripcion: "Ceramica gres nacional instalada" },
  { codigo: "MAT-PINT",   categoria: "material", nombre: "Pintura latex extra cubriente",   unidad: "m2",     precio_clp: 3200,   descripcion: "Dos manos latex incluye sello" },
  { codigo: "MAT-PISO",   categoria: "material", nombre: "Piso flotante AC4 8mm",           unidad: "m2",     precio_clp: 14800,  descripcion: "Piso laminado europeo" },
  { codigo: "MAT-TECH",   categoria: "material", nombre: "Cubierta zinc alum 0.35mm",       unidad: "m2",     precio_clp: 11200,  descripcion: "Plancha zinc-alum preformada" },
  { codigo: "MO-MAESTRO", categoria: "mano_obra",nombre: "Maestro mayor calificado",        unidad: "m2",     precio_clp: 18500,  descripcion: "Mano de obra maestro especializado" },
  { codigo: "MO-AYUD",    categoria: "mano_obra",nombre: "Ayudante de construccion",        unidad: "m2",     precio_clp: 9500,   descripcion: "Mano de obra auxiliar" },
  { codigo: "MO-GASFIT",  categoria: "mano_obra",nombre: "Gasfiter certificado",            unidad: "global", precio_clp: 380000, descripcion: "Instalaciones sanitarias basicas" },
  { codigo: "MO-ELEC",    categoria: "mano_obra",nombre: "Electricista SEC",                unidad: "global", precio_clp: 450000, descripcion: "Instalacion electrica certificada" },
  { codigo: "SER-FLETE",  categoria: "servicio", nombre: "Flete y acarreo",                 unidad: "global", precio_clp: 180000, descripcion: "Transporte de materiales a obra" },
  { codigo: "SER-PERM",   categoria: "servicio", nombre: "Permisos y tramites municipales", unidad: "global", precio_clp: 320000, descripcion: "Gestion de permisos DOM" },
  { codigo: "SER-ASEO",   categoria: "servicio", nombre: "Aseo y retiro escombros",         unidad: "m2",     precio_clp: 2800,   descripcion: "Limpieza final y retiro de residuos" },
];
