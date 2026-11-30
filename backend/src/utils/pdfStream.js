import PDFDocument from 'pdfkit';

/**
 * Módulo 3: Gestión de Archivos y Streams
 * Genera un Ticket VIP en PDF basado únicamente en el Código Único de Verificación
 * (sin QR) incluyendo Fecha, Hora y Ubicación, y lo transmite mediante Stream HTTP.
 */
export const generarPaseStream = (datosUsuario, datosEvento, res) => {
  const doc = new PDFDocument({ size: 'A5', layout: 'landscape', margin: 0 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=pase-${datosEvento.codigo}.pdf`
  );

  doc.pipe(res);

  const width = doc.page.width;
  const height = doc.page.height;
  const stubX = 435;

  // Fondo general y tarjeta principal
  doc.rect(0, 0, width, height).fill('#F1F5F9');
  doc.roundedRect(18, 18, width - 36, height - 36, 14).fill('#FFFFFF');
  doc.roundedRect(18, 18, width - 36, height - 36, 14).lineWidth(1.5).stroke('#CBD5E1');

  // Cabecera oscura izquierda
  doc.save();
  doc.roundedRect(18, 18, stubX - 18, 78, 14).clip();
  doc.rect(18, 18, stubX - 18, 78).fill('#0F172A');
  doc.restore();
  doc.rect(18, 92, stubX - 18, 4).fill('#4F46E5');

  doc.font('Helvetica-Bold').fontSize(18).fillColor('#FFFFFF').text('EVENTPASS', 38, 36);
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#34D399').text('PASE OFICIAL DE ACCESO', 38, 60, {
    characterSpacing: 1.5
  });
  doc.font('Helvetica').fontSize(8).fillColor('#94A3B8').text('EDICIÓN 2026', 340, 42);

  // Detalles del evento
  doc.font('Helvetica-Bold').fontSize(14.5).fillColor('#0F172A').text(datosEvento.titulo, 38, 112, {
    width: stubX - 60,
    lineGap: 2
  });

  const infoY = 172;
  doc.roundedRect(38, infoY, stubX - 60, 62, 8).fill('#F8FAFC');
  doc.roundedRect(38, infoY, stubX - 60, 62, 8).lineWidth(1).stroke('#E2E8F0');

  const fechaHoraTexto = datosEvento.hora
    ? `${datosEvento.fecha} • ${datosEvento.hora} hrs`
    : datosEvento.fecha;

  doc.font('Helvetica-Bold').fontSize(8).fillColor('#6366F1').text('FECHA Y HORA DEL EVENTO', 50, infoY + 10);
  doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(fechaHoraTexto, 50, infoY + 22);

  doc.font('Helvetica-Bold').fontSize(8).fillColor('#6366F1').text('UBICACIÓN / SALA', 50, infoY + 37);
  doc.font('Helvetica').fontSize(9.5).fillColor('#334155').text(datosEvento.lugar, 50, infoY + 48, {
    width: stubX - 85,
    ellipsis: true
  });

  // Datos del alumno
  const userY = 252;
  doc.font('Helvetica-Bold').fontSize(8).fillColor('#64748B').text('ALUMNO REGISTRADO', 38, userY);
  doc.font('Helvetica-Bold').fontSize(13).fillColor('#0F172A').text(datosUsuario.nombre, 38, userY + 12);
  doc.font('Helvetica').fontSize(9.5).fillColor('#475569').text(datosUsuario.email, 38, userY + 29);

  doc.font('Helvetica').fontSize(7.5).fillColor('#94A3B8').text(
    'Presenta tu código alfanumérico al validador en la puerta del evento.',
    38,
    height - 42
  );

  // Línea punteada de corte
  doc.save();
  doc.moveTo(stubX, 26).lineTo(stubX, height - 26).dash(5, { space: 4 }).lineWidth(1.2).stroke('#94A3B8');
  doc.restore();
  doc.circle(stubX, 18, 9).fill('#F1F5F9');
  doc.circle(stubX, height - 18, 9).fill('#F1F5F9');

  // Talón derecho (Solo Código de Acceso)
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#4F46E5').text('CONTROL DE ACCESO', stubX + 16, 42, {
    width: width - stubX - 38,
    align: 'center'
  });

  doc.roundedRect(stubX + 18, 70, width - stubX - 46, 56, 8).fill('#EEF2FF');
  doc.roundedRect(stubX + 18, 70, width - stubX - 46, 56, 8).lineWidth(1).stroke('#C7D2FE');

  doc.font('Helvetica').fontSize(7.5).fillColor('#4338CA').text('CÓDIGO ÚNICO', stubX + 18, 80, {
    width: width - stubX - 46,
    align: 'center'
  });
  doc.font('Helvetica-Bold').fontSize(13).fillColor('#1E1B4B').text(datosEvento.codigo, stubX + 18, 97, {
    width: width - stubX - 46,
    align: 'center'
  });

  // Barras decorativas de ticket
  const barStartX = stubX + 34;
  const barY = 148;
  const pattern = [3, 1, 2, 4, 1, 2, 3, 1, 1, 3, 2, 1, 4, 2, 1, 2, 3];
  let currentX = barStartX;
  pattern.forEach((w, idx) => {
    if (idx % 2 === 0) {
      doc.rect(currentX, barY, w * 1.6, 155).fill('#1E293B');
    }
    currentX += w * 2.4;
  });

  // Sello de estado
  doc.roundedRect(stubX + 24, height - 78, width - stubX - 58, 26, 6).fill('#DCFCE7');
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#15803D').text('✓ CÓDIGO VÁLIDO', stubX + 24, height - 69, {
    width: width - stubX - 58,
    align: 'center'
  });

  doc.end();
};
