# Layout grid

What the Create / Edit broadcast page is laid out on, at each screen width, and where each number comes from. For the dev team picking up this codebase.

## Page grid

| Width | Columns | Gutter | Margin | Form and footer span | Source |
|---|---|---|---|---|---|
| Over 1440 (drawn at 1920) | 8 | 24 | 32 | 6 of 8 (1386 at 1920) | DS team's frame, [Figma 1693:350940](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/-CNH-Phase-2--Broadcast-Message?node-id=1693-350940). Confirmed with the DS team 3 Dec 2026. |
| Device L, 1024–1440 | 12 | 24 | 80 | 10 of 12 | webds Responsive collection |
| Device M, 768–1023 | 6 | 24 | 48 | all 6 | webds Responsive collection |
| Device S, 375–767 | 4 | 16 | 16 | all 4 | webds Responsive collection |

The Responsive collection's tokens are `--grid-columns`, `--grid-gutter`, `--grid-margin`, `--grid-min-width`, `--grid-max-width` and `--layout-grid-size`. `src/styles/tokens.css` (installed from webds) sets them for Device L and redefines them for M and S in two media queries.

The rules live in `src/index.css` under `.broadcast-page-grid`. The page sets that class through `PAGE_COLUMN` (`src/pages/broadcast/create/fields.tsx`). One formula gives the column for every width:

```
span columns + (span − 1) gutters, where a column is (100% − (columns − 1) × gutter) / columns
```

`100%` is the frame less its margin on both sides. For the body this is the scroll area, so the scroll bar's width comes off the column; on a Mac with overlay scroll bars it does not.

## Card grid

Inside a card: 6 columns, gutter 24. The DS frame draws a gutter of 20; it was snapped to 24 so a column is a whole number (25 Nov 2026).

- **Half card** (`HALF`): Broadcast name, Description, Service code, Recipient type, Upload File, ID column, When to send, Outlook alert, the Quiet period time row. Width is (card − 1 gutter) / 2.
- **Two columns**: a channel card's fields and preview, Start date and time.

On Device S:
- every half-card part takes the whole card;
- a channel card's preview goes under its fields;
- the Quiet period time boxes stack, with *to* between them;
- Save draft and Submit share the footer's width (177 each elsewhere).

## Not responsive

Only Create / Edit broadcast follows the grid. The list pages (Notification management, Broadcast message, Import Template), the side menu (320 wide), the detail drawers and Import are laid out for 1920 and do not adapt (requester, 3 Dec 2026).

Figma draws 1920 only. L, M and S exist in code only.

## Gaps

For the DS team:
1. The Responsive collection has no tier above 1440. The 1920 grid (8 columns, margin 32, span 6) is written as numbers in `src/index.css`.
2. No token for a card's inner grid (6 columns, gutter 24).
3. Media queries cannot read a CSS variable, so the breakpoints (768, 1024, 1441) are written as numbers, as `tokens.css` does.

For TE, in `@bbl-web/ui-components` (`tokens.css` as served by webds `/r/dev-target/`):
1. `--floatResponsiveGridColumn` and `--floatGridColumn` read `12px`. A column count carries a unit, so it cannot go into `repeat()`.
2. Only Device L is there. Device M and S (6 / 24 / 48 and 4 / 16 / 16) are missing.
