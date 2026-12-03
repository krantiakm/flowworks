import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { getInspirationById } from '../content/goalInspirations';
import { PATTERN_PROMPTS } from '../content/patterns';
import { getAllAreas } from './storage';
import type {
  ApproachLevel,
  GoalRecord,
  ParticipantRecord,
  PatternRelationType,
  PatternStance,
} from '../types/flowworks';

const STANCE_LABELS: Record<PatternStance, string> = {
  use: 'Use constructively',
  surroundings: 'Change surroundings / support',
  practise: 'Experiment with new response',
  renegotiate: 'Renegotiate goal / timing',
  defer_release: 'Defer or release',
};

const RELATION_LABELS: Record<PatternRelationType, string> = {
  supporting: 'Supporting',
  friction: 'Creating friction',
  both: 'Supporting & friction',
  uncertain: 'Not yet understood',
};

const APPROACH_LABELS: Record<ApproachLevel, string> = {
  flexible: 'More freedom (Flexible)',
  anchored: 'A few anchors (Anchored)',
  structured: 'More scaffolding (Structured)',
};

// Exact Vulcan & Flowworks brand palette in 0..1 RGB
const C_AUBERGINE = rgb(53 / 255, 34 / 255, 56 / 255); // #352238
const C_IVORY = rgb(244 / 255, 239 / 255, 231 / 255); // #F4EFE7
const C_WHITE = rgb(1, 1, 1);
const C_INK = rgb(41 / 255, 35 / 255, 44 / 255); // #29232C
const C_MUTED = rgb(108 / 255, 98 / 255, 112 / 255);
const C_LINE = rgb(222 / 255, 214 / 255, 204 / 255);
const C_COPPER = rgb(168 / 255, 95 / 255, 73 / 255); // #A85F49
const C_COPPER_TINT = rgb(248 / 255, 238 / 255, 233 / 255);
const C_LAVENDER = rgb(212 / 255, 191 / 255, 226 / 255); // #D4BFE2
const C_LAVENDER_TINT = rgb(244 / 255, 239 / 255, 248 / 255);
const C_TEAL = rgb(61 / 255, 110 / 255, 103 / 255); // #3D6E67
const C_TEAL_TINT = rgb(234 / 255, 243 / 255, 241 / 255);

function sanitize(text: string): string {
  return (text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const clean = sanitize(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function parseQuarterBounds(startPeriod: string, targetPeriod: string): [number, number] {
  const qIndex = (s: string, fallback: number): number => {
    const lower = (s || '').toLowerCase();
    if (lower.includes('q1') || lower.includes('jan') || lower.includes('winter')) return 0;
    if (lower.includes('q2') || lower.includes('apr') || lower.includes('jun') || lower.includes('spring')) return 1;
    if (lower.includes('q3') || lower.includes('jul') || lower.includes('summer')) return 2;
    if (lower.includes('q4') || lower.includes('oct') || lower.includes('dec') || lower.includes('autumn')) return 3;
    return fallback;
  };
  const s = qIndex(startPeriod, 0);
  const e = Math.max(s, qIndex(targetPeriod, s === 0 ? 1 : 3));
  return [s, e];
}

export async function generateFlowworksPdf(record: ParticipantRecord): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Flowworks ${record.planningYear} — Personal Plan`);
  pdfDoc.setAuthor(sanitize(record.privacy.displayName || 'Flowworks Participant'));
  pdfDoc.setCreator('Flowworks by Vulcan');

  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSerifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageW = 595.28;
  const pageH = 841.89;
  const margin = 42;
  const contentW = pageW - margin * 2;
  const bottomLimit = 56;

  const allAreas = getAllAreas(record);
  const includePatterns = record.privacy.pdfIncludePatterns;
  const includeNotes = record.privacy.pdfIncludeNotes;

  let pageNumber = 0;

  const createPage = (): { page: PDFPage; y: number } => {
    pageNumber += 1;
    const page = pdfDoc.addPage([pageW, pageH]);
    // Warm ivory backdrop
    page.drawRectangle({ x: 0, y: 0, width: pageW, height: pageH, color: C_IVORY });
    // Top aubergine bar
    page.drawRectangle({ x: 0, y: pageH - 7, width: pageW, height: 7, color: C_AUBERGINE });

    // Running masthead
    const topY = pageH - 36;
    // Small aubergine V badge
    page.drawRectangle({ x: margin, y: topY - 4, width: 16, height: 16, color: C_AUBERGINE });
    page.drawText('V', { x: margin + 4.6, y: topY, size: 10.5, font: fontSerifBold, color: C_IVORY });

    page.drawText('FLOWWORKS', { x: margin + 22, y: topY + 1, size: 10, font: fontSansBold, color: C_AUBERGINE });
    page.drawText(`${record.planningYear} PERSONAL PLAN`, {
      x: margin + 98,
      y: topY + 1.5,
      size: 8,
      font: fontSans,
      color: C_MUTED,
    });

    const dateLabel = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const who = sanitize(record.privacy.displayName || 'Personal Edition');
    const rightMeta = `${who}  |  ${dateLabel}`;
    const rw = fontSans.widthOfTextAtSize(rightMeta, 8);
    page.drawText(rightMeta, { x: pageW - margin - rw, y: topY + 1.5, size: 8, font: fontSans, color: C_MUTED });

    page.drawLine({
      start: { x: margin, y: topY - 12 },
      end: { x: pageW - margin, y: topY - 12 },
      thickness: 0.7,
      color: C_LINE,
    });

    // Footer
    page.drawLine({
      start: { x: margin, y: 38 },
      end: { x: pageW - margin, y: 38 },
      thickness: 0.6,
      color: C_LINE,
    });
    page.drawText(
      `Flowworks Workshop Edition  |  Private personal copy  |  Content v${record.contentVersion}`,
      { x: margin, y: 24, size: 7.3, font: fontSans, color: C_MUTED },
    );
    const pText = `Page ${pageNumber}`;
    const pw = fontSans.widthOfTextAtSize(pText, 7.5);
    page.drawText(pText, { x: pageW - margin - pw, y: 24, size: 7.5, font: fontSans, color: C_MUTED });

    return { page, y: topY - 28 };
  };

  let ctx = createPage();

  const ensureSpace = (needed: number) => {
    if (ctx.y - needed < bottomLimit) {
      ctx = createPage();
    }
  };

  const drawWrapped = (
    text: string,
    x: number,
    y: number,
    maxW: number,
    font: PDFFont,
    size: number,
    lh: number,
    color: ReturnType<typeof rgb>,
    maxLines = 12,
  ): number => {
    const lines = wrapText(text, font, size, maxW).slice(0, maxLines);
    let cy = y;
    for (const line of lines) {
      ctx.page.drawText(line, { x, y: cy, size, font, color });
      cy -= lh;
    }
    return cy;
  };

  // ==================== 1. YEAR AT A GLANCE ====================
  const focusGoals = record.goals.filter((g) => g.status === 'focus');
  const maintenanceGoals = record.goals.filter((g) => g.status === 'maintenance');
  const exploratoryGoals = record.goals.filter((g) => g.status === 'exploratory');
  const deferredGoals = record.goals.filter((g) => g.status === 'deferred');
  const activeOrdered = [...focusGoals, ...maintenanceGoals, ...exploratoryGoals];

  ctx.page.drawText(`${record.planningYear} AT A GLANCE`, {
    x: margin,
    y: ctx.y,
    size: 8.5,
    font: fontSansBold,
    color: C_AUBERGINE,
  });
  const planBadge = record.yearComposition.planConfirmed ? 'PLAN CONFIRMED' : 'WORKING DRAFT';
  const pbW = fontSansBold.widthOfTextAtSize(planBadge, 7.2) + 14;
  ctx.page.drawRectangle({
    x: pageW - margin - pbW,
    y: ctx.y - 4,
    width: pbW,
    height: 15,
    color: record.yearComposition.planConfirmed ? C_TEAL_TINT : C_LAVENDER_TINT,
  });
  ctx.page.drawText(planBadge, {
    x: pageW - margin - pbW + 7,
    y: ctx.y,
    size: 7.2,
    font: fontSansBold,
    color: record.yearComposition.planConfirmed ? C_TEAL : C_AUBERGINE,
  });
  ctx.y -= 18;

  // Timeline card
  const timelineRows = activeOrdered.slice(0, 6);
  const timelineH = Math.max(66, 36 + timelineRows.length * 20);
  ctx.page.drawRectangle({
    x: margin,
    y: ctx.y - timelineH,
    width: contentW,
    height: timelineH,
    color: C_WHITE,
    borderColor: C_LINE,
    borderWidth: 0.75,
  });

  // Quarter headers
  const labelW = 165;
  const trackX = margin + labelW;
  const trackW = contentW - labelW - 14;
  const qW = trackW / 4;
  const headerY = ctx.y - 16;
  ctx.page.drawText('GOAL / DIRECTION', { x: margin + 12, y: headerY, size: 7, font: fontSansBold, color: C_MUTED });
  ['Q1 (Jan-Mar)', 'Q2 (Apr-Jun)', 'Q3 (Jul-Sep)', 'Q4 (Oct-Dec)'].forEach((q, idx) => {
    ctx.page.drawText(q, { x: trackX + idx * qW + 4, y: headerY, size: 7, font: fontSansBold, color: C_MUTED });
    if (idx > 0) {
      ctx.page.drawLine({
        start: { x: trackX + idx * qW, y: ctx.y - 8 },
        end: { x: trackX + idx * qW, y: ctx.y - timelineH + 8 },
        thickness: 0.4,
        color: C_LINE,
      });
    }
  });

  if (timelineRows.length === 0) {
    ctx.page.drawText('No active goals added yet.', {
      x: margin + 12,
      y: ctx.y - 38,
      size: 9,
      font: fontSerifItalic,
      color: C_MUTED,
    });
  } else {
    let rowY = ctx.y - 34;
    for (const g of timelineRows) {
      const titleShort = sanitize(g.title).slice(0, 28);
      ctx.page.drawText(titleShort, { x: margin + 12, y: rowY, size: 8.5, font: fontSansBold, color: C_INK });
      const [sQ, eQ] = parseQuarterBounds(g.startPeriod, g.targetPeriod);
      const barX = trackX + sQ * qW + 3;
      const barW = Math.max(qW - 6, (eQ - sQ + 1) * qW - 6);
      const barColor =
        g.status === 'exploratory' ? C_COPPER : g.status === 'maintenance' ? C_TEAL : C_AUBERGINE;
      ctx.page.drawRectangle({ x: barX, y: rowY - 3, width: barW, height: 12, color: barColor });
      ctx.page.drawText(g.status.toUpperCase(), {
        x: barX + 5,
        y: rowY + 0.5,
        size: 6.4,
        font: fontSansBold,
        color: C_WHITE,
      });
      rowY -= 20;
    }
  }
  ctx.y -= timelineH + 14;

  // Year-level boundaries & plan relationships strip (if any)
  if (record.yearComposition.yearBoundaries.length > 0) {
    const bText = record.yearComposition.yearBoundaries.map(sanitize).join('  /  ');
    const bLines = wrapText(bText, fontSans, 8.5, contentW - 28).slice(0, 3);
    const bH = 26 + bLines.length * 12;
    ensureSpace(bH + 10);
    ctx.page.drawRectangle({
      x: margin,
      y: ctx.y - bH,
      width: contentW,
      height: bH,
      color: C_LAVENDER_TINT,
      borderColor: C_LAVENDER,
      borderWidth: 0.75,
    });
    ctx.page.drawText('YEAR BOUNDARIES TO PROTECT', {
      x: margin + 12,
      y: ctx.y - 14,
      size: 7.2,
      font: fontSansBold,
      color: C_AUBERGINE,
    });
    drawWrapped(bText, margin + 12, ctx.y - 27, contentW - 24, fontSans, 8.5, 12, C_INK, 3);
    ctx.y -= bH + 14;
  }

  // ==================== 2..7 DETAILED GOAL CARDS ====================
  const renderGoalDetail = (g: GoalRecord) => {
    const insp = getInspirationById(g.inspirationId);
    const bp = insp?.approaches[g.approach.level];
    const links = includePatterns ? record.goalPatternLinks.filter((l) => l.goalId === g.id) : [];

    const stmt = sanitize(
      g.statement || g.suggestedStatement?.value || g.originalAspiration || 'Not yet worded.',
    );
    const stmtLines = wrapText(stmt, fontSerif, 13.5, contentW - 34).slice(0, 4);
    const reasonLines = g.personalReason ? wrapText(g.personalReason, fontSerifItalic, 9.5, contentW - 34).slice(0, 2) : [];
    const signalsCount = Math.min(3, g.progressSignals.length);
    const bounds = [...g.constraints, ...g.approach.boundaries].slice(0, 3);
    const notesLines = includeNotes && g.notes ? wrapText(g.notes, fontSans, 8.2, contentW - 34).slice(0, 2) : [];

    const estH =
      152 +
      stmtLines.length * 17 +
      reasonLines.length * 13 +
      Math.max(1, signalsCount) * 14 +
      (bounds.length > 0 ? bounds.length * 13 + 14 : 0) +
      (links.length > 0 ? links.length * 26 + 24 : 0) +
      (notesLines.length > 0 ? notesLines.length * 12 + 18 : 0) +
      58;

    ensureSpace(Math.min(estH, 420));

    const startY = ctx.y;
    // Top border accent bar for the goal card
    const accent = g.status === 'exploratory' ? C_COPPER : g.status === 'maintenance' ? C_TEAL : C_AUBERGINE;

    // Draw card container after measuring exact endY? Better: compute clean fixed-flow height or draw background first with generous fit, then advance cleanly.
    const cardH = Math.min(estH, ctx.y - bottomLimit - 6);
    ctx.page.drawRectangle({
      x: margin,
      y: startY - cardH,
      width: contentW,
      height: cardH,
      color: C_WHITE,
      borderColor: C_LINE,
      borderWidth: 0.8,
    });
    ctx.page.drawRectangle({ x: margin, y: startY - cardH, width: 4, height: cardH, color: accent });

    let cy = startY - 18;
    const areaNames = g.areaIds
      .map((aid) => allAreas.find((a) => a.id === aid)?.name || aid)
      .join(' · ');
    ctx.page.drawText(sanitize(areaNames).toUpperCase(), {
      x: margin + 16,
      y: cy,
      size: 7.2,
      font: fontSansBold,
      color: C_MUTED,
    });

    const statusLabel =
      g.status === 'exploratory'
        ? 'DIRECTION / EXPLORATORY'
        : g.statementConfirmed
          ? `${g.status.toUpperCase()} · CONFIRMED`
          : `${g.status.toUpperCase()} · UNCONFIRMED DRAFT`;
    const sbW = fontSansBold.widthOfTextAtSize(statusLabel, 6.8) + 12;
    ctx.page.drawRectangle({
      x: pageW - margin - 14 - sbW,
      y: cy - 3.5,
      width: sbW,
      height: 14,
      color: g.status === 'exploratory' ? C_COPPER_TINT : g.statementConfirmed ? C_TEAL_TINT : C_LAVENDER_TINT,
    });
    ctx.page.drawText(statusLabel, {
      x: pageW - margin - 14 - sbW + 6,
      y: cy,
      size: 6.8,
      font: fontSansBold,
      color: g.status === 'exploratory' ? C_COPPER : g.statementConfirmed ? C_TEAL : C_AUBERGINE,
    });

    cy -= 17;
    ctx.page.drawText(sanitize(g.title), { x: margin + 16, y: cy, size: 11, font: fontSansBold, color: C_INK });
    cy -= 18;

    for (const line of stmtLines) {
      ctx.page.drawText(line, { x: margin + 16, y: cy, size: 13.5, font: fontSerif, color: C_INK });
      cy -= 17;
    }

    if (reasonLines.length > 0) {
      cy -= 2;
      for (const line of reasonLines) {
        ctx.page.drawText(line, { x: margin + 16, y: cy, size: 9.3, font: fontSerifItalic, color: C_MUTED });
        cy -= 12.5;
      }
    }

    // Timeline + Approach mini-row
    cy -= 4;
    ctx.page.drawLine({
      start: { x: margin + 16, y: cy + 4 },
      end: { x: pageW - margin - 16, y: cy + 4 },
      thickness: 0.5,
      color: C_LINE,
    });
    cy -= 10;

    const timingStr = `Starts: ${sanitize(g.startPeriod || 'Flexible')}   |   Target: ${sanitize(
      g.targetPeriod || (g.status === 'exploratory' ? 'Open / Exploratory' : 'Undecided'),
    )}${g.targetDate && g.targetDateConfirmed ? ` (${g.targetDate})` : ''}`;
    ctx.page.drawText(timingStr, { x: margin + 16, y: cy, size: 8.2, font: fontSansBold, color: C_INK });
    cy -= 13;

    const approachStr = `Approach: ${APPROACH_LABELS[g.approach.level]}   |   ${sanitize(
      g.approach.customRhythm || bp?.rhythm || 'A manageable rhythm adapted to your week.',
    )}`;
    cy = drawWrapped(approachStr, margin + 16, cy, contentW - 32, fontSans, 8.2, 11.2, C_MUTED, 2);

    // Progress signals
    cy -= 6;
    ctx.page.drawText('PROGRESS SIGNALS:', { x: margin + 16, y: cy, size: 7, font: fontSansBold, color: C_TEAL });
    cy -= 12;
    if (g.progressSignals.length === 0) {
      ctx.page.drawText('Not yet defined — revisit at first review.', {
        x: margin + 16,
        y: cy,
        size: 8.2,
        font: fontSerifItalic,
        color: C_MUTED,
      });
      cy -= 12;
    } else {
      for (const sig of g.progressSignals.slice(0, 3)) {
        if (cy < startY - cardH + 62) break;
        ctx.page.drawCircle({ x: margin + 20, y: cy + 2.5, size: 2, color: C_TEAL });
        cy = drawWrapped(sig, margin + 27, cy, contentW - 44, fontSans, 8.2, 11, C_INK, 2);
        cy -= 2;
      }
    }

    // Constraints & boundaries
    if (bounds.length > 0 && cy > startY - cardH + 66) {
      cy -= 4;
      ctx.page.drawText('CONSTRAINTS & BOUNDARIES:', { x: margin + 16, y: cy, size: 7, font: fontSansBold, color: C_MUTED });
      cy -= 11;
      for (const b of bounds) {
        if (cy < startY - cardH + 56) break;
        cy = drawWrapped(`- ${b}`, margin + 18, cy, contentW - 36, fontSans, 8.1, 10.8, C_MUTED, 1);
      }
    }

    // Pattern links
    if (links.length > 0 && cy > startY - cardH + 64) {
      cy -= 5;
      ctx.page.drawText('LINKED PATTERNS & RESPONSES:', {
        x: margin + 16,
        y: cy,
        size: 7,
        font: fontSansBold,
        color: C_AUBERGINE,
      });
      cy -= 11;
      for (const lk of links.slice(0, 3)) {
        if (cy < startY - cardH + 54) break;
        const pEntry = record.patterns[lk.patternId];
        const pDef = PATTERN_PROMPTS.find((p) => p.id === lk.patternId);
        const pTitle = sanitize(pEntry?.customTitle || pDef?.title || lk.patternId);
        const rel = RELATION_LABELS[lk.relationType];
        const st = lk.chosenStance ? ` -> ${STANCE_LABELS[lk.chosenStance]}` : '';
        const note = lk.chosenAdaptationNote ? `: ${lk.chosenAdaptationNote}` : '';
        cy = drawWrapped(
          `${pTitle} [${rel}${st}]${note}`,
          margin + 18,
          cy,
          contentW - 36,
          fontSans,
          8,
          10.5,
          C_INK,
          2,
        );
        cy -= 2;
      }
    }

    // Optional private notes
    if (notesLines.length > 0 && cy > startY - cardH + 52) {
      cy -= 4;
      ctx.page.drawText('PERSONAL NOTES:', { x: margin + 16, y: cy, size: 7, font: fontSansBold, color: C_MUTED });
      cy -= 11;
      for (const nl of notesLines) {
        ctx.page.drawText(nl, { x: margin + 18, y: cy, size: 8, font: fontSerifItalic, color: C_MUTED });
        cy -= 10.5;
      }
    }

    // First Experiment & Review Point bar anchored to bottom of card
    const expBoxH = 40;
    const expY = startY - cardH + 8;
    ctx.page.drawRectangle({
      x: margin + 14,
      y: expY,
      width: contentW - 28,
      height: expBoxH,
      color: C_COPPER_TINT,
      borderColor: C_COPPER,
      borderWidth: 0.6,
    });
    const expText = sanitize(
      g.approach.firstExperiment || bp?.firstExperiment || 'Choose one small 20-minute experiment to test this week.',
    );
    const revText = sanitize(g.approach.reviewPoint || 'Review in two weeks and adjust gently.');
    ctx.page.drawText('FIRST EXPERIMENT', { x: margin + 22, y: expY + 29, size: 6.7, font: fontSansBold, color: C_COPPER });
    drawWrapped(expText, margin + 22, expY + 18, (contentW - 44) * 0.62, fontSans, 8.1, 10, C_INK, 2);

    const revX = margin + 22 + (contentW - 44) * 0.65;
    ctx.page.drawText('REVIEW POINT', { x: revX, y: expY + 29, size: 6.7, font: fontSansBold, color: C_COPPER });
    drawWrapped(revText, revX, expY + 18, (contentW - 44) * 0.33, fontSans, 8, 10, C_INK, 2);

    ctx.y = startY - cardH - 14;
  };

  for (const g of activeOrdered) {
    renderGoalDetail(g);
  }

  // ==================== 8. DEFERRED POSSIBILITIES ====================
  if (deferredGoals.length > 0) {
    const defText = deferredGoals.map((g) => sanitize(g.title)).join('  /  ');
    const defLines = wrapText(defText, fontSerifItalic, 9, contentW - 28);
    const defH = 26 + defLines.length * 12;
    ensureSpace(defH + 8);
    ctx.page.drawRectangle({
      x: margin,
      y: ctx.y - defH,
      width: contentW,
      height: defH,
      color: C_WHITE,
      borderColor: C_LINE,
      borderWidth: 0.7,
    });
    ctx.page.drawText('DEFERRED POSSIBILITIES (HONOURED FOR LATER)', {
      x: margin + 12,
      y: ctx.y - 14,
      size: 7.2,
      font: fontSansBold,
      color: C_MUTED,
    });
    drawWrapped(defText, margin + 12, ctx.y - 27, contentW - 24, fontSerifItalic, 9, 12, C_MUTED, 4);
    ctx.y -= defH + 12;
  }

  return pdfDoc.save();
}

export async function downloadFlowworksPdf(record: ParticipantRecord): Promise<void> {
  const bytes = await generateFlowworksPdf(record);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const slug =
    record.goals.length === 1
      ? record.goals[0].title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 36)
      : `${record.planningYear}-plan`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `flowworks-${slug || '2027-plan'}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
