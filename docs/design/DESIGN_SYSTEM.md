# ChinaGo Design System

## Brand feeling

ChinaGo should feel:

- trustworthy;
- calm;
- modern;
- local but not stereotypically “Chinese-themed”;
- practical rather than luxurious;
- friendly without looking childish.

Avoid red/gold clichés, tourism clip-art, flags everywhere, neon gradients and “AI sparkle” overload.

## Visual concept

A quiet travel utility with warm paper-like neutral surfaces, near-black text and one confident green/teal accent. Chinese characters should be treated as useful travel information, not decoration.

## Layout

- 8pt base spacing grid.
- mobile horizontal padding: 20px/pt typical.
- max card corner radius: 20.
- screen top spacing respects safe area.
- card gaps: 12–16.
- use whitespace instead of divider-heavy layouts.

## Typography

Use system fonts for reliability and multilingual coverage.

Recommended semantic scale:

- Display: 34/40, semibold.
- H1: 28/34, semibold.
- H2: 22/28, semibold.
- Body: 16/24, regular.
- Body strong: 16/24, semibold.
- Caption: 13/18.
- Chinese POI name: 24/32, semibold when primary.
- Full-screen taxi card Chinese: 30–38 depending length.

Never use tiny text for addresses or verification details.

## Color semantics

Actual values are defined in `tokens.json` and can be tuned after screenshots are reviewed.

Use semantic tokens:

- `background`
- `surface`
- `surfaceElevated`
- `textPrimary`
- `textSecondary`
- `border`
- `accent`
- `accentPressed`
- `success`
- `warning`
- `danger`
- `info`

Verification status must combine icon + label + color.

## Core components

### PrimaryButton

- height 54–56;
- rounded 16;
- strong accent fill;
- optional leading icon;
- loading state keeps width stable.

### SecondaryButton

- surface/outline;
- same height/touch target as primary where paired.

### InputCard

- large multiline text input;
- explicit clear button;
- optional pasted URL detection;
- no heavy border until focused.

### ConfidenceBadge

Labels:

- `Verified`
- `Likely match`
- `Needs confirmation`
- `Unverified`

Never show a percentage alone as the primary trust message. Percentage can be secondary/debug/detail.

### PlaceActionRow

For Copy/Open/Save actions:

- icon;
- short action label;
- optional supporting text;
- immediate haptic/toast feedback.

### SourceEvidence

Collapsed by default:

> Why this match

Expanded shows signals, not model chain-of-thought:

- city matched;
- branch keyword matched;
- structured POI provider confirmed;
- Chinese sign text matched;
- last verified date.

## Motion

- subtle native transitions;
- 150–250ms typical;
- no long onboarding animation;
- resolve screen can use a looping indicator but not fake progress;
- respect reduce-motion settings.

## Haptics

Optional lightweight haptics for:

- save;
- copy success;
- candidate selection;
- error only when useful.

## Icons

Use one coherent icon family compatible with Expo. Avoid custom illustration work for P0 unless it improves empty states.

## Dark mode

P0 may ship light-first if schedule is tight, but all colors must be semantic so dark mode can be added without rewriting components.

