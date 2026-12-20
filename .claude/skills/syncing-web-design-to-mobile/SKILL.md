---
name: syncing-web-design-to-mobile
description: Use when changing anything visual in apps/web of car-can-dashboard - Tailwind classes, layout, spacing, colors, fonts, copy, icons, components, or theme tokens in apps/web/app/app.css - including requests that mention only the web (웹 디자인 변경, 웹 화면 수정, 스타일 바꿔줘, 색/크기/여백 변경).
---

# Syncing Web Design Changes to the Mobile App

## Core Principle

A web design change ships to the mobile app (apps/mobile) **in the same task**, even when the user mentions only the web. The reference is **the web at phone width** (under 640px). The app must look the same as that view.

## Report Format (Required)

The report for any task that changed the web design includes this table. Every web change gets a row, and every row fills the app column.

| Web change | App change | Note |
|---|---|---|
| `DailyTripRecords` heading 16px, accent color | Same values in `screens/trips/daily-trip-records-heading.ts` | |
| `SidebarNav` icon spacing | None | Element only renders at `lg:` and up |

An app cell of "None" needs a reason in the note. Exactly one reason qualifies: **the change is invisible on the web at phone width** (only `sm:`/`md:`/`lg:`/`xl:` prefixed classes changed, an `lg:`-only element, or a `hover:`/`focus-visible:` state).

## Reading the Web at Phone Width

| Web class | App |
|---|---|
| Unprefixed class | Apply as is |
| `max-lg:` class | Apply, and it wins over the unprefixed value of the same property (`text-[24px] max-lg:text-[20px]` → `text-[20px]`) |
| `sm:` `md:` `lg:` `xl:` class | Ignore |
| `max-lg:hidden` | Do not render in the app |

## Conversion Rules

| Web | App |
|---|---|
| `div` + `flex` (row) | `View` + `flex-row` (React Native defaults to column) |
| `div` + `flex flex-col` | `View` + `flex-col` |
| `grid grid-cols-2` | `View flex-row flex-wrap` + `grow basis-[40%]` on each cell |
| `grid grid-cols-1` | `View flex-col` |
| `span` `p` `h1~h3` | `Text`. A weight class is required (`font-normal`/`font-medium`/`font-semibold`), text that inherited its color gets `text-foreground`, text with an explicit size gets `leading-normal`, headings get `accessibilityRole="header"` |
| `tracking-[Nem]` | `tracking-[Mpx]`, M = N × font size in px (`0.08em` @12px → `0.96px`) |
| `@heroui/react` `Card` | `heroui-native` `Card` + `rounded-2xl` |
| `<Icon className="text-[var(--x)]">` | `<Icon className="size-…" colorClassName="accent-[var(--x)]">` |
| `whitespace-nowrap` | Drop |

## What Changes Together

- **Theme tokens:** a CSS variable added or changed in `apps/web/app/app.css` goes into both the light and dark blocks of `apps/mobile/src/global.css` with the same name and value.
- **Values both apps share:** screen copy and constants live in `packages/domain`, icon shapes in `packages/icons`. Editing them there updates both apps.
- **Finding the matching file:** search by component name. Web `app/components/X.tsx` ↔ app `src/components/X.tsx` or `src/screens/<area>/X.tsx`. Web route `routes/dashboard.tsx` ↔ app `screens/overview/`; the other routes (trips, vehicle, maintenance, settings) map to the `screens/` folder of the same name.
- **When structure or names differ between the apps,** follow the web.

## Verification

1. `pnpm typecheck`, `pnpm lint`
2. Open the web at 390px width and the app in the emulator, and compare the changed screen side by side in both light and dark themes.

## Stop If You Think This

| Thought | Reality |
|---|---|
| "The user only said web" | A web design change includes the app update. It is one task |
| "The app can be done separately later" | Later never comes. Do it in the same task |
| "The app screen is a bit different anyway" | The reference is the web at phone width. If it differs, match it |
| "It's a tiny color/spacing change, the app doesn't matter" | Tiny changes add up until the two apps drift apart |
