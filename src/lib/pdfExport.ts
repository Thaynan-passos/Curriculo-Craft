import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .trim()
    .replace(/\s+/g, '_');
  return cleaned || 'Curriculo_FolioCV';
}

/**
 * Exports the rendered A4 resume DOM element directly to a downloadable A4 .pdf file.
 * Uses html-to-image (SVG foreignObject) so Tailwind v4 oklch() colors and Google Fonts render accurately.
 */
export async function exportResumeToPdf(element: HTMLElement, fileTitle: string): Promise<void> {
  // Temporarily hide interactive edit-only affordances during capture
  element.setAttribute('data-exporting', 'true');

  try {
    // Wait for web fonts to settle
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const dataUrl = await toPng(element, {
      cacheBust: true,
      pixelRatio: 2.2,
      backgroundColor: '#ffffff',
      filter: (node) => {
        if (node instanceof HTMLElement && node.dataset.noExport === 'true') {
          return false;
        }
        return true;
      },
    });

    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = (e) => reject(e);
      img.src = dataUrl;
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const imgWidthMm = pageWidthMm;
    const imgHeightMm = (img.height * imgWidthMm) / img.width;

    if (imgHeightMm <= pageHeightMm + 1) {
      pdf.addImage(dataUrl, 'PNG', 0, 0, imgWidthMm, Math.min(imgHeightMm, pageHeightMm), undefined, 'FAST');
    } else {
      // Multi-page vertical slicing when content extends beyond 1 A4 sheet
      let remainingHeight = imgHeightMm;
      let yOffset = 0;
      let pageIndex = 0;

      while (remainingHeight > 0.5) {
        if (pageIndex > 0) {
          pdf.addPage('a4', 'portrait');
        }
        pdf.addImage(dataUrl, 'PNG', 0, yOffset, imgWidthMm, imgHeightMm, undefined, 'FAST');
        remainingHeight -= pageHeightMm;
        yOffset -= pageHeightMm;
        pageIndex += 1;
        if (pageIndex > 5) break; // safety cap
      }
    }

    pdf.save(`${sanitizeFileName(fileTitle)}.pdf`);
  } finally {
    element.removeAttribute('data-exporting');
  }
}

/**
 * Triggers native browser print dialog configured via @media print to A4 size,
 * producing selectable vector text ideal for strict ATS systems.
 */
export function triggerAtsPrintPdf(): void {
  window.print();
}

/**
 * Compresses an uploaded profile image into a crisp, lightweight square JPEG Data URL
 * so it fits comfortably inside Firestore's document size limits (< 180 KB).
 */
export async function compressProfileImage(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
      img.src = objectUrl;
    });

    const size = 280;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Falha ao processar imagem no navegador.');

    // Center-crop square
    const minDim = Math.min(img.width, img.height);
    const sx = (img.width - minDim) / 2;
    const sy = (img.height - minDim) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

    return canvas.toDataURL('image/jpeg', 0.8);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
