# assets/products — 제품 이미지 90종

K-뷰티 시뮬레이션 게임용 제품 이미지 세트입니다. 9개 카테고리 × 10개 = 90종.

| | |
| --- | --- |
| 이미지 | `png/01.png` ~ `png/90.png` (512×512, **배경 투명**) |
| 벡터 원본 | `svg/01.svg` ~ `svg/90.svg` |
| 번호별 설명 | [`CATALOG.ko.md`](./CATALOG.ko.md) |
| 기계 판독용 | [`catalog.json`](./catalog.json) |
| 전체 미리보기 | [`overview.png`](./overview.png) |

![overview](./overview.png)

## 번호 배정

| 번호 | 카테고리 |
| --- | --- |
| `01`–`10` | 스킨케어 |
| `11`–`20` | 메이크업 |
| `21`–`30` | 립 |
| `31`–`40` | 선케어 |
| `41`–`50` | 마스크 |
| `51`–`60` | 헤어 |
| `61`–`70` | 바디 |
| `71`–`80` | 향수 |
| `81`–`90` | 간식·음료 |

## 저작권

**실제 제품 사진을 사용하지 않았습니다.** 모든 이미지는 `tools/products/`의 생성기가
벡터 도형으로 처음부터 그린 오리지널 에셋입니다.

- 실제 브랜드명·제품명·로고·패키지 디자인을 복제하지 않았습니다.
- 라벨의 제품명 자리는 **읽히지 않는 추상 라인**으로 처리했습니다.
- 한국 헬스&뷰티 매장에서 흔히 보이는 *제품 유형 구성*(토너·앰플·시트마스크·선스틱 …)만
  참고했고, 특정 제품을 재현한 것이 아닙니다.
- 따라서 `k-beauty-simulation`의 `docs/PRODUCT.md` 라이선싱 원칙을 위반하지 않으며,
  별도 사용 허락 없이 상업적으로 쓸 수 있습니다.

## 다시 생성하기

```bash
node tools/products/generate.mjs    # data.mjs → SVG 90개 + 카탈로그
node tools/products/rasterize.mjs   # SVG → 투명 PNG 90개 (Playwright/Chromium 필요)
```

색·크기·용기 형태를 바꾸려면 `tools/products/data.mjs`의 해당 항목만 수정하면 됩니다.
새 용기 형태가 필요하면 `tools/products/render.mjs`의 `A.*` 아키타입을 추가하세요.
