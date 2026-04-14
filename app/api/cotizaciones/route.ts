import { NextRequest, NextResponse } from "next/server";
import { actualizarEstadoCotizacion, listarCotizaciones } from "@/lib/dataAccess";
import { EstadoCotizacion } from "@/lib/types";

export async function GET() {
  const cotizaciones = await listarCotizaciones();
  return NextResponse.json(cotizaciones);
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.id);
    const estado = body.estado as EstadoCotizacion;
    if (!id || !estado) {
      return NextResponse.json({ error: "id y estado requeridos" }, { status: 400 });
    }
    if (!["enviada", "aceptada", "rechazada"].includes(estado)) {
      return NextResponse.json({ error: "estado invalido" }, { status: 400 });
    }
    const ok = await actualizarEstadoCotizacion(id, estado);
    return NextResponse.json({ ok });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error" }, { status: 500 });
  }
}
