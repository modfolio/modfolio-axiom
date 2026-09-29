# modfolio-axiom 도메인 컨텍스트 — 옛 `CLAUDE.md` 의 repo 소유 구간 (원문 그대로)

> **frontmatter 없음 = 항상 로드.** 2026-09-30 fleet-4 캠페인에서 옮겼다.
> 중립 하네스가 `CLAUDE.md` 를 포인터로 바꾸면서 원문은 `.modfolio/context/CLAUDE.md` 에 보존됐지만
> 아무도 그 파일을 임포트하지 않아 이 repo 의 역할·스택·명령·불변 원칙이 자동 로드에서 빠져 있었다
> (MODFOLIO.md §Context map). 아래는 그 구간의 **원문**이다. 은퇴한 공급자 시대 정책(Context Rot ·
> Skills 목록 · Sub Agents · Model Routing · Paper.design · 옛 Quality Gate 명령)은 옮기지 않았다 —
> 게이트는 `bun run gate:quick` · `gate:full` 이고 모델·effort 는 `.modfolio/ai-routing.json` 이 정한다.
>
> ⚠ **원문에서 낡은 사실 (2026-09-30 실측 · 원문은 고치지 않았다)**:
> - 배포는 CF Pages 가 아니라 **CF Workers** 두 개다 — `modfolio-axiom`(Astro 랜딩 · `axiom.modfolio.io`)과
>   `modfolio-axiom-app`(Qwik City 포탈 · `nexus.modfolio.io`). 둘 다 `apps/*/wrangler.jsonc` 가 정본이다.
> - Qwik City 는 `axiom.modfolio.io` 가 아니라 **`nexus.modfolio.io`** 에서 돈다. `axiom.modfolio.io` 는 Astro 랜딩이다.
> - 폰트는 Adobe Typekit 이 아니라 **셀프호스팅**(`@modfolio/fonts` 생성물 · 가족 B)이다.

## 이 레포의 역할

Modfolio Axiom 계열(기술/모빌리티) 앱의 **그룹 랜딩 포탈**. 생태계 유일의 Qwik City 앱으로, resumability PoC를 겸한다.

## Tech Stack

- **Framework**: Qwik City (resumability — hydration 없이 즉시 interactive)
- **Runtime**: Bun
- **Language**: TypeScript (strict)
- **Lint/Format**: Biome v2
- **Deploy**: CF Pages (`modfolio-axiom`)
- **Domain**: `axiom.modfolio.io`
- **SSO**: modfolio-connect (OIDC PKCE, `@modfolio/connect-sdk/qwik`)

## Commands

| Command | Description |
|---------|-------------|
| `bun run dev` | App 개발 서버 |
| `bun run dev:landing` | Landing 개발 서버 |
| `bun run build` | 전체 빌드 (landing + app) |
| `bun run build:landing` | Landing만 빌드 |
| `bun run build:app` | App만 빌드 |
| `bun run check` | Biome lint + format 검사 |
| `bun run typecheck` | TypeScript strict mode 검사 |
| `bun run lint` | Biome lint |
| `bun run format` | Biome format |
| `bun run quality:all` | check + typecheck (양쪽 앱) |
| `bun run preview` | 프로덕션 프리뷰 |

## Monorepo Topology

```
modfolio-axiom/
├── apps/
│   ├── landing/          # Astro — 마케팅 랜딩 (axiom.modfolio.io)
│   │   └── src/
│   │       ├── layouts/  # Base.astro
│   │       ├── pages/    # index, about, domains, contact 등
│   │       └── styles/   # 3-tier 디자인 토큰 (primitives/semantic/accent)
│   └── app/              # Qwik City — SSO 포탈 앱
│       └── src/
│           ├── components/portal/  # AppCard, AppGrid, PortalHeader 등
│           ├── routes/             # index, auth/ (login/callback/logout)
│           └── styles/             # 동일 토큰 시스템 (app 전용 값만 다름)
├── knowledge/            # 프로젝트 지식 (global.md, projects/)
└── memory/               # 자가학습 데이터 (.gitignore로 내용 제외)
```

**Landing (Astro)**: zero-JS 기본, GSAP + WebGL은 island 패턴으로 로드. `--content-max-width: 1120px`.
**App (Qwik City)**: resumable SSO 포탈. `--content-max-width: 960px`. component$ wrapper 필수.

## 불변 원칙

- **Qwik 정체성**: Qwik의 resumability를 훼손하는 패턴 금지 (무분별한 `useVisibleTask$`, eager loading 등)
- **Landing 경량성**: 이 앱은 랜딩 포탈이므로 불필요한 런타임 의존성 최소화
- 판단의 근거와 편차는 투명하게 기록

> **안 되는 것만 명시하고, 나머지는 다 된다.**

## 주의사항 (옛 허브 미러 «프로젝트 지식» 구간 원문)

- **Qwik Framework**: 다른 그룹 랜딩(Astro)과 빌드 출력/설정이 다름
- Qwik City auth route: `src/routes/auth/` (Astro의 `src/pages/auth/`와 다른 구조)
- CF Pages adapter: `@builder.io/qwik-city/adapters/cloudflare-pages`
- Entry file: `src/entry.cloudflare-pages.tsx`
- Resumability: 서버에서 렌더링된 HTML이 클라이언트에서 하이드레이션 없이 즉시 interactive

## 속도 · 캐시 (2026-09-30 fleet-4 에서 더함)

- 랜딩의 `/` · `/contact` · `/404` 는 **프리렌더**다(`export const prerender = true`). 로그인 상태를 그리지 않는다 —
  미들웨어가 `locals.user` 를 늘 `null` 로 둔다. 로그인 상태를 다시 그리려면 SSR 로 돌리지 말고 작은 클라이언트 섬으로 한다.
  프리렌더 HTML 은 워커를 거치지 않으므로 보안 헤더는 미들웨어가 아니라 `apps/landing/public/_headers` 가 싣는다 —
  둘을 함께 고친다.
- 해시된 정적 파일(`/_astro/*` · Qwik `/build/*` · `/assets/*` · `/fonts/*`)은 `_headers` 에서 `immutable` 이다.
- 폰트는 `bun run fonts`(각 앱)로 생성하고 결과를 커밋한다. 생성은 소스 폰트가 있는 오너 기계에서만 돈다.
