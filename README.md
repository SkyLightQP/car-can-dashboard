# Dashboard for car-can-collector

A web dashboard that shows the vehicle data collected by [car-can-collector](https://github.com/SkyLightQP/car-can-collector).

## Structure

This repository is a pnpm monorepo managed with Turborepo. Run every command from the repository root.

| Path              | Package                     | Description                                                         |
| ----------------- | --------------------------- | ------------------------------------------------------------------- |
| `apps/web`        | `@car-can-collector/web`    | The dashboard app. Deployed to Cloudflare Workers.                  |
| `apps/mobile`     | `@car-can-collector/mobile` | The Android app, built with Expo. See [Android app](#android-app).  |
| `packages/domain` | `@car-can-collector/domain` | Screen logic that the web and the Android app share. No build step. |
| `packages/trpc`   | `@car-can-collector/trpc`   | The collector tRPC types. Type-only, with no build.                 |

## Environment variables

Copy `apps/web/.env.example` to `apps/web/.env`, then fill in the values.

| Variable                       | Description                                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `COLLECTOR_TRPC_URL`           | The collector tRPC URL. Default: `http://localhost:3000/trpc`                                                                                                |
| `COLLECTOR_AUTH_URL`           | The collector login API URL. Default: `http://localhost:3000/auth`                                                                                           |
| `DASHBOARD_ORIGIN`             | The URL you use to open this dashboard. Login works only when the collector `.env` has the same value in `TRUSTED_ORIGINS`. Default: `http://localhost:5173` |
| `VEHICLE_MODEL`                | The vehicle model name to show on screen                                                                                                                     |
| `VEHICLE_PLATE_NUMBER`         | The license plate number to show on screen                                                                                                                   |
| `VEHICLE_RECOMMENDED_TIRE_PSI` | The recommended tire pressure in psi. Default: 35                                                                                                            |

`DASHBOARD_ORIGIN` must have the same origin as `DASHBOARD_URL` in the collector `.env`. It must also be in the collector `TRUSTED_ORIGINS`. Otherwise the MCP OAuth login and consent pages do not work.

## Getting started

```bash
pnpm install
pnpm run dev             # development mode
```

```bash
pnpm run start           # run the build output
```

- `pnpm run start` builds first, then runs the build output in the Cloudflare Workers runtime.
- `pnpm run dev` and `pnpm run start` both use `apps/web/.env`. `start` reads the copy that the build writes to `apps/web/build/server/.dev.vars`. Environment variables that you set in the shell do not reach the app.
- A deployed Worker does not read `.env`. Set the values as variables and secrets in the Cloudflare dashboard.
- The build output (`start` and deployments) always adds `Secure` to the login cookie. In a deployed environment, open the dashboard over HTTPS, or the login does not persist. `dev` does not add `Secure`.

## Collector type sync

The app uses tRPC types that the collector generates and copies into `packages/trpc/src/`. The app imports them from `@car-can-collector/trpc` with `import type` only. The package has no runtime code, so any import that is not `import type` fails the build.

When the collector routers or schemas change, run the command below in the collector folder. Then commit the changed `packages/trpc/src/` to this repository.

```bash
pnpm run sync:types
```

If the collector `sync:types` script still copies to the old path `app/types/collector/`, change its target to `packages/trpc/src/` in the collector repository.

## Android app

### Environment variables

Copy `apps/mobile/.env.example` to `apps/mobile/.env`, then fill in the values. The values are built into the JavaScript bundle, so restart Metro after you change them.

| Variable                                   | Description                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_COLLECTOR_TRPC_URL`           | The collector tRPC URL. Required                                                                        |
| `EXPO_PUBLIC_COLLECTOR_AUTH_URL`           | The collector login API URL. Required                                                                   |
| `EXPO_PUBLIC_APP_ORIGIN`                   | The origin the app sends with login requests. The collector `TRUSTED_ORIGINS` must include it. Required |
| `EXPO_PUBLIC_VEHICLE_MODEL`                | The vehicle model name to show on screen                                                                |
| `EXPO_PUBLIC_VEHICLE_PLATE_NUMBER`         | The license plate number to show on screen                                                              |
| `EXPO_PUBLIC_VEHICLE_RECOMMENDED_TIRE_PSI` | The recommended tire pressure in psi. Default: 35. The app stops at startup if the value is not above 0 |

To log in from the app, add `car-can-dashboard://` (the `EXPO_PUBLIC_APP_ORIGIN` value in `.env.example`) to `TRUSTED_ORIGINS` in the collector `.env`.

### Build and run

```bash
pnpm run android         # build the debug app, install it on the connected device, and start Metro
pnpm run dev:mobile      # start Metro only, when the app is already installed
```

`pnpm run android` creates `apps/mobile/android` on the first run. The folder is generated and is not committed. It is not created again while it exists, so delete it and run `pnpm run android` again after you add a native package or change `apps/mobile/app.json`.
