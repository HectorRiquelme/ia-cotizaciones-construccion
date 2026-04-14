"use client";

import { Cotizacion, MATERIALES, TIPOS_TRABAJO } from "./types";
import { formatCLP, formatFecha } from "./format";

function labelTipo(v: string) {
  return TIPOS_TRABAJO.find((t) => t.value === v)?.label || v;
}
function labelMaterial(v: string) {
  return MATERIALES.find((m) => m.value === v)?.label || v;
}

export async function descargarCotizacionPDF(cotizacion: Cotizacion) {
  const { default: jsPDF } = await import("jspdf");
  const autoTableMod: any = await import("jspdf-autotable");
  const autoTable = autoTableMod.default || autoTableMod;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 40;
  let y = 40;

  // Encabezado empresa
  doc.setFillColor(234, 88, 12); // brand-600
  doc.rect(0, 0, 595, 70, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("Construcciones Cordillera", marginX, 35);
  doc.setFontSize(10);
  doc.text("Asistente de Cotizaciones - Chile", marginX, 52);

  y = 100;
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(14);
  doc.text(`Cotizacion ${cotizacion.folio}`, marginX, y);
  y += 18;
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text(`Fecha: ${formatFecha(cotizacion.created_at)}`, marginX, y);
  y += 14;
  doc.text(`Estado: ${cotizacion.estado.toUpperCase()}`, marginX, y);
  y += 20;

  // Datos cliente y proyecto
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(11);
  doc.text("Cliente:", marginX, y);
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  y += 14;
  doc.text(cotizacion.cliente_nombre, marginX, y);
  if (cotizacion.cliente_email) {
    y += 12;
    doc.text(cotizacion.cliente_email, marginX, y);
  }
  if (cotizacion.cliente_telefono) {
    y += 12;
    doc.text(cotizacion.cliente_telefono, marginX, y);
  }
  y += 12;
  doc.text(`Comuna: ${cotizacion.comuna}`, marginX, y);

  // Proyecto (columna derecha)
  let yr = y - (cotizacion.cliente_email ? 12 : 0) - (cotizacion.cliente_telefono ? 12 : 0) - 12;
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(11);
  doc.text("Proyecto:", 320, yr);
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  yr += 14;
  doc.text(`Tipo: ${labelTipo(cotizacion.tipo_trabajo)}`, 320, yr);
  yr += 12;
  doc.text(`Material: ${labelMaterial(cotizacion.material_preferido)}`, 320, yr);
  yr += 12;
  doc.text(`Superficie: ${cotizacion.metros_cuadrados} m2`, 320, yr);

  y = Math.max(y, yr) + 24;

  // Tabla de items
  autoTable(doc, {
    startY: y,
    head: [["Codigo", "Descripcion", "Cant.", "Unidad", "P. Unit.", "Subtotal"]],
    body: cotizacion.items.map((it) => [
      it.codigo,
      it.nombre,
      String(it.cantidad),
      it.unidad,
      formatCLP(it.precio_unitario),
      formatCLP(it.subtotal),
    ]),
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [234, 88, 12], textColor: 255 },
    columnStyles: {
      2: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "right" },
    },
    margin: { left: marginX, right: marginX },
  });

  const finalY = (doc as any).lastAutoTable?.finalY || y + 40;
  let ty = finalY + 20;

  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  doc.text("Subtotal neto:", 380, ty);
  doc.text(formatCLP(cotizacion.subtotal), 555, ty, { align: "right" });
  ty += 14;
  doc.text("IVA (19%):", 380, ty);
  doc.text(formatCLP(cotizacion.iva), 555, ty, { align: "right" });
  ty += 18;
  doc.setFontSize(13);
  doc.setTextColor(20, 20, 20);
  doc.text("TOTAL:", 380, ty);
  doc.setTextColor(234, 88, 12);
  doc.text(formatCLP(cotizacion.total), 555, ty, { align: "right" });

  ty += 30;
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(
    "Cotizacion referencial valida por 15 dias corridos. Los precios incluyen IVA y estan expresados en CLP.",
    marginX,
    ty
  );

  doc.save(`${cotizacion.folio}.pdf`);
}
