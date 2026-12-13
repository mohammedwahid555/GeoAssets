# Design System

Source language: English. Implemented in `prototype/styles.css` (CSS variables) and `prototype/app.js`. No framework or library is implied (technology is chosen in Engineering Planning).

## Principles
Clear before clever · works on a phone in the field · status never by colour alone · RTL-first, mirrored for LTR via logical CSS properties.

## Colour tokens and contrast (WCAG 2.1, computed)
| Token | Hex | Use | Contrast on white |
|---|---|---|---|
| text | #1B2430 | body | 15.65 |
| muted | #4F5B6B | secondary text | 6.91 |
| primary | #0B5FAE | actions, links, focus | 6.44 |
| good | #1A7F37 | status Good | 5.08 |
| maintenance | #8A5A00 | status Needs maintenance | 5.93 |
| out | #C62828 | status Out of service | 5.62 |
| error | #B42318 | validation | 6.57 |
| border | #8793A3 | inputs (non-text, needs 3:1) | 3.12 |

All text pairs ≥ 4.5:1. Good vs maintenance fills differ by only 1.17:1, therefore the second cue is mandatory (D-03).

## Status marker
Good = circle ✓ · Needs maintenance = triangle ! · Out of service = square ✕. Same glyphs in lists (badge), legend and map markers.

## Typography and spacing
System sans stack (Arabic and Latin), 16 px base, headings 24/20 px, line height 1.5. Spacing scale 4/8/12/16/24. Radius 8 px.

## Components
App bar · tab bar (mobile) · buttons (primary, default, danger, small; ≥44 px) · text/select/date/textarea/file fields with label, hint, counter, error · table that becomes cards on phones · status badge · pager · dialog (modal, Esc closes) · toast · empty state · map (pan, zoom, clusters, marker, 10 m ring, scale bar, legend) · KPI tiles and bars.

## Form pattern
Label above field; required marked `*`; counter for limited text; error text under the field plus a summary line; focus ring 3 px primary.

## Responsive
Breakpoint 720 px: tab bar replaces top links, tables become labelled cards, form columns stack.

## Accessibility
Labels bound to inputs, `role=alert` on errors, `aria-current` on navigation, keyboard-operable rows and dialogs, `lang`/`dir` set on the document. Formal audit is a QA activity.
