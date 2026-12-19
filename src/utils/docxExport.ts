import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from 'docx';
import type { ControlledDocument, DocumentVersion } from '../types/dms';

export async function exportDocumentToDocx(
  doc: ControlledDocument,
  version?: DocumentVersion
): Promise<void> {
  const activeVer =
    version ??
    doc.versions.find((v) => v.versionNumber === doc.currentVersion) ??
    doc.versions[doc.versions.length - 1];

  const lines = (activeVer?.contentText ?? doc.description)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const bodyParagraphs: Paragraph[] = lines.map((line) => {
    if (/^\d+\.\s+[A-Z]/.test(line) && line.length < 72) {
      return new Paragraph({
        text: line,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 100 },
      });
    }
    if (line.startsWith('- ')) {
      return new Paragraph({
        bullet: { level: 0 },
        children: [new TextRun({ text: line.slice(2), size: 21, font: 'Calibri' })],
        spacing: { after: 80 },
      });
    }
    return new Paragraph({
      children: [new TextRun({ text: line, size: 21, font: 'Calibri' })],
      spacing: { after: 120 },
    });
  });

  const borderStyle = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: 'D4DCD2',
  };

  const metadataTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'HELIXOR BIOPHARMACEUTICALS', bold: true, size: 20, color: '193D35' }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: 'Controlled Pharmaceutical Documentation (Demo Export)', size: 17, color: '69736E' }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: `Document ID: `, bold: true, size: 18 }),
                  new TextRun({ text: doc.id, size: 18 }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: `Version: `, bold: true, size: 18 }),
                  new TextRun({ text: activeVer?.versionNumber ?? doc.currentVersion, size: 18 }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Title: ', bold: true, size: 18 }),
                  new TextRun({ text: doc.title, size: 18 }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Status: ', bold: true, size: 18 }),
                  new TextRun({ text: activeVer?.status ?? doc.status, size: 18 }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Department / Owner: ', bold: true, size: 18 }),
                  new TextRun({ text: `${doc.department} — ${doc.ownerName}`, size: 18 }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Effective / Next Review: ', bold: true, size: 18 }),
                  new TextRun({ text: `${doc.effectiveDate} / ${doc.nextReviewDate}`, size: 18 }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const wordDoc = new Document({
    sections: [
      {
        children: [
          metadataTable,
          new Paragraph({ text: '', spacing: { after: 200 } }),
          ...bodyParagraphs,
          new Paragraph({ text: '', spacing: { before: 300 } }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'VERIDIAN INTERACTIVE DEMO EXPORT — Simulated pharmaceutical record for evaluation only.',
                italics: true,
                size: 16,
                color: '69736E',
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.id}_v${activeVer?.versionNumber ?? doc.currentVersion}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
