# 기계를 부순 밤들 — 러다이트 1811–1817
브라우저에서 바로 열리는 1인칭 WebGL2 장면. 두 부분으로 되어 있습니다.

**바로 열기: https://9811ksy-stack.github.io/luddite-bodycam/**

- **망치 들기**: 등불 켜진 빈 공방에서 편직기, 레이스 기계, 유리병, 창틀을 약 2,700개 조각으로 부수는 ASMR 체험
- **시대 걷기**: 1811년부터 1817년까지 여섯 시기를 보디캠 시점으로 걷는 길

## 실행
- 웹에 올리기: `dist/` 폴더를 정적 호스팅에 그대로 올리면 됩니다. GitHub에서는 `.github/workflows/pages.yml`이 자동으로 빌드해 Pages에 올립니다.
- 컴퓨터에서: `npm install && npm run dev`
- 아이패드·아이폰: 위에서 만든 웹 주소를 사파리로 엽니다. zip 파일은 아이패드에서 직접 실행할 수 없습니다.

아이패드는 32비트 HDR 버퍼를 지원하지 않아 16비트 버퍼로 그리고, 해상도와 텍스처 크기를 자동으로 낮춥니다.

## 시놉시스
가슴에 카메라를 단 기록자가 한 길을 걷는다. 편직 공방의 아침, 편직기를 끌어내는 골목, 총성이 울리는 공장, 눈 내리는 교수대, 레이스가 타는 공장, 굴뚝이 늘어선 빗길. 망치 소리는 뒤로 갈수록 드물어지고 굴뚝은 늘어난다. 이기는 사람은 나오지 않는다. 마지막에 남는 것은 진창에 버려진 편직기 한 대다.

| 시기 | 장소 | 빛 |
|---|---|---|
| 1811. 3 | 아널드, 편직 공방 | 긴 창으로 드는 아침 햇살 |
| 1812. 1 | 레넌, 골목 | 비, 횃불, 모닥불 |
| 1812. 4 | 로폴즈 공장 | 달빛, 총구 섬광 |
| 1813. 1 | 요크 성 | 눈 내리는 새벽 |
| 1816. 6 | 러프버러 레이스 공장 | 불타는 레이스 |
| 1817. 6 | 펜트리치 길 | 비 섞인 저녁노을 |

## 구조
- `tools/textures.c`, `tools/textures.mjs`: 재질 13종과 벽보 4종. sharp로 합성·인코딩
- `tools/figures.c`: 인물 10종 (거리장 조각 → 메시)
- `tools/props.mjs`, `tools/world.mjs`: 편직기, 레이스 기계, 건물, 배치
- `tools/bake.c`: 경로 추적 전역 조명 (하늘 / 달·해 / 불빛 그룹 분리)
- `tools/room.mjs`, `src/smash.js`, `src/asmr.js`: 부서지는 공방, 파괴 물리, 합성 음향
- `src/shaders/*.glsl`: PBR, 평면 반사, 볼류메트릭 안개, 불꽃, 비·눈, 보디캠 렌즈
- 자산 다시 만들기(gcc 필요): `gcc -O3 -march=native -ffast-math -w tools/figures.c -o build/figures -lm && mkdir -p build/fig build/fig1 && build/figures build/fig 0.0092 0.0042 && build/figures build/fig1 0.02 0.0105 && npm run assets`

## 완성본

주소: https://9811ksy-stack.github.io/luddite-bodycam/complete.html

시대 걷기, 기록 재생, 망치 들기, 잠입 게임을 한 화면에서 고르는 합본입니다. `complete.html`과 `src/complete.js`가 두 게임을 그대로 불러옵니다.

## 가동되지 않는 밤 (잠입 게임)

주소: https://9811ksy-stack.github.io/luddite-bodycam/night.html

밤의 공장 마당에 숨어들어 건물 다섯 채(편직, 레이스, 방적, 전단, 직조)에 흩어진 기계 열 대를 부수는 게임입니다. 건물 위치는 `src/boxes.js`, 기계 모형은 `tools/machines.mjs`에 있습니다. 공장주가 감시하며 돌고, 망치 소리를 들은 순사가 옵니다. 화면 위의 눈이 크게 떠지면 들킨 것입니다.

- 페이지 `night.html`, 게임 `src/night.js`, 순사와 공장주 `src/guards.js`, 소리 `src/nightsnd.js`
- 무대 다시 굽기: `node tools/night.mjs`
- 자동 플레이 검사: `npx vite preview --port 4173` 실행 후 `python3 tools/nplay.py careless,still`
- 난이도 네 가지(쉬움, 보통, 어려움, 헬 모드)는 `src/guards.js`의 `LEVEL`에서 조절합니다.
