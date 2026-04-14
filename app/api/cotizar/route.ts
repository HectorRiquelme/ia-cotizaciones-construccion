import { NextRequest, NextResponse } from "next/server";
import { listarPrecios, guardarCotizacion } from "@/lib/dataAccess";
import { generarCotizacion } from "@/lib/llmService";
import { formatFolio } from "@/lib/format";
import { Cotizacion, SolicitudCotizacion } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SolicitudCotizacion;

    // Validacion minima
    if (!body.cliente_nombre || !body.tipo_trabajo || !body.material_preferido) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios" },
        { status: 400 }
      );
    }
    if (!body.metros_cuadrados || Number(body.metros_cuadrados) <= 0) {
      return NextResponse.json(
        { error: "Los metros cuadrados deben ser mayor a 0" },
        { status: 400 }
      );
    }

    const precios = await listarPrecios();
    const resultado = await generarCotizacion(body, precios);

    const cotizacion: Cotizacion = {
      folio: formatFolio(),
      cliente_nombre: body.cliente_nombre,
      cliente_email: body.cliente_email || undefined,
      cliente_telefono: body.cliente_telefono || undefined,
      tipo_trabajo: body.tipo_trabajo,
      metros_cuadrados: Number(body.metros_cuadrados),
      material_preferido: body.material_preferido,
      comuna: body.comuna,
      descripcion: body.descripcion || undefined,
      items: resultado.items,
      subtotal: resultado.subtotal,
      iva: resultado.iva,
      total: resultado.total,
      estado: "enviada",
      generada_por: resultado.generada_por,
    };

    const guardada = await guardarCotizacion(cotizacion);
    return NextResponse.json(guardada);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Error al generar cotizacion" },
      { status: 500 }
    );
  }
}
