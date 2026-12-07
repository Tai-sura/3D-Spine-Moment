import { I18N } from './i18n.js';

function drawArrow2D(ctx, x0, y0, x1, y1, color, lw = 3.5, head = 10, dashed = false) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - head * Math.cos(ang - 0.44), y1 - head * Math.sin(ang - 0.44));
  ctx.lineTo(x1 - head * Math.cos(ang + 0.44), y1 - head * Math.sin(ang + 0.44));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the synchronized 2D Exam Free-Body Diagram (Fig x) at the top
 * PLUS the live Spine Compression Bar Comparison (Fig y Normal vs Current) at the bottom.
 */
export function drawSpineDiagramAndGauge(canvas, state, opts) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const {
    showR = true,
    showMomentArm = true,
    showComponents = false,
    lang = 'zh',
  } = opts;
  const t = I18N[lang];

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, W, H);

  // =========================================================================
  // 1. UPPER PANEL: Synchronized 2D Fig x Free-Body Diagram
  // =========================================================================
  const px0 = state.postureDeg > 55 ? 210 : 120;
  const py0 = state.postureDeg > 55 ? 238 : 138;
  const scalePxPerM = 460; // 0.50 m = 230 px
  const { alpha, theta } = state;
  const cosA = Math.cos(alpha);
  const sinA = Math.sin(alpha);

  const ptAt = (distM) => ({
    x: px0 + distM * scalePxPerM * cosA,
    y: py0 - distM * scalePxPerM * sinA,
  });

  const pP = ptAt(0);
  const pW = ptAt(state.dW);
  const pF = ptAt(state.dF);
  const pQ = ptAt(state.dL);

  // Title tag
  ctx.save();
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 13px "Noto Sans HK", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t.diagramUpperLabel, 18, 24);
  ctx.restore();

  // Horizontal reference dotted line from P
  ctx.save();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(pP.x - 16, pP.y);
  ctx.lineTo(pP.x + 260, pP.y);
  ctx.stroke();
  ctx.restore();

  // Pivot triangle symbol at P
  ctx.save();
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pP.x, pP.y + 4);
  ctx.lineTo(pP.x - 12, pP.y + 22);
  ctx.lineTo(pP.x + 12, pP.y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Spine straight rod PQ
  ctx.save();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pP.x, pP.y);
  ctx.lineTo(pQ.x, pQ.y);
  ctx.stroke();

  // Joint dots P, W, F, Q
  [
    [pP, '#10B981'],
    [pW, '#EF4444'],
    [pF, '#8B3DFF'],
    [pQ, '#F97316'],
  ].forEach(([pt, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#0F172A';
  ctx.font = 'italic 700 15px "Noto Serif HK", serif';
  ctx.fillText('P', pP.x - 18, pP.y + 4);
  ctx.fillText('Q', pQ.x + 10, pQ.y - 4);
  ctx.restore();

  // Dimension ticks when near horizontal (Fig x)
  if (state.postureDeg < 30) {
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.fillStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.font = '600 11px "Noto Sans HK", sans-serif';
    ctx.textAlign = 'center';
    const drawDim = (endPt, yLine, label) => {
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(pP.x, pP.y + 24);
      ctx.lineTo(pP.x, yLine);
      ctx.moveTo(endPt.x, endPt.y + 6);
      ctx.lineTo(endPt.x, yLine);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(pP.x, yLine);
      ctx.lineTo(endPt.x, yLine);
      ctx.stroke();
      ctx.fillText(label, (pP.x + endPt.x) * 0.5, yLine - 3);
    };
    drawDim(pW, py0 + 48, '30 cm');
    drawDim(pF, py0 + 74, '35 cm');
    drawDim(pQ, py0 + 100, '50 cm');
    ctx.restore();
  }

  // W & L downward arrows
  const wPx = 56;
  drawArrow2D(ctx, pW.x, pW.y, pW.x, pW.y + wPx, '#EF4444', 3.5, 9);
  ctx.fillStyle = '#B91C1C';
  ctx.font = 'italic 700 15px "Noto Serif HK", serif';
  ctx.fillText(`W (${state.W} N)`, pW.x + 8, pW.y + wPx - 4);

  if (state.L > 0) {
    const lPx = 46;
    drawArrow2D(ctx, pQ.x, pQ.y, pQ.x, pQ.y + lPx, '#F97316', 3.5, 9);
    ctx.fillStyle = '#C2410C';
    ctx.fillText(`L (${state.L} N)`, pQ.x + 8, pQ.y + lPx - 2);
  }

  // Muscle Force F arrow (purple)
  if (state.F > 1) {
    const fDirX = -Math.cos(theta - alpha);
    const fDirY = -Math.sin(theta - alpha); // canvas Y is down
    const fPx = 112;
    const fx1 = pF.x + fDirX * fPx;
    const fy1 = pF.y + fDirY * fPx;
    drawArrow2D(ctx, pF.x, pF.y, fx1, fy1, '#8B3DFF', 3.8, 10);
    ctx.fillStyle = '#6D28D9';
    ctx.font = 'italic 700 14px "Noto Serif HK", serif';
    ctx.fillText(`F (${state.F3} N)`, fx1 - 30, fy1 - 8);

    // Angle theta label near F
    ctx.fillStyle = '#475569';
    ctx.font = '700 11px "Noto Sans HK", sans-serif';
    ctx.fillText(`${state.muscleAngleDeg}°`, pF.x - 56, pF.y - 12);

    // Optional Perpendicular Moment Arm
    if (showMomentArm && state.postureDeg < 88) {
      const footOffsetPx = state.dF * scalePxPerM * Math.cos(theta);
      const footX = pF.x + fDirX * footOffsetPx;
      const footY = pF.y + fDirY * footOffsetPx;
      ctx.save();
      ctx.strokeStyle = 'rgba(139, 61, 255, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(fx1, fy1);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pP.x, pP.y);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      ctx.fillStyle = '#0369A1';
      ctx.font = '700 11px "Noto Sans HK", sans-serif';
      ctx.fillText(`d⊥=${(state.perpArmF * 100).toFixed(1)} cm`, footX + 10, footY - 12);
      ctx.restore();
    }

    // Optional Orthogonal Components
    if (showComponents) {
      const fcLen = 96;
      const fcX = pF.x - cosA * fcLen;
      const fcY = pF.y + sinA * fcLen;
      drawArrow2D(ctx, pF.x, pF.y, fcX, fcY, '#C084FC', 2.2, 7, true);
      drawArrow2D(ctx, fcX, fcY, fcX - sinA * 26, fcY - cosA * 26, '#C084FC', 2.2, 7, true);
    }
  }

  // Pivot Reaction R arrow (or hidden ? challenge)
  if (showR && state.R > 1) {
    let rAng = Math.atan2(state.Ry, state.Rx);
    if (state.postureDeg < 80 && state.Rperp > 0.5 && rAng < (12 * Math.PI) / 180) {
      rAng = (12 * Math.PI) / 180;
    }
    const rPx = 88;
    const rx1 = pP.x + Math.cos(rAng) * rPx;
    const ry1 = pP.y - Math.sin(rAng) * rPx;
    drawArrow2D(ctx, pP.x, pP.y, rx1, ry1, '#10B981', 3.8, 10);
    ctx.fillStyle = '#047857';
    ctx.font = 'italic 700 14px "Noto Serif HK", serif';
    ctx.fillText(`R (${state.R3} N)`, rx1 + 6, ry1 + 14);
  } else if (!showR) {
    ctx.save();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.roundRect(pP.x - 56, pP.y - 46, 112, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#047857';
    ctx.font = '700 12px "Noto Sans HK", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.hiddenRHint, pP.x, pP.y - 29);
    ctx.restore();
  }

  // =========================================================================
  // 2. LOWER PANEL: Live Spine Stress Bar Comparison (Normal Fig y vs Current)
  // =========================================================================
  const gx = 20;
  const gy = 290;
  const gw = W - 40;
  const gh = 132;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, gh, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 13px "Noto Sans HK", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(t.gaugeTitle, gx + 14, gy + 24);

  const maxForce = Math.max(4000, state.Ralong * 1.12);
  const barX = gx + 115;
  const barMaxW = gw - 215;

  // Bar 1: Normal upright (W)
  const wBar = Math.max(24, (state.W / maxForce) * barMaxW);
  ctx.fillStyle = '#475569';
  ctx.font = '600 12px "Noto Sans HK", sans-serif';
  ctx.fillText(t.gaugeNormal, gx + 14, gy + 58);
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.roundRect(barX, gy + 42, wBar, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.font = '700 12px "Noto Sans HK", sans-serif';
  ctx.fillText(`${Math.round(state.W)} N (1.0×)`, barX + wBar + 8, gy + 58);

  // Bar 2: Current Spine Compression (R_along)
  const curColor = state.riskLevel === 'safe' ? '#10B981' : state.riskLevel === 'warn' ? '#F59E0B' : '#EF4444';
  const rBar = Math.max(24, (state.Ralong / maxForce) * barMaxW);
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 12px "Noto Sans HK", sans-serif';
  ctx.fillText(t.gaugeCurrent, gx + 14, gy + 98);
  ctx.fillStyle = curColor;
  ctx.beginPath();
  ctx.roundRect(barX, gy + 82, rBar, 22, 6);
  ctx.fill();
  ctx.fillStyle = curColor;
  ctx.font = '800 13px "Noto Sans HK", sans-serif';
  ctx.fillText(`${state.Ralong3} N (${state.stressRatio.toFixed(1)}×)`, barX + rBar + 8, gy + 98);

  // Risk pill bottom right
  const riskTxt = state.riskLevel === 'safe' ? t.riskSafe : state.riskLevel === 'warn' ? t.riskWarn : t.riskDanger;
  ctx.fillStyle = curColor;
  ctx.font = '700 11.5px "Noto Sans HK", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(riskTxt, gx + gw - 14, gy + 24);
  ctx.restore();
}
