/* generate.mjs — SVG 90종 + 카탈로그 마크다운 생성 */
import { writeFileSync, mkdirSync } from "node:fs";
import { PRODUCTS, CATEGORIES } from "./data.mjs";
import { renderProduct } from "./render.mjs";

const ROOT = new URL("../../assets/products/", import.meta.url).pathname;
mkdirSync(ROOT + "svg", { recursive: true });
mkdirSync(ROOT + "png", { recursive: true });

const pad = (n) => String(n).padStart(2, "0");
const RARITY_KO = { common: "일반", popular: "인기", rare: "레어", viral: "바이럴" };

if (PRODUCTS.length !== 90) throw new Error(`제품 수가 90이 아님: ${PRODUCTS.length}`);

for (const p of PRODUCTS) {
  writeFileSync(`${ROOT}svg/${pad(p.n)}.svg`, renderProduct(p, p.n));
}

/* ── 카탈로그 ─────────────────────────────────────── */
let md = `# 제품 이미지 카탈로그 (01–90)

게임 수정 프롬프트에 그대로 붙여 쓸 수 있는 제품 이미지 목록입니다.
이미지는 \`assets/products/png/NN.png\` (512×512, 배경 투명), 원본 벡터는 \`assets/products/svg/NN.svg\`.

> **저작권 안내**
> 여기 있는 이미지는 실제 제품 사진을 사용하지 않고 벡터로 새로 그린 오리지널 에셋입니다.
> 실제 브랜드명·제품명·패키지 디자인을 복제하지 않았고, 라벨의 제품명 자리는 읽히지 않는
> 추상 라인으로 처리했습니다. 상업적 사용에 제약이 없습니다.

## 사용법

게임 수정 프롬프트에 이렇게 쓰면 됩니다.

\`\`\`
첨부한 01~90 이미지를 제품 이미지로 붙여줘.
번호 ↔ 제품 매핑은 CATALOG.ko.md 표를 따르고,
Product 타입에 imageUrl 필드를 추가해서 /products/NN.png 를 가리키게 해줘.
\`\`\`

## 한눈에 보기

| 번호 | 카테고리 | 제품 유형 | 용기 | 대표 색 | 등급 | 가격(코인) |
| --- | --- | --- | --- | --- | --- | --- |
`;

for (const p of PRODUCTS) {
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  md += `| \`${pad(p.n)}\` | ${cat.ko} | ${p.ko} | ${p.vessel.split(" +")[0]} | ${p.color} | ${RARITY_KO[p.rarity]} | ${p.price.toLocaleString()} |\n`;
}

md += `\n---\n\n## 번호별 상세 설명\n`;

for (const c of CATEGORIES) {
  md += `\n### ${c.ko} (${c.en}) — ${pad(c.range[0])}~${pad(c.range[1])}\n`;
  for (const p of PRODUCTS.filter((x) => x.cat === c.id)) {
    md += `
#### \`${pad(p.n)}\` ${p.ko} — ${p.en}

- **카테고리**: ${c.ko} (\`${c.id}\`)
- **용기**: ${p.vessel}
- **색상**: ${p.color}
- **용량 표기**: ${p.volume ?? "—"}
- **특징**: ${p.feature}
- **게임 활용**: 등급 \`${p.rarity}\`(${RARITY_KO[p.rarity]}) · 기준가 \`${p.price}\` 코인 · 태그 \`${p.tags.join(", ")}\`
- **파일**: \`assets/products/png/${pad(p.n)}.png\` / \`assets/products/svg/${pad(p.n)}.svg\`
`;
  }
}

md += `
---

## 카테고리 요약

| 카테고리 | 번호 | 개수 | 색 성향 |
| --- | --- | --- | --- |
`;
const TONE = {
  skincare: "아쿠아·아이보리 중심의 저채도",
  makeup: "베이지·핑크 + 블랙 대비",
  lip: "핑크~레드 고채도",
  sun: "옐로우가 카테고리 식별 색",
  mask: "파우치 계열 원색 4종 + 중성 통",
  hair: "대형 보틀 위주, 블루·베이지",
  body: "파스텔 + 대형 보틀",
  perfume: "유리 + 골드/블랙, 반사 강함",
  snack: "오렌지·그린 원색, 편의점 감성",
};
for (const c of CATEGORIES) {
  md += `| ${c.ko} | \`${pad(c.range[0])}\`–\`${pad(c.range[1])}\` | 10 | ${TONE[c.id]} |\n`;
}

writeFileSync(ROOT + "CATALOG.ko.md", md);

/* ── 매핑 JSON (코드에서 바로 import 가능) ────────── */
const json = PRODUCTS.map((p) => ({
  imageId: pad(p.n),
  file: `png/${pad(p.n)}.png`,
  category: p.cat,
  nameKo: p.ko,
  nameEn: p.en,
  vessel: p.vessel,
  color: p.color,
  volume: p.volume ?? null,
  feature: p.feature,
  rarity: p.rarity,
  suggestedPrice: p.price,
  tags: p.tags,
}));
writeFileSync(ROOT + "catalog.json", JSON.stringify(json, null, 2));

console.log(`SVG ${PRODUCTS.length}개 + CATALOG.ko.md + catalog.json 생성 완료`);
