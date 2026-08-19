/* ============================================================
   render.mjs — 오리지널 K-뷰티 제품 일러스트 SVG 생성기
   ------------------------------------------------------------
   실제 제품 사진을 일절 사용하지 않습니다. 모든 이미지는
   파라메트릭 벡터 도형으로 처음부터 그려집니다.
   라벨의 제품명 영역은 읽히지 않는 추상 라인으로 처리합니다.
   ============================================================ */

export const W = 512;
export const H = 512;
const GROUND = 448; // 제품이 서 있는 바닥 y좌표

/* ── 색 유틸 ───────────────────────────────────────────── */

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return {
    r: parseInt(n.slice(0, 2), 16),
    g: parseInt(n.slice(2, 4), 16),
    b: parseInt(n.slice(4, 6), 16),
  };
}

const hx = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");

/** amt > 0 → 흰색 방향, amt < 0 → 검정 방향 */
export function shade(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const t = amt > 0 ? 255 : 0;
  const p = Math.abs(amt);
  return `#${hx(r + (t - r) * p)}${hx(g + (t - g) * p)}${hx(b + (t - b) * p)}`;
}

/* ── 그라디언트 ───────────────────────────────────────── */

function stopsToSvg(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}%" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("");
}

/** 원통형 음영: 왼쪽 어둠 → 하이라이트 밴드 → 오른쪽 어둠 */
function cylStops(c, glass) {
  if (glass) {
    return [
      [0, shade(c, -0.2), 0.9],
      [8, shade(c, 0.05), 0.72],
      [20, shade(c, 0.55), 0.62],
      [30, "#ffffff", 0.78],
      [38, shade(c, 0.3), 0.6],
      [55, c, 0.72],
      [76, shade(c, -0.08), 0.8],
      [92, shade(c, -0.24), 0.88],
      [100, shade(c, -0.34), 0.92],
    ];
  }
  return [
    [0, shade(c, -0.36)],
    [6, shade(c, -0.2)],
    [17, shade(c, 0.08)],
    [28, shade(c, 0.34)],
    [36, shade(c, 0.16)],
    [54, c],
    [74, shade(c, -0.09)],
    [90, shade(c, -0.26)],
    [100, shade(c, -0.4)],
  ];
}

function grad(id, c, { glass = false, vertical = false } = {}) {
  const dir = vertical ? `x1="0" y1="0" x2="0" y2="1"` : `x1="0" y1="0" x2="1" y2="0"`;
  return `<linearGradient id="${id}" ${dir}>${stopsToSvg(cylStops(c, glass))}</linearGradient>`;
}

/** 금속(캡·펌프·밴드)용 */
function metalGrad(id, c) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stopsToSvg([
    [0, shade(c, -0.42)],
    [10, shade(c, -0.1)],
    [24, shade(c, 0.55)],
    [33, shade(c, 0.15)],
    [50, c],
    [68, shade(c, -0.18)],
    [86, shade(c, 0.22)],
    [100, shade(c, -0.44)],
  ])}</linearGradient>`;
}

/** 유리 표면 곡률 오버레이 (라벨 위에 덮어 원통감을 만든다) */
function curveGrad(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stopsToSvg([
    [0, "#0a1020", 0.4],
    [14, "#0a1020", 0.1],
    [26, "#ffffff", 0.26],
    [34, "#ffffff", 0.1],
    [58, "#0a1020", 0],
    [82, "#0a1020", 0.16],
    [100, "#0a1020", 0.42],
  ])}</linearGradient>`;
}

/* ── 공통 파츠 ─────────────────────────────────────────── */

function groundShadow(w, y = GROUND) {
  return `
  <ellipse cx="${W / 2}" cy="${y + 10}" rx="${w * 0.66}" ry="15" fill="#0d1526" opacity="0.26" filter="url(#fBlur14)"/>
  <ellipse cx="${W / 2}" cy="${y + 4}" rx="${w * 0.40}" ry="7" fill="#0d1526" opacity="0.34" filter="url(#fBlur6)"/>`;
}

/**
 * 라벨: 제품명은 읽히지 않는 추상 라인으로만 표현한다.
 * (실제 상표·제품명을 그리지 않기 위한 의도적 선택)
 */
function label(u, { cx, y, w, h, accent, tone = "#ffffff", volume, dark = false }) {
  const txt = dark ? "#ffffff" : "#39424f";
  const sub = dark ? "#ffffff" : "#8f9aa8";
  const x = cx - w / 2;
  const lx = cx - w * 0.3;
  const lw = w * 0.6;
  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(10, w * 0.06)}"
          fill="${tone}" opacity="${dark ? 0.16 : 0.95}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(10, w * 0.06)}"
          fill="none" stroke="${dark ? "#ffffff" : "#0b1220"}" stroke-opacity="0.1"/>
    <rect x="${lx}" y="${y + h * 0.2}" width="${lw * 0.34}" height="${Math.max(4, h * 0.05)}" rx="3"
          fill="${accent}" opacity="0.9"/>
    <rect x="${lx}" y="${y + h * 0.34}" width="${lw}" height="${Math.max(7, h * 0.1)}" rx="4"
          fill="${txt}" opacity="0.82"/>
    <rect x="${lx}" y="${y + h * 0.52}" width="${lw * 0.72}" height="${Math.max(5, h * 0.07)}" rx="3"
          fill="${txt}" opacity="0.5"/>
    <rect x="${lx}" y="${y + h * 0.66}" width="${lw * 0.45}" height="${Math.max(4, h * 0.045)}" rx="2"
          fill="${sub}" opacity="0.72"/>
    ${
      volume
        ? `<text x="${cx + w * 0.3}" y="${y + h - h * 0.12}" text-anchor="end"
             font-family="Helvetica, Arial, sans-serif" font-size="${Math.max(9, h * 0.11)}"
             fill="${sub}" opacity="0.85">${volume}</text>`
        : ""
    }
  </g>`;
}

/* ── 아키타입(용기 형태) ───────────────────────────────── */
/* 각 함수는 { defs, shape, before, after } 를 돌려준다.
   shape = 본체 클립 도형, before = 본체 뒤, after = 본체 위 */

const A = {};

/** 토너·샴푸·바디워시류 키 큰 원통 보틀 */
A.tallBottle = (u, p) => {
  const w = p.w ?? 150;
  const h = p.h ?? 300;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capH = p.capH ?? 44;
  const capW = w * (p.capW ?? 0.5);
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.16}"/>`,
    before: `
      <rect x="${W / 2 - capW / 2}" y="${y - capH + 8}" width="${capW}" height="${capH + 10}" rx="${capW * 0.22}"
            fill="url(#${u}cap)"/>
      <rect x="${W / 2 - capW / 2}" y="${y - capH + 8}" width="${capW}" height="7" rx="3.5"
            fill="#ffffff" opacity="0.25"/>`,
    label: { cx: W / 2, y: y + h * 0.28, w: w * 0.78, h: h * 0.44 },
    width: w,
  };
};

/** 세럼·앰플·헤어오일 스포이드 보틀 */
A.dropper = (u, p) => {
  const w = p.w ?? 112;
  const h = p.h ?? 210;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capW = w * 0.44;
  const capH = 66;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.1}"/>`,
    before: `
      <rect x="${W / 2 - w * 0.17}" y="${y - 14}" width="${w * 0.34}" height="20" fill="${shade(p.cap, -0.2)}"/>
      <rect x="${W / 2 - capW / 2}" y="${y - capH}" width="${capW}" height="${capH}" rx="6" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - capW / 2}" y="${y - capH}" width="${capW}" height="8" rx="4" fill="#ffffff" opacity="0.22"/>
      <rect x="${W / 2 - capW / 2 + 4}" y="${y - capH + 16}" width="${capW - 8}" height="3" fill="#000" opacity="0.18"/>`,
    label: { cx: W / 2, y: y + h * 0.3, w: w * 0.8, h: h * 0.44 },
    width: w,
  };
};

/** 크림·왁스·스크럽 자르 */
A.jar = (u, p) => {
  const w = p.w ?? 200;
  const h = p.h ?? 130;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const lidH = p.lidH ?? 62;
  const lidW = w * 1.04;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.09}"/>`,
    before: `
      <rect x="${W / 2 - lidW / 2}" y="${y - lidH}" width="${lidW}" height="${lidH + 14}" rx="${lidW * 0.08}"
            fill="url(#${u}cap)"/>
      <rect x="${W / 2 - lidW / 2}" y="${y - lidH}" width="${lidW}" height="9" rx="4.5" fill="#ffffff" opacity="0.28"/>
      <rect x="${W / 2 - lidW / 2}" y="${y - 2}" width="${lidW}" height="4" fill="#000" opacity="0.16"/>
      <ellipse cx="${W / 2}" cy="${y - lidH + 22}" rx="${lidW * 0.2}" ry="9" fill="#ffffff" opacity="0.14"/>`,
    label: { cx: W / 2, y: y + h * 0.24, w: w * 0.62, h: h * 0.52 },
    width: lidW,
  };
};

/** 클렌징폼·선크림·핸드크림 튜브 */
A.tube = (u, p) => {
  const w = p.w ?? 118;
  const h = p.h ?? 280;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capH = p.capH ?? 40;
  const shoulder = h * 0.16;
  const capW = w * 0.62;
  return {
    shape: `<path d="M ${x} ${y + h - 8}
      L ${x} ${y + shoulder}
      Q ${x} ${y} ${x + w * 0.32} ${y}
      L ${x + w * 0.68} ${y}
      Q ${x + w} ${y} ${x + w} ${y + shoulder}
      L ${x + w} ${y + h - 8}
      Q ${x + w} ${y + h} ${x + w - 10} ${y + h}
      L ${x + 10} ${y + h}
      Q ${x} ${y + h} ${x} ${y + h - 8} Z"/>`,
    before: `
      <rect x="${W / 2 - capW / 2}" y="${y - capH + 6}" width="${capW}" height="${capH}" rx="7" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - capW / 2}" y="${y - capH + 6}" width="${capW}" height="6" rx="3" fill="#ffffff" opacity="0.24"/>`,
    after: `
      <rect x="${x + 6}" y="${y + h - 16}" width="${w - 12}" height="4" rx="2" fill="#000" opacity="0.14"/>
      <rect x="${x + 6}" y="${y + h - 9}" width="${w - 12}" height="3" rx="1.5" fill="#000" opacity="0.1"/>`,
    label: { cx: W / 2, y: y + h * 0.3, w: w * 0.8, h: h * 0.44 },
    width: w,
  };
};

/** 로션·에센스 펌프 보틀 */
A.pump = (u, p) => {
  const w = p.w ?? 148;
  const h = p.h ?? 262;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const neckW = w * 0.36;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.14}"/>`,
    before: `
      <rect x="${W / 2 - neckW / 2}" y="${y - 26}" width="${neckW}" height="32" rx="4" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - neckW / 2 - 4}" y="${y - 44}" width="${neckW + 8}" height="22" rx="6" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - neckW / 2 - 4}" y="${y - 44}" width="${neckW + 8}" height="6" rx="3" fill="#fff" opacity="0.28"/>
      <rect x="${W / 2 - 6}" y="${y - 74}" width="12" height="32" rx="3" fill="url(#${u}cap)"/>
      <path d="M ${W / 2 - 6} ${y - 78} L ${W / 2 + 34} ${y - 78} L ${W / 2 + 34} ${y - 62} L ${W / 2 + 6} ${y - 62} Z"
            fill="url(#${u}cap)"/>
      <rect x="${W / 2 + 22}" y="${y - 62}" width="12" height="7" rx="2" fill="${shade(p.cap, -0.3)}"/>`,
    label: { cx: W / 2, y: y + h * 0.3, w: w * 0.78, h: h * 0.44 },
    width: w,
  };
};

/** 미스트·픽서·드라이샴푸 스프레이 */
A.spray = (u, p) => {
  const w = p.w ?? 128;
  const h = p.h ?? 268;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const neckW = w * 0.4;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.15}"/>`,
    before: `
      <rect x="${W / 2 - neckW / 2}" y="${y - 20}" width="${neckW}" height="26" rx="4" fill="url(#${u}cap)"/>
      <path d="M ${W / 2 - neckW / 2 - 6} ${y - 56} L ${W / 2 + neckW / 2 + 6} ${y - 56}
               L ${W / 2 + neckW / 2 + 6} ${y - 16} L ${W / 2 - neckW / 2 - 6} ${y - 16} Z"
            rx="6" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - neckW / 2 - 6}" y="${y - 56}" width="${neckW + 12}" height="7" rx="3" fill="#fff" opacity="0.26"/>
      <rect x="${W / 2 + neckW / 2 + 4}" y="${y - 48}" width="10" height="8" rx="2" fill="${shade(p.cap, -0.34)}"/>`,
    label: { cx: W / 2, y: y + h * 0.3, w: w * 0.78, h: h * 0.44 },
    width: w,
  };
};

/** 쿠션·팩트·블러셔 컴팩트 (원형 케이스, 살짝 위에서 본 각도) */
A.compact = (u, p) => {
  const w = p.w ?? 240;       // 케이스 지름
  const sideH = p.h ?? 92;    // 측면 두께
  const x = W / 2 - w / 2;
  const ry = w * 0.17;        // 원형 윗면의 세로 반지름
  const topY = GROUND - ry - sideH;
  const gy = GROUND - ry;
  return {
    shape: `<path d="M ${x} ${topY}
      L ${x} ${gy}
      A ${w / 2} ${ry} 0 0 0 ${x + w} ${gy}
      L ${x + w} ${topY} Z"/>`,
    over: `
      <ellipse cx="${W / 2}" cy="${topY}" rx="${w / 2}" ry="${ry}" fill="url(#${u}cap)"/>
      <ellipse cx="${W / 2}" cy="${topY}" rx="${w / 2}" ry="${ry}" fill="none"
               stroke="#0b1220" stroke-opacity="0.16" stroke-width="1.5"/>
      <ellipse cx="${W / 2}" cy="${topY + 3}" rx="${w * 0.40}" ry="${ry * 0.72}"
               fill="#0b1220" opacity="0.07"/>
      <ellipse cx="${W / 2}" cy="${topY - 2}" rx="${w * 0.30}" ry="${ry * 0.5}"
               fill="#ffffff" opacity="0.3"/>
      <ellipse cx="${W / 2}" cy="${topY}" rx="${w * 0.13}" ry="${ry * 0.34}"
               fill="${p.accent ?? "#ffffff"}" opacity="0.55"/>
      <path d="M ${x + 6} ${topY + 4} A ${w / 2 - 6} ${ry} 0 0 0 ${x + w - 6} ${topY + 4}"
            fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>`,
    after: `
      <rect x="${x}" y="${topY + sideH * 0.42}" width="${w}" height="3" fill="#0b1220" opacity="0.14"/>`,
    label: { cx: W / 2, y: topY + sideH * 0.52, w: w * 0.4, h: sideH * 0.42 },
    width: w,
  };
};

/** 아이섀도·립 팔레트 (열린 상태) */
A.palette = (u, p) => {
  const w = p.w ?? 300;
  const h = p.h ?? 170;
  const x = W / 2 - w / 2;
  const y = GROUND - h - 18;
  const pans = p.pans ?? ["#e9c9b6", "#c98f74", "#a8624c", "#7d4436", "#e2b9a3", "#b8785f", "#8c5240", "#5f3327"];
  const cols = 4;
  const rows = Math.ceil(pans.length / cols);
  const padX = 26;
  const padY = 26;
  const pw = (w - padX * 2) / cols - 8;
  const ph = (h - padY * 2) / rows - 8;
  const cells = pans
    .map((c, i) => {
      const cx = x + padX + (i % cols) * (pw + 8);
      const cy = y + padY + Math.floor(i / cols) * (ph + 8);
      return `<rect x="${cx}" y="${cy}" width="${pw}" height="${ph}" rx="5" fill="${c}"/>
              <rect x="${cx}" y="${cy}" width="${pw}" height="${ph * 0.42}" rx="5" fill="#fff" opacity="0.16"/>
              <rect x="${cx}" y="${cy}" width="${pw}" height="${ph}" rx="5" fill="none" stroke="#000" stroke-opacity="0.18"/>`;
    })
    .join("");
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h + 18}" rx="14"/>`,
    after: `
      <rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" rx="8" fill="#0b1220" opacity="0.22"/>
      ${cells}
      <rect x="${x + 8}" y="${GROUND - 14}" width="${w - 16}" height="5" rx="2.5" fill="#000" opacity="0.2"/>`,
    width: w,
  };
};

/** 마스카라·아이라이너·립글로스 완드 */
A.wand = (u, p) => {
  const w = p.w ?? 62;
  const h = p.h ?? 250;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capH = h * 0.52;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.34}"/>`,
    after: `
      <rect x="${x - 3}" y="${y}" width="${w + 6}" height="${capH}" rx="${(w + 6) * 0.34}" fill="url(#${u}cap)"/>
      <rect x="${x - 3}" y="${y + capH - 8}" width="${w + 6}" height="8" fill="#000" opacity="0.2"/>
      <rect x="${x + 4}" y="${y + 10}" width="${w * 0.16}" height="${capH - 30}" rx="5" fill="#fff" opacity="0.3"/>`,
    label: { cx: W / 2, y: y + capH + 24, w: w * 0.82, h: h * 0.3 },
    width: w,
  };
};

/** 립스틱 (뚜껑 열린 상태, 사선 팁) */
A.lipstick = (u, p) => {
  const w = p.w ?? 74;
  const h = p.h ?? 150;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const bw = w * 0.6;
  const bx = W / 2 - bw / 2;
  const bulletH = 78;
  const by = y - bulletH;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.16}"/>`,
    before: `
      <path d="M ${bx} ${by + bulletH}
               L ${bx} ${by + 22}
               Q ${bx} ${by + 4} ${bx + bw * 0.34} ${by}
               L ${bx + bw} ${by + 26}
               L ${bx + bw} ${by + bulletH} Z" fill="url(#${u}acc)"/>
      <path d="M ${bx + bw * 0.1} ${by + bulletH} L ${bx + bw * 0.1} ${by + 24}
               Q ${bx + bw * 0.14} ${by + 10} ${bx + bw * 0.34} ${by + 6}
               L ${bx + bw * 0.34} ${by + bulletH} Z" fill="#fff" opacity="0.22"/>
      <rect x="${bx - 5}" y="${by + bulletH - 12}" width="${bw + 10}" height="16" rx="4" fill="url(#${u}cap)"/>`,
    label: { cx: W / 2, y: y + h * 0.3, w: w * 0.72, h: h * 0.4 },
    width: w,
  };
};

/** 립틴트·미니 튜브 */
A.tint = (u, p) => {
  const w = p.w ?? 66;
  const h = p.h ?? 180;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capH = h * 0.34;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.2}"/>`,
    after: `
      <rect x="${x - 2}" y="${y}" width="${w + 4}" height="${capH}" rx="${w * 0.22}" fill="url(#${u}cap)"/>
      <rect x="${x - 2}" y="${y + capH - 5}" width="${w + 4}" height="5" fill="#000" opacity="0.22"/>
      <rect x="${x + 5}" y="${y + 8}" width="${w * 0.14}" height="${capH - 22}" rx="4" fill="#fff" opacity="0.3"/>`,
    label: { cx: W / 2, y: y + capH + 18, w: w * 0.84, h: h * 0.42 },
    width: w,
  };
};

/** 선스틱·데오드란트·고체향수 스틱 */
A.stick = (u, p) => {
  const w = p.w ?? 104;
  const h = p.h ?? 240;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capH = h * 0.42;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.3}"/>`,
    after: `
      <rect x="${x - 3}" y="${y}" width="${w + 6}" height="${capH}" rx="${w * 0.32}" fill="url(#${u}cap)"/>
      <rect x="${x - 3}" y="${y + capH - 7}" width="${w + 6}" height="7" fill="#000" opacity="0.2"/>
      <ellipse cx="${W / 2}" cy="${y + 10}" rx="${w * 0.42}" ry="7" fill="#fff" opacity="0.22"/>`,
    label: { cx: W / 2, y: y + capH + 20, w: w * 0.82, h: h * 0.38 },
    width: w,
  };
};

/** 시트마스크·젤리 파우치 */
A.pouch = (u, p) => {
  const w = p.w ?? 240;
  const h = p.h ?? 300;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const teeth = [];
  for (let i = 0; i <= 12; i++) {
    const tx = x + (w / 12) * i;
    teeth.push(`${tx},${y + (i % 2 ? 12 : 2)}`);
  }
  return {
    shape: `<path d="M ${x} ${y} L ${teeth.join(" L ")} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z"/>`,
    after: `
      <rect x="${x}" y="${y + 16}" width="${w}" height="3" fill="#000" opacity="0.12"/>
      <rect x="${x}" y="${y + h - 20}" width="${w}" height="3" fill="#000" opacity="0.12"/>
      <path d="M ${x + w - 34} ${y + 2} l 14 14 l -14 0 Z" fill="#000" opacity="0.18"/>
      <ellipse cx="${W / 2}" cy="${y + h * 0.42}" rx="${w * 0.3}" ry="${h * 0.2}" fill="#fff" opacity="0.14"/>`,
    label: { cx: W / 2, y: y + h * 0.3, w: w * 0.72, h: h * 0.42 },
    width: w,
  };
};

/** 향수 각병 */
A.perfume = (u, p) => {
  const w = p.w ?? 176;
  const h = p.h ?? 218;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capW = w * 0.42;
  const capH = 58;
  const neckW = w * 0.3;
  return {
    shape: `<path d="M ${x + 10} ${y} L ${x + w - 10} ${y}
             Q ${x + w} ${y} ${x + w} ${y + 14}
             L ${x + w} ${y + h - 16}
             Q ${x + w} ${y + h} ${x + w - 16} ${y + h}
             L ${x + 16} ${y + h}
             Q ${x} ${y + h} ${x} ${y + h - 16}
             L ${x} ${y + 14} Q ${x} ${y} ${x + 10} ${y} Z"/>`,
    before: `
      <rect x="${W / 2 - neckW / 2}" y="${y - 24}" width="${neckW}" height="30" fill="url(#${u}body)" opacity="0.9"/>
      <rect x="${W / 2 - neckW / 2 - 4}" y="${y - 32}" width="${neckW + 8}" height="12" rx="3" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - capW / 2}" y="${y - 32 - capH}" width="${capW}" height="${capH + 6}" rx="6" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - capW / 2}" y="${y - 32 - capH}" width="${capW}" height="8" rx="4" fill="#fff" opacity="0.3"/>`,
    after: `
      <path d="M ${x + 4} ${y + h * 0.38} L ${x + w - 4} ${y + h * 0.38} L ${x + w - 4} ${y + h - 18}
               Q ${x + w - 4} ${y + h - 4} ${x + w - 18} ${y + h - 4}
               L ${x + 18} ${y + h - 4} Q ${x + 4} ${y + h - 4} ${x + 4} ${y + h - 18} Z"
            fill="url(#${u}acc)" opacity="0.75"/>
      <rect x="${x + 4}" y="${y + h * 0.38}" width="${w - 8}" height="4" fill="#fff" opacity="0.3"/>`,
    label: { cx: W / 2, y: y + h * 0.12, w: w * 0.5, h: h * 0.2, flat: true },
    width: w,
  };
};

/** 롤온 향수 */
A.rollon = (u, p) => {
  const w = p.w ?? 84;
  const h = p.h ?? 176;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.28}"/>`,
    before: `
      <rect x="${W / 2 - w * 0.22}" y="${y - 18}" width="${w * 0.44}" height="24" rx="5" fill="url(#${u}cap)"/>
      <circle cx="${W / 2}" cy="${y - 24}" r="${w * 0.2}" fill="url(#${u}cap)"/>
      <circle cx="${W / 2 - w * 0.06}" cy="${y - 28}" r="${w * 0.06}" fill="#fff" opacity="0.6"/>`,
    label: { cx: W / 2, y: y + h * 0.26, w: w * 0.8, h: h * 0.46 },
    width: w,
  };
};

/** 캔 음료 */
A.can = (u, p) => {
  const w = p.w ?? 140;
  const h = p.h ?? 250;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  return {
    shape: `<path d="M ${x} ${y + 18} Q ${x} ${y + 4} ${x + 12} ${y + 2}
             L ${x + w - 12} ${y + 2} Q ${x + w} ${y + 4} ${x + w} ${y + 18}
             L ${x + w} ${y + h - 18} Q ${x + w} ${y + h - 2} ${x + w - 12} ${y + h}
             L ${x + 12} ${y + h} Q ${x} ${y + h - 2} ${x} ${y + h - 18} Z"/>`,
    before: `
      <ellipse cx="${W / 2}" cy="${y + 2}" rx="${w * 0.44}" ry="9" fill="url(#${u}cap)"/>
      <ellipse cx="${W / 2}" cy="${y + 1}" rx="${w * 0.3}" ry="5" fill="${shade(p.cap, -0.3)}"/>`,
    after: `
      <rect x="${x}" y="${y + 20}" width="${w}" height="4" fill="#000" opacity="0.14"/>
      <rect x="${x}" y="${y + h - 26}" width="${w}" height="4" fill="#000" opacity="0.14"/>`,
    label: { cx: W / 2, y: y + h * 0.28, w: w * 0.84, h: h * 0.42 },
    width: w,
  };
};

/** 이너뷰티 드링크 보틀 */
A.drink = (u, p) => {
  const w = p.w ?? 116;
  const h = p.h ?? 226;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const nw = w * 0.46;
  return {
    shape: `<path d="M ${x} ${y + 54} Q ${x + w * 0.06} ${y + 20} ${W / 2 - nw / 2} ${y + 10}
             L ${W / 2 + nw / 2} ${y + 10} Q ${x + w * 0.94} ${y + 20} ${x + w} ${y + 54}
             L ${x + w} ${y + h - 14} Q ${x + w} ${y + h} ${x + w - 14} ${y + h}
             L ${x + 14} ${y + h} Q ${x} ${y + h} ${x} ${y + h - 14} Z"/>`,
    before: `
      <rect x="${W / 2 - nw / 2 - 3}" y="${y - 20}" width="${nw + 6}" height="34" rx="5" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - nw / 2 - 3}" y="${y - 20}" width="${nw + 6}" height="7" rx="3" fill="#fff" opacity="0.3"/>`,
    label: { cx: W / 2, y: y + h * 0.36, w: w * 0.88, h: h * 0.4 },
    width: w,
  };
};

/** 바·스낵 플로우랩 */
A.barPack = (u, p) => {
  const w = p.w ?? 300;
  const h = p.h ?? 120;
  const x = W / 2 - w / 2;
  const y = GROUND - h - 6;
  const fin = 30;
  return {
    shape: `<rect x="${x + fin}" y="${y}" width="${w - fin * 2}" height="${h}" rx="10"/>`,
    before: `
      <path d="M ${x + fin} ${y + 12} L ${x} ${y + 4} L ${x} ${y + h - 4} L ${x + fin} ${y + h - 12} Z" fill="url(#${u}cap)"/>
      <path d="M ${x + w - fin} ${y + 12} L ${x + w} ${y + 4} L ${x + w} ${y + h - 4} L ${x + w - fin} ${y + h - 12} Z" fill="url(#${u}cap)"/>`,
    after: `
      <rect x="${x + fin}" y="${y + h * 0.5 - 2}" width="${w - fin * 2}" height="3" fill="#fff" opacity="0.16"/>`,
    label: { cx: W / 2, y: y + h * 0.2, w: w * 0.52, h: h * 0.6, flat: true },
    width: w,
  };
};

/** 스틱포·멀티팩 종이 박스 */
A.box = (u, p) => {
  const w = p.w ?? 220;
  const h = p.h ?? 260;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const d = 34;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`,
    before: `
      <path d="M ${x + w} ${y} L ${x + w + d} ${y - d * 0.5} L ${x + w + d} ${y + h - d * 0.5} L ${x + w} ${y + h} Z"
            fill="${shade(p.body, -0.28)}"/>
      <path d="M ${x} ${y} L ${x + d} ${y - d * 0.5} L ${x + w + d} ${y - d * 0.5} L ${x + w} ${y} Z"
            fill="${shade(p.body, 0.2)}"/>`,
    label: { cx: W / 2, y: y + h * 0.24, w: w * 0.74, h: h * 0.5 },
    width: w + d,
  };
};

/** 아이패치·클레이팩 넓은 통 */
A.tub = (u, p) => {
  const w = p.w ?? 210;
  const h = p.h ?? 160;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const lidH = 40;
  return {
    shape: `<path d="M ${x + 8} ${y} L ${x + w - 8} ${y} L ${x + w} ${y + h - 12}
             Q ${x + w} ${y + h} ${x + w - 16} ${y + h} L ${x + 16} ${y + h}
             Q ${x} ${y + h} ${x} ${y + h - 12} Z"/>`,
    before: `
      <rect x="${x - 8}" y="${y - lidH}" width="${w + 16}" height="${lidH + 10}" rx="10" fill="url(#${u}cap)"/>
      <rect x="${x - 8}" y="${y - lidH}" width="${w + 16}" height="8" rx="4" fill="#fff" opacity="0.26"/>`,
    label: { cx: W / 2, y: y + h * 0.2, w: w * 0.66, h: h * 0.55 },
    width: w + 16,
  };
};

/** 비누바 */
A.soap = (u, p) => {
  const w = p.w ?? 250;
  const h = p.h ?? 110;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/>`,
    after: `
      <rect x="${x + 10}" y="${y + 8}" width="${w - 20}" height="${h * 0.3}" rx="14" fill="#fff" opacity="0.16"/>
      <rect x="${W / 2 - w * 0.24}" y="${y + h * 0.34}" width="${w * 0.48}" height="${h * 0.36}" rx="6"
            fill="#0b1220" opacity="0.1"/>`,
    label: null,
    width: w,
  };
};

/** 정제·젤리 이너뷰티 통 */
A.supplement = (u, p) => {
  const w = p.w ?? 150;
  const h = p.h ?? 210;
  const x = W / 2 - w / 2;
  const y = GROUND - h;
  const capW = w * 0.66;
  return {
    shape: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.12}"/>`,
    before: `
      <rect x="${W / 2 - capW / 2}" y="${y - 44}" width="${capW}" height="52" rx="8" fill="url(#${u}cap)"/>
      <rect x="${W / 2 - capW / 2}" y="${y - 44}" width="${capW}" height="8" rx="4" fill="#fff" opacity="0.26"/>
      <rect x="${W / 2 - capW / 2}" y="${y - 26}" width="${capW}" height="3" fill="#000" opacity="0.16"/>`,
    label: { cx: W / 2, y: y + h * 0.26, w: w * 0.8, h: h * 0.5 },
    width: w,
  };
};

/* ── 조립 ─────────────────────────────────────────────── */

export function renderProduct(p, seq) {
  const u = `p${String(seq).padStart(2, "0")}`;
  const build = A[p.form];
  if (!build) throw new Error(`unknown form: ${p.form} (${p.n})`);
  const geo = build(u, p);

  const defs = `
  <defs>
    <filter id="fBlur14" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="fBlur6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="fBlur3" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
    ${grad(`${u}body`, p.body, { glass: !!p.glass })}
    ${metalGrad(`${u}cap`, p.cap)}
    ${grad(`${u}acc`, p.accent ?? p.body)}
    ${curveGrad(`${u}curve`)}
    <clipPath id="${u}clip">${geo.shape}</clipPath>
  </defs>`;

  const lbl = geo.label
    ? label(u, {
        cx: geo.label.cx,
        y: geo.label.y,
        w: geo.label.w,
        h: geo.label.h,
        accent: p.accent ?? shade(p.body, -0.3),
        tone: p.labelDark ? "#0b1220" : "#ffffff",
        dark: !!p.labelDark,
        volume: p.volume,
      })
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${defs}
${groundShadow(geo.width)}
${geo.before ?? ""}
<g clip-path="url(#${u}clip)">
  ${geo.shape.replace("/>", ` fill="url(#${u}body)"/>`)}
  ${lbl}
  ${geo.after ?? ""}
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#${u}curve)"/>
  <rect x="0" y="0" width="${W}" height="${H}" fill="none"/>
</g>
${geo.shape.replace("/>", ` fill="none" stroke="#0b1220" stroke-opacity="0.16" stroke-width="1.5"/>`)}
${geo.over ?? ""}
</svg>`;
}
