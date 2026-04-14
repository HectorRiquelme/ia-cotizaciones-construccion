import { NextRequest, NextResponse } from "next/server";
import {
  actualizarPrecio,
  crearPrecio,
  eliminarPrecio,
  listarPrecios,
} from "@/lib/dataAccess";

export async function GET() {
  const precios = await listarPrecios();
  return NextResponse.json(precios);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.codigo || !body.nombre || !body.unidad || body.precio_clp == null) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
    }
    const nuevo = await crearPrecio({
      codigo: body.codigo,
      categoria: body.categoria || "material",
      nombre: body.nombre,
      unidad: body.unidad,
      precio_clp: Number(body.precio_clp),
      descripcion: body.descripcion,
      activo: true,
    });
    return NextResponse.json(nuevo);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.codigo || body.precio_clp == null) {
      return NextResponse.json({ error: "codigo y precio_clp requeridos" }, { status: 400 });
    }
    const actualizado = await actualizarPrecio(body.codigo, Number(body.precio_clp));
    if (!actualizado) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    return NextResponse.json(actualizado);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const codigo = url.searchParams.get("codigo");
    if (!codigo) {
      return NextResponse.json({ error: "codigo requerido" }, { status: 400 });
    }
    const ok = await eliminarPrecio(codigo);
    return NextResponse.json({ ok });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error" }, { status: 500 });
  }
}
