# Car Can Dashboard

[car-can-collector](https://github.com/SkyLightQP/car-can-collector)가 수집한 차량 데이터를 보여주는 웹 대시보드

## 구조

Turborepo로 관리하는 pnpm 모노레포입니다. 모든 명령은 저장소 루트에서 실행합니다.

| 경로            | 패키지                    | 설명                                     |
| --------------- | ------------------------- | ---------------------------------------- |
| `apps/web`      | `@car-can-collector/web`  | 대시보드 앱. Cloudflare Workers로 배포   |
| `packages/trpc` | `@car-can-collector/trpc` | collector tRPC 타입. 빌드 없는 타입 전용 |

## 요구 사항

- Node.js 24
- pnpm
- 실행 중인 car-can-collector 서버와 로그인 계정. 계정 만드는 방법은 collector README의 "로그인 계정 만들기"를 참고하세요.

## 환경 변수

`apps/web/.env.example`을 `apps/web/.env`로 복사한 뒤 값을 채웁니다.

| 변수                           | 설명                                                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `COLLECTOR_TRPC_URL`           | collector tRPC 주소. 기본값: `http://localhost:3000/trpc`                                                                          |
| `COLLECTOR_AUTH_URL`           | collector 로그인 API 주소. 기본값: `http://localhost:3000/auth`                                                                    |
| `DASHBOARD_ORIGIN`             | 이 대시보드에 접속하는 주소. collector `.env`의 `TRUSTED_ORIGINS`에 같은 값이 있어야 로그인됩니다. 기본값: `http://localhost:5173` |
| `VEHICLE_MODEL`                | 화면에 표시할 차량 모델명                                                                                                          |
| `VEHICLE_PLATE_NUMBER`         | 화면에 표시할 번호판                                                                                                               |
| `VEHICLE_RECOMMENDED_TIRE_PSI` | 타이어 권장 공기압(psi). 기본값: 35                                                                                                |
| `PORT`                         | 선택                                                                                                                               |

`DASHBOARD_ORIGIN`은 collector `.env`의 `DASHBOARD_URL`과 같은 origin이어야 하고, collector `TRUSTED_ORIGINS`에도 들어 있어야 MCP OAuth 로그인/동의 페이지가 동작합니다.

## 시작하기

```bash
pnpm install
pnpm run dev             # 개발 모드, http://localhost:5173
```

```bash
pnpm run build
pnpm run start           # apps/web/build/ 결과물 실행
```

- `pnpm run dev`는 `apps/web/.env`를 자동으로 읽지만 `pnpm run start`는 읽지 않습니다. 운영 환경에서는 환경 변수를 셸이나 실행 환경에서 직접 지정하세요.
- collector도 기본 포트가 3000이므로, 같은 서버에서 띄울 때는 `PORT`를 다른 값으로 지정하세요.
- `NODE_ENV=production`이면 로그인 쿠키에 `Secure`가 붙어 HTTPS에서만 로그인이 유지됩니다.

## collector 타입 동기화

tRPC 타입은 collector에서 만들어 `packages/trpc/src/`에 복사해 둔 파일을 씁니다. 앱은 `@car-can-collector/trpc`에서 `import type`으로만 가져옵니다. 이 패키지에는 런타임 코드가 없어서 `import type`이 아닌 import는 빌드에 실패합니다.

collector의 라우터나 스키마가 바뀌면 collector 폴더에서 아래 명령을 실행한 뒤, 바뀐 `packages/trpc/src/`를 이 저장소에 커밋하세요.

```bash
pnpm run sync:types
```

collector의 `sync:types`가 아직 예전 경로인 `app/types/collector/`로 복사한다면, collector 저장소에서 복사 대상을 `packages/trpc/src/`로 바꾸세요.

## 배포

```bash
pnpm run deploy          # build 후 wrangler deploy
```

`pnpm deploy`는 pnpm 내장 명령이라 이 스크립트를 실행하지 않습니다. 반드시 `pnpm run deploy`를 쓰세요. CI에서는 `CLOUDFLARE_API_TOKEN`과 `CLOUDFLARE_ACCOUNT_ID`를 환경 변수로 지정합니다. Turborepo는 등록하지 않은 환경 변수를 태스크에 넘기지 않습니다. 지금은 `CLOUDFLARE_*`, `WRANGLER_*`, `WORKERS_CI*`만 넘깁니다. 배포에 다른 변수가 필요하면 `turbo.json`의 `deploy.passThroughEnv`에 추가하세요.

Cloudflare Workers Builds(Git 연동 배포)를 쓴다면 대시보드에서 Root directory를 `apps/web`으로 지정하세요. Build command는 `pnpm run build`, Deploy command는 기본값 `npx wrangler deploy`를 그대로 씁니다.

## 개발

```bash
pnpm run typecheck       # 라우트 타입 생성 + tsc
pnpm run lint            # eslint
pnpm run format          # prettier
```
