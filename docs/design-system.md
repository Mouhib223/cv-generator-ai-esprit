# SmartCV AI Design System

## Direction

The interface uses a restrained green-and-neutral palette for a professional CV workflow. Manrope is the UI typeface and DM Serif Display is reserved for expressive page titles. Both font families are bundled locally through Fontsource; the application makes no third-party font requests.

## Tokens

Tokens are CSS custom properties in `apps/web/src/index.css` and are exposed as Tailwind v4 utilities through `@theme inline`.

| Purpose         | Light token              | Dark token               |
| --------------- | ------------------------ | ------------------------ |
| Canvas          | `--background: #f7faf8`  | `--background: #111a16`  |
| Text            | `--foreground: #17241f`  | `--foreground: #e6eee9`  |
| Primary         | `--primary: #176247`     | `--primary: #8bd1ad`     |
| Neutral surface | `--muted: #edf2ef`       | `--muted: #202c26`       |
| Success         | `--success: #176247`     | `--success: #8bd1ad`     |
| Warning         | `--warning: #8d5d12`     | `--warning: #e6bd72`     |
| Danger          | `--destructive: #b5333a` | `--destructive: #f17e83` |
| Border          | `--border: #d7e2dc`      | `--border: #34443b`      |

The spacing scale follows Tailwind's 4px base (`1` = 4px, `2` = 8px, `4` = 16px, `6` = 24px, `8` = 32px). The base radius is 10px; component radii stay at or below 10px. `--shadow-soft` is reserved for framed surfaces, not page sections.

## Themes

`ThemeProvider` stores `light` or `dark` in local storage and applies it with `data-theme` on the document root. Semantic tokens update automatically; controls must use token-based utilities such as `bg-background`, `text-foreground`, `border-border` and `text-muted-foreground`, not hard-coded theme colors. The theme toggle has an accessible name describing the next theme.

## Components

Radix-backed shadcn components live in `apps/web/src/components/ui`: Button, Input, Textarea, Select, Checkbox, Switch, Label, Form, Card, Badge, Tabs, Dialog, AlertDialog, DropdownMenu, Sheet, Tooltip, Skeleton, Separator, Avatar and Progress. Sonner provides transient toast notifications.

Application-level components live beside the primitives:

- `AppLayout` provides the responsive sidebar, mobile Sheet navigation, top bar, user menu and breadcrumbs.
- `PublicLayout` frames landing and authentication pages.
- `PageHeader` aligns page title, description and actions.
- `FormField` associates labels, hints and validation errors with controls.
- `EmptyState`, `LoadingState` and `ErrorState` provide consistent asynchronous and zero-data feedback.
- `ConfirmDialog` wraps the accessible alert-dialog primitive for destructive or consequential actions.

The `/design-system` route is included only by the Vite development build. It demonstrates tokens, themes, every shared primitive, form validation, toast feedback and component states.

## Usage Rules

- Prefer semantic variants (`default`, `secondary`, `outline`, `ghost`, `destructive`) over one-off button styles.
- Use icon-only buttons only for familiar commands; provide an `aria-label` and a tooltip when context is not obvious.
- Pair every field with a visible Label. Pass errors through `FormField` so invalid state, message and `aria-describedby` stay aligned.
- Use Dialog for focused tasks, AlertDialog for confirmation, and Sheet for mobile navigation or concise side tasks.
- Frame individual repeated items and tools; keep page sections unframed. Do not nest cards.
- Keep interactive targets keyboard reachable and preserve visible focus rings.

## Accessibility and Motion

Radix primitives supply keyboard behavior, focus management and ARIA semantics for menus, dialogs, tabs, select, tooltip and switch controls. Custom regions have accessible names, form errors use `role="alert"`, and asynchronous status uses live regions. Colors are defined as semantic foreground/background pairs and should be checked when tokens change. `prefers-reduced-motion: reduce` disables non-essential animation and smooth scrolling.

## Responsive Layout

The public and application shells are fluid from 320px upward. The authenticated sidebar appears at the `lg` breakpoint; below it, a Sheet provides the same navigation. Gallery and form grids use mobile-first columns and expand at tablet and desktop breakpoints. Verification targets are 360px, 768px and 1280px.
