# Dashboard for car-can-collector

A web dashboard that shows the vehicle data collected by [car-can-collector](https://github.com/SkyLightQP/car-can-collector).

## Structure

This repository is a pnpm monorepo managed with Turborepo. Run every command from the repository root.

| Path              | Package                      | Description                                                                                                         |
| ----------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `apps/web`        | `@car-can-collector/web`     | The dashboard app. Deployed to Cloudflare Workers.                                                                  |
| `apps/mobile`     | `@car-can-collector/mobile`  | The Android app, built with Expo. See [Android app](#android-app).                                                  |
| `apps/updates`    | `@car-can-collector/updates` | The Cloudflare Worker that serves app updates, and the script that publishes them. See [App updates](#app-updates). |
| `packages/domain` | `@car-can-collector/domain`  | Screen logic that the web and the Android app share. No build step.                                                 |
| `packages/trpc`   | `@car-can-collector/trpc`    | The collector tRPC types. Type-only, with no build.                                                                 |

## Environment variables

Copy `apps/web/.env.example` to `apps/web/.env`, then fill in the values.

| Variable             | Description                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `COLLECTOR_TRPC_URL` | The collector tRPC URL. Default: `http://localhost:3000/trpc`                                                                                                |
| `COLLECTOR_AUTH_URL` | The collector login API URL. Default: `http://localhost:3000/auth`                                                                                           |
| `DASHBOARD_ORIGIN`   | The URL you use to open this dashboard. Login works only when the collector `.env` has the same value in `TRUSTED_ORIGINS`. Default: `http://localhost:5173` |

`DASHBOARD_ORIGIN` must have the same origin as `DASHBOARD_URL` in the collector `.env`. It must also be in the collector `TRUSTED_ORIGINS`. Otherwise the MCP OAuth login and consent pages do not work.

The vehicle model name, license plate number, and recommended tire pressure are not environment variables. Set them in **차량 정보** on the settings page of the web or the Android app. The collector stores them, and the recommended tire pressure defaults to 35 psi until you change it.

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

### Collector server address

The app has no environment variables. It asks for the collector server address the first time you open it, for example `https://collector.example.com`. The app adds `/auth` and `/trpc` to this address, so enter it without them. If the collector runs under a path, include the path.

The app saves the address on the device only after the collector answers. To change it later, use **서버 주소** on the settings tab or **서버 주소 변경** on the login screen. Changing the address logs you out.

The release app accepts only `https://` addresses. The debug app also accepts `http://`.

To log in from the app, add `car-can-dashboard://` to `TRUSTED_ORIGINS` in the collector `.env`.

### Build and run

```bash
pnpm run android         # build the debug app, install it on the connected device, and start Metro
pnpm run dev:mobile      # start Metro only, when the app is already installed
```

`pnpm run android` creates `apps/mobile/android` on the first run. The folder is generated and is not committed. It is not created again while it exists, so delete it and run `pnpm run android` again after you add a native package or change `apps/mobile/app.json`.

### App updates

The release app downloads new JavaScript from the `apps/updates` Worker, so most changes reach the phone without a reinstall. Check out the commit that you want to publish, then run the command below.

```bash
pnpm run update:mobile   # bundle the app, sign the update, and upload it
```

The app checks for an update when you open it after a full close. It downloads the update in the background and applies it on the next launch, so a published change appears on the second launch. If the update server does not respond, the app opens with the code it already has. The debug app does not use updates. It loads its code from Metro.

| Change                                                                                                     | How it reaches the phone                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screens, styles, logic, JavaScript-only packages, and images that the code imports                         | `pnpm run update:mobile`                                                                                                                                          |
| Native packages, the Expo SDK, the app icon, fonts, permissions, and other `apps/mobile/app.json` settings | Raise `version` in `apps/mobile/app.json`, delete `apps/mobile/android`, then run `pnpm --filter @car-can-collector/mobile run android:prod` to reinstall the app |

Raise `version` every time you make a change from the second row. An update reaches only the apps that have the same `version`. If you keep the old `version`, the installed app can receive JavaScript that calls native code it does not have.

To roll back, check out the earlier commit, run `pnpm install`, and run `pnpm run update:mobile` again. Do not restore an old manifest in the bucket. The app ignores an update that is older than the one it has.

#### Signing key

The app accepts an update only if its signature matches `apps/mobile/certs/certificate.pem`. The private key is `~/.car-can-dashboard/update-signing/private-key.pem`, outside this repository. Git ignores the certificate too, so keep a copy of it next to the private key. Back up both files, and never commit them.

On a new clone, copy the certificate to `apps/mobile/certs/certificate.pem` before you build the release app or publish an update. If you lose the private key, you must create a new key and certificate and reinstall the app.

#### Update server

Set up the Worker and its R2 bucket once.

```bash
pnpm --filter @car-can-collector/updates exec wrangler login
pnpm --filter @car-can-collector/updates exec wrangler r2 bucket create car-can-dashboard-updates
pnpm --filter @car-can-collector/updates run deploy:worker
```

Then set `updates.url` in `apps/mobile/app.json` to the Worker address followed by `/manifest`. The address is built into the app, so a new address needs a reinstall.

`pnpm run deploy` deploys only the web dashboard. After you change `apps/updates/src`, run `deploy:worker` again.
