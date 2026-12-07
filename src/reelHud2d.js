import {
  WIDTH,
  HEIGHT,
  clamp01,
  mapRange,
  easeOutCubic,
  easeOutBack,
} from './spinePhysics.js';

const SANS = '"Noto Sans HK", sans-serif';
const SERIF = '"Noto Serif HK", serif';

function drawPill(ctx, x, y, w, h, r, fill, stroke = null, lw = 2.5) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

function drawText(ctx, txt, x, y, alpha, {
  font = `700 44px ${SANS}`,
  color = '#F8FAFC',
  align = 'left',
  slideY = 0,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(txt, x, y + slideY);
  ctx.restore();
}

export function drawSpineReelHud2D(ctx, frame, st) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  const act = st.act;
  const ph = st.state;

  // =========================================================================
  // ACT 1 (F0..119, 0-4s): Hook — 10 kg Box => 330 kg Spine Load!
  // =========================================================================
  if (act === 1) {
    const a1 = mapRange(frame, 0, 14, 0.3, 1, easeOutCubic);
    const a2 = mapRange(frame, 14, 30, 0, 1, easeOutCubic);
    const aBar = mapRange(frame, 35, 65, 0, 1, easeOutBack);

    drawPill(ctx, 88, 224, 904, 62, 14, 'rgba(239, 68, 68, 0.18)', 'rgba(239, 68, 68, 0.65)', 2.5);
    drawText(ctx, '⚡ HKDSE / IGCSE 必考槓桿地獄題：彎腰搬箱', 114, 267, a1, {
      font: `700 34px ${SANS}`,
      color: '#FCA5A5',
    });

    drawText(ctx, '搬一箱得 10 kg (100 N) 嘅紙箱', 92, 368, a1, {
      font: `800 54px ${SANS}`,
      color: '#F8FAFC',
      slideY: (1 - a1) * 14,
    });
    drawText(ctx, '條腰竟然要硬食 3240 N？！', 92, 444, a2, {
      font: `800 62px ${SANS}`,
      color: '#FB7185',
      slideY: (1 - a2) * 14,
    });

    // Bottom Lumbar Stress Surge Card
    drawPill(ctx, 88, 1345, 904, 152, 18, 'rgba(15, 23, 42, 0.90)', '#EF4444', 3);
    drawText(ctx, `腰椎支點 P 即時受壓：${ph.Ralong3} N（直立 500 N 的 ${ph.stressRatio.toFixed(1)}×！）`, 118, 1404, aBar, {
      font: `800 33px ${SANS}`,
      color: '#FECACA',
    });
    const ratioFill = clamp01(ph.stressRatio / 7.0);
    drawPill(ctx, 118, 1428, 844, 36, 12, 'rgba(255,255,255,0.12)', null);
    drawPill(ctx, 118, 1428, Math.max(40, 844 * ratioFill), 36, 12, '#EF4444', null);
    return;
  }

  // =========================================================================
  // ACT 2 (F120..299, 4-10s): X-Ray Reveal Fig w -> Fig x
  // =========================================================================
  if (act === 2) {
    const lf = frame - 120;
    const fin = mapRange(lf, 0, 16, 0, 1, easeOutCubic);
    const fInfo = mapRange(lf, 55, 95, 0, 1, easeOutCubic);

    drawPill(ctx, 88, 224, 690, 58, 14, 'rgba(56, 189, 248, 0.16)', '#38BDF8', 2);
    drawText(ctx, '🦴 X 光拆解：人腰即係一根槓桿 PQ', 114, 265, fin, {
      font: `700 33px ${SANS}`,
      color: '#7DD3FC',
    });

    drawText(ctx, 'Fig w → Fig x 四力系統睇真啲', 92, 364, fin, {
      font: `800 54px ${SANS}`,
      color: '#F8FAFC',
    });
    drawText(ctx, 'W = 500 N (0.30m) · L = 100 N (0.50m) · 背肌 F 夾角得 10°', 92, 430, fInfo, {
      font: `700 29px ${SANS}`,
      color: '#FDE68A',
    });

    drawPill(ctx, 88, 1388, 904, 90, 16, 'rgba(15, 23, 42, 0.88)', 'rgba(148, 163, 184, 0.4)', 2);
    drawText(ctx, '🟣 F 背肌拉力 (35 cm)   🔴 W 上身重   🟠 L 紙箱重', 540, 1445, fInfo, {
      font: `700 31px ${SANS}`,
      color: '#E2E8F0',
      align: 'center',
    });
    return;
  }

  // =========================================================================
  // ACT 3 (F300..569, 10-19s): (b)(i) [2 marks] F = 3290 N
  // =========================================================================
  if (act === 3) {
    const lf = frame - 300;
    const fin = mapRange(lf, 0, 14, 0, 1, easeOutCubic);
    const s1 = mapRange(lf, 18, 42, 0, 1, easeOutCubic);
    const s2 = mapRange(lf, 92, 122, 0, 1, easeOutCubic);
    const s3 = mapRange(lf, 178, 206, 0, 1, easeOutBack);

    drawPill(ctx, 88, 224, 670, 56, 14, 'rgba(139, 61, 255, 0.14)', '#8B3DFF', 2);
    drawText(ctx, '考核 (b)(i) [2 marks]：對支點 P 取力矩', 114, 263, fin, {
      font: `700 32px ${SANS}`,
      color: '#6D28D9',
    });
    drawText(ctx, '背肌角度得 10° → 力臂極短要超大力！', 92, 360, fin, {
      font: `800 48px ${SANS}`,
      color: '#1E293B',
    });
    drawText(ctx, 'CW Moment = ACW Moment (消除未知力 R)', 92, 422, s1, {
      font: `700 31px ${SERIF}`,
      color: '#0284C7',
    });

    // Bottom step-by-step equation card
    drawPill(ctx, 88, 1265, 904, 250, 18, 'rgba(255, 255, 255, 0.94)', '#8B3DFF', 2.5);
    drawText(ctx, '① 500(0.30) + 100(0.50) = F (0.35) sin 10°', 120, 1326, s1, {
      font: `700 33px ${SANS}`,
      color: '#1E293B',
    });
    drawText(ctx, '② 200 N m = F × 0.0608 m   ← 切忌漏乘 sin 10°！', 120, 1390, s2, {
      font: `700 31px ${SANS}`,
      color: '#0284C7',
    });
    if (s3 > 0.02) {
      ctx.save();
      ctx.globalAlpha = s3;
      drawPill(ctx, 120, 1418, 840, 74, 14, 'rgba(139, 61, 255, 0.14)', '#8B3DFF', 2);
      drawText(ctx, '✅ F = 200 / (0.35 sin 10°) = 3290 N', 540, 1468, 1, {
        font: `800 39px ${SANS}`,
        color: '#5B21B6',
        align: 'center',
      });
      ctx.restore();
    }
    return;
  }

  // =========================================================================
  // ACT 4 (F570..809, 19-27s): (a) Direction of R + (b)(ii) R_along = 3240 N
  // =========================================================================
  if (act === 4) {
    const lf = frame - 570;
    const fin = mapRange(lf, 0, 14, 0, 1, easeOutCubic);
    const sSplit = mapRange(lf, 20, 48, 0, 1, easeOutCubic);
    const sRev = mapRange(lf, 90, 118, 0, 1, easeOutBack);
    const sAns = mapRange(lf, 155, 182, 0, 1, easeOutBack);

    drawPill(ctx, 88, 224, 720, 56, 14, 'rgba(16, 185, 129, 0.16)', '#10B981', 2);
    drawText(ctx, '考核 (a) & (b)(ii) [1+2 marks]：拆解支點力 R', 114, 263, fin, {
      font: `700 31px ${SANS}`,
      color: '#047857',
    });
    drawText(ctx, '點解 R 唔係純向右，而係指向右上方？', 92, 360, fin, {
      font: `800 47px ${SANS}`,
      color: '#1E293B',
    });
    drawText(ctx, 'F sin 10° ≈ 571 N ＜ W + L (600 N) → R 仲要向上補 29 N！', 92, 422, sSplit, {
      font: `700 28px ${SANS}`,
      color: '#B91C1C',
    });

    drawPill(ctx, 88, 1285, 904, 225, 18, 'rgba(255, 255, 255, 0.94)', '#10B981', 2.5);
    drawText(ctx, '✅ (a) R 指向右上方 (to the top right ↗) [1 mark]', 120, 1344, sRev, {
      font: `800 32px ${SANS}`,
      color: '#065F46',
    });
    drawText(ctx, '✅ (b)(ii) 沿脊柱平衡 F cos 10°：', 120, 1404, sAns, {
      font: `700 31px ${SANS}`,
      color: '#1E293B',
    });
    if (sAns > 0.02) {
      ctx.save();
      ctx.globalAlpha = sAns;
      drawPill(ctx, 120, 1426, 840, 64, 12, 'rgba(16, 185, 129, 0.16)', '#10B981', 2);
      drawText(ctx, 'R along spine = 3290 cos 10° = 3240 N', 540, 1469, 1, {
        font: `800 37px ${SANS}`,
        color: '#047857',
        align: 'center',
      });
      ctx.restore();
    }
    return;
  }

  // =========================================================================
  // ACT 5 (F810..1049, 27-35s): (b)(iii) 6.5x Comparison + 6-Mark Card + CTA
  // =========================================================================
  const lf5 = frame - 810;
  const fin = mapRange(lf5, 0, 18, 0, 1, easeOutCubic);
  const c1 = mapRange(lf5, 48, 72, 0, 1, easeOutBack);
  const c2 = mapRange(lf5, 84, 108, 0, 1, easeOutBack);
  const ctaIn = mapRange(lf5, 125, 152, 0, 1, easeOutBack);

  drawPill(ctx, 88, 224, 650, 56, 14, 'rgba(16, 185, 129, 0.2)', '#34D399', 2);
  drawText(ctx, '考核 (b)(iii) [1 mark]：彎腰 vs 正常直立 Fig y', 112, 263, fin, {
    font: `700 30px ${SANS}`,
    color: '#6EE7B7',
  });
  drawText(ctx, '企直條腰：壓力由 3240 N 跌到 500 N！', 92, 358, fin, {
    font: `800 48px ${SANS}`,
    color: '#F8FAFC',
  });
  drawText(ctx, '彎腰時腰椎負荷 ≈ 正常 6.5 倍（6.5 times）→ 極易受傷！', 92, 422, fin, {
    font: `700 30px ${SANS}`,
    color: '#FDE68A',
  });

  // Bottom 4-item Q32 6-mark checklist + Save/Try Interactive Tool CTA
  drawPill(ctx, 88, 1130, 904, 275, 18, 'rgba(15, 23, 42, 0.90)', '#38BDF8', 2.5);
  drawText(ctx, '📌 Q32 全 6 分必背答案清單（截圖溫書）', 120, 1185, c1, {
    font: `800 33px ${SANS}`,
    color: '#7DD3FC',
  });
  drawText(ctx, '(a) R points up to the right (↗ 右上方) [1m]', 120, 1238, c1, { font: `700 28px ${SANS}`, color: '#A7F3D0' });
  drawText(ctx, '(b)(i) 200 = F(0.35 sin 10°) ⇒ F = 3290 N [2m]', 120, 1288, c1, { font: `700 28px ${SANS}`, color: '#DDD6FE' });
  drawText(ctx, '(b)(ii) R∥ = 3290 cos 10° = 3240 N [2m]', 120, 1338, c2, { font: `700 28px ${SANS}`, color: '#BAE6FD' });
  drawText(ctx, '(b)(iii) 3240 N ≈ 6.5× normal 500 N → Spine injured [1m]', 120, 1384, c2, { font: `700 28px ${SANS}`, color: '#FECACA' });

  drawPill(ctx, 88, 1425, 904, 88, 18, 'rgba(249, 115, 22, 0.24)', '#FB923C', 2.5);
  drawText(ctx, '🔬 立即試玩 3D X光脊柱槓桿互動實驗室 👇', 540, 1480, ctaIn, {
    font: `800 36px ${SANS}`,
    color: '#FFEDD5',
    align: 'center',
  });
}
