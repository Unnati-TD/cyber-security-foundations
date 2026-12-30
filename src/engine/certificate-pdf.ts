import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export interface CertificatePayload {
  studentName: string;
  completionDate: string;
  assessmentScore: number;
  completionId: string;
  courseName?: string;
}

/**
 * Generates a clean landscape A4 PDF completion certificate 100% locally in memory.
 * Zero network requests, zero server uploads.
 */
export async function generateCertificatePdf(payload: CertificatePayload): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([841.89, 595.28]); // A4 landscape
  const { width, height } = page.getSize();

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  // Soft background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: rgb(0.97, 0.98, 1.0),
  });

  // Outer cobalt frame
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: rgb(0.145, 0.388, 0.922),
    borderWidth: 5,
    color: rgb(1, 1, 1),
  });

  // Inner thin accent frame
  page.drawRectangle({
    x: 38,
    y: 38,
    width: width - 76,
    height: height - 76,
    borderColor: rgb(0.75, 0.85, 0.98),
    borderWidth: 1.5,
  });

  // Top cobalt header ribbon
  page.drawRectangle({
    x: 38,
    y: height - 118,
    width: width - 76,
    height: 80,
    color: rgb(0.145, 0.388, 0.922),
  });

  const drawCentered = (
    text: string,
    y: number,
    size: number,
    font: typeof fontBold,
    color: ReturnType<typeof rgb>
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (width - textWidth) / 2,
      y,
      size,
      font,
      color,
    });
  };

  const courseName = payload.courseName ?? 'Cyber Security Foundations';
  const safeName = payload.studentName.trim() || 'Learner';

  drawCentered('CYBER FOUNDATIONS LAB', height - 76, 18, fontBold, rgb(1, 1, 1));
  drawCentered(
    'Learn Cybersecurity by Doing',
    height - 98,
    11,
    fontRegular,
    rgb(0.86, 0.92, 1)
  );

  drawCentered(
    'Certificate of Completion - Cyber Security Foundations',
    height - 178,
    24,
    fontBold,
    rgb(0.06, 0.09, 0.16)
  );

  drawCentered('This certifies that', height - 226, 14, fontRegular, rgb(0.28, 0.33, 0.41));

  drawCentered(safeName, height - 278, 36, fontBold, rgb(0.145, 0.388, 0.922));

  // Decorative underline
  page.drawLine({
    start: { x: 200, y: height - 294 },
    end: { x: width - 200, y: height - 294 },
    thickness: 2,
    color: rgb(0.06, 0.72, 0.51),
  });

  drawCentered(
    `has successfully completed the interactive hands-on course`,
    height - 332,
    13,
    fontRegular,
    rgb(0.28, 0.33, 0.41)
  );

  drawCentered(courseName, height - 356, 18, fontBold, rgb(0.06, 0.09, 0.16));

  // Metric boxes row
  const boxY = height - 442;
  const boxes = [
    { label: 'ASSESSMENT SCORE', value: `${payload.assessmentScore} / 100` },
    { label: 'COMPLETION DATE', value: payload.completionDate },
    { label: 'LOCAL COMPLETION ID', value: payload.completionId },
  ];
  const boxWidth = 210;
  const gap = 24;
  const startX = (width - (boxWidth * 3 + gap * 2)) / 2;

  boxes.forEach((b, idx) => {
    const x = startX + idx * (boxWidth + gap);
    page.drawRectangle({
      x,
      y: boxY,
      width: boxWidth,
      height: 58,
      color: rgb(0.95, 0.97, 1.0),
      borderColor: rgb(0.82, 0.87, 0.94),
      borderWidth: 1.2,
    });
    const lw = fontBold.widthOfTextAtSize(b.label, 9);
    page.drawText(b.label, {
      x: x + (boxWidth - lw) / 2,
      y: boxY + 37,
      size: 9,
      font: fontBold,
      color: rgb(0.39, 0.45, 0.55),
    });
    const vw = fontBold.widthOfTextAtSize(b.value, 13);
    page.drawText(b.value, {
      x: x + (boxWidth - vw) / 2,
      y: boxY + 16,
      size: 13,
      font: fontBold,
      color: rgb(0.06, 0.09, 0.16),
    });
  });

  // Honest course-completion notice
  drawCentered(
    'This locally generated certificate confirms course completion within Cyber Foundations Lab.',
    84,
    10,
    fontRegular,
    rgb(0.39, 0.45, 0.55)
  );
  drawCentered(
    'It is an educational completion record and is not an accredited professional or government certification.',
    68,
    9.5,
    fontRegular,
    rgb(0.45, 0.51, 0.6)
  );

  return doc.save();
}
