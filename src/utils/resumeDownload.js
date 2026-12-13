/**
 * Generates and downloads a real ATS-readable PDF (.pdf) for any resume in the Vault.
 * If the resume has uploaded PDF data (fileDataUrl), downloads the original PDF directly.
 */

function sanitizePdfText(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxCharsPerLine) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    if ((current + ' ' + words[i]).length <= maxCharsPerLine) {
      current += ' ' + words[i];
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function buildPdfBlobFromResume(resume, student) {
  const structured = resume?.structuredData || {};
  const name = structured.fullName || student?.name || 'Student Candidate';
  const usn = structured.usn || student?.usn || '';
  const branchFull = structured.branchFullName || student?.branchFullName || student?.branch || 'Engineering';
  const email = structured.email || student?.email || '';
  const phone = structured.phone || student?.phone || '';
  const linkedin = structured.linkedin || '';
  const github = structured.github || '';
  const portfolio = structured.portfolio || '';
  const cgpa = structured.cgpa !== undefined && structured.cgpa !== '' ? structured.cgpa : student?.cgpa;
  const tenth = structured.tenthPercentage || student?.tenthPercentage || '';
  const twelfth = structured.twelfthPercentage || student?.twelfthPercentage || '';
  const backlogs = structured.activeBacklogs ?? student?.activeBacklogs ?? 0;

  const summary = structured.summary || resume?.summary || '';
  const skills = Array.isArray(structured.skills) && structured.skills.length > 0
    ? structured.skills
    : Array.isArray(resume?.tags) ? resume.tags : [];
  const projects = Array.isArray(structured.projects) ? structured.projects.filter(p => p?.title?.trim()) : [];
  const internships = Array.isArray(structured.internships) ? structured.internships.filter(i => i?.role?.trim() || i?.company?.trim()) : [];
  const certifications = Array.isArray(structured.certifications)
    ? structured.certifications.filter(Boolean)
    : typeof structured.certifications === 'string'
      ? structured.certifications.split('\n').map(s => s.trim()).filter(Boolean)
      : [];

  // A4 page: 595 x 842 pt
  const PAGE_WIDTH = 595;
  const PAGE_HEIGHT = 842;
  const MARGIN_X = 48;
  const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
  const TOP_Y = 792;
  const BOTTOM_Y = 52;

  const pages = [[]];
  let y = TOP_Y;

  const ensureSpace = (needed = 16) => {
    if (y - needed < BOTTOM_Y) {
      pages.push([]);
      y = TOP_Y;
    }
  };

  const drawText = (text, x, fontSize, bold = false) => {
    const font = bold ? 'F2' : 'F1';
    const safe = sanitizePdfText(text);
    pages[pages.length - 1].push(
      `BT /${font} ${fontSize} Tf 0.12 0.14 0.13 rg 1 0 0 1 ${x} ${y.toFixed(2)} Tm (${safe}) Tj ET`
    );
  };

  const drawRule = () => {
    ensureSpace(12);
    pages[pages.length - 1].push(
      `0.78 0.80 0.78 RG 0.8 w ${MARGIN_X} ${y.toFixed(2)} m ${(PAGE_WIDTH - MARGIN_X).toFixed(2)} ${y.toFixed(2)} l S`
    );
    y -= 14;
  };

  const drawSectionHeading = (title) => {
    ensureSpace(28);
    y -= 6;
    drawText(title.toUpperCase(), MARGIN_X, 10.5, true);
    y -= 6;
    drawRule();
  };

  const drawParagraph = (text, fontSize = 9.5, indent = 0, bold = false) => {
    const approxCharWidth = fontSize * 0.52;
    const maxChars = Math.max(30, Math.floor((CONTENT_WIDTH - indent) / approxCharWidth));
    const lines = wrapText(text, maxChars);
    for (const line of lines) {
      ensureSpace(fontSize + 4);
      drawText(line, MARGIN_X + indent, fontSize, bold);
      y -= fontSize + 4;
    }
  };

  // Header
  drawText(name.toUpperCase(), MARGIN_X, 18, true);
  y -= 18;

  const subHeader = [
    usn ? `USN: ${usn}` : '',
    branchFull,
    resume?.category || ''
  ].filter(Boolean).join('  |  ');
  if (subHeader) {
    drawParagraph(subHeader, 9.5, 0, false);
  }

  const contactLine = [email, phone, linkedin, github, portfolio].filter(Boolean).join('  |  ');
  if (contactLine) {
    drawParagraph(contactLine, 9, 0, false);
  }
  y -= 4;
  drawRule();

  // Summary
  if (summary.trim()) {
    drawSectionHeading('Career Summary');
    drawParagraph(summary.trim(), 9.5);
    y -= 4;
  }

  // Education
  drawSectionHeading('Education');
  drawParagraph(`B.E. in ${branchFull} - RajaRajeswari College of Engineering (RRCE), Bengaluru`, 10, 0, true);
  const eduScores = [
    cgpa !== '' && cgpa !== undefined ? `CGPA: ${cgpa} / 10.0` : '',
    tenth ? `10th: ${tenth}%` : '',
    twelfth ? `12th / PUC: ${twelfth}%` : '',
    `Active Backlogs: ${backlogs}`
  ].filter(Boolean).join('   |   ');
  if (eduScores) {
    drawParagraph(eduScores, 9.5, 0, false);
  }
  y -= 4;

  // Skills
  if (skills.length > 0) {
    drawSectionHeading('Technical Skills');
    drawParagraph(skills.join('  ,  '), 9.5);
    y -= 4;
  }

  // Projects
  if (projects.length > 0) {
    drawSectionHeading('Academic & Personal Projects');
    for (const proj of projects) {
      ensureSpace(30);
      const titleLine = proj.techStack?.trim()
        ? `${proj.title.trim()}  (${proj.techStack.trim()})`
        : proj.title.trim();
      drawParagraph(titleLine, 10, 0, true);
      if (proj.description?.trim()) {
        const descLines = proj.description.split('\n').map(l => l.trim()).filter(Boolean);
        for (const dl of descLines) {
          drawParagraph(`- ${dl.replace(/^[-*]\s*/, '')}`, 9.5, 8, false);
        }
      }
      y -= 4;
    }
  }

  // Internships / Experience
  if (internships.length > 0) {
    drawSectionHeading('Internships & Experience');
    for (const intern of internships) {
      ensureSpace(30);
      const header = [intern.role, intern.company, intern.duration].filter(Boolean).join(' - ');
      drawParagraph(header, 10, 0, true);
      if (intern.description?.trim()) {
        const descLines = intern.description.split('\n').map(l => l.trim()).filter(Boolean);
        for (const dl of descLines) {
          drawParagraph(`- ${dl.replace(/^[-*]\s*/, '')}`, 9.5, 8, false);
        }
      }
      y -= 4;
    }
  }

  // Certifications / Achievements
  if (certifications.length > 0) {
    drawSectionHeading('Certifications & Achievements');
    for (const cert of certifications) {
      drawParagraph(`- ${cert.replace(/^[-*]\s*/, '')}`, 9.5, 6, false);
    }
  }

  // Build PDF 1.4 objects
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const pagesObjId = addObj(''); // placeholder
  const pageIds = [];

  for (const pageOps of pages) {
    const streamStr = pageOps.join('\n');
    const contentId = addObj(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesObjId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`);

  // Assemble PDF bytes with accurate xref offsets
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadResumeFile(resume, student) {
  if (!resume) return;

  const baseName = (resume.name || 'Student_Resume.pdf').trim();
  const fileName = baseName.toLowerCase().endsWith('.pdf') ? baseName : `${baseName}.pdf`;

  if (resume.fileDataUrl && resume.fileDataUrl.startsWith('data:')) {
    const link = document.createElement('a');
    link.href = resume.fileDataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const pdfBlob = buildPdfBlobFromResume(resume, student);
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
