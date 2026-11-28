# UI Component Standards

This is the implementation contract for the UI revamp. Components should be
consistent before they are visually ambitious.

## Core principles

1. Reuse before replacing. Existing components should be kept when their
   behavior, accessibility, and API are sound.
2. Separate behavior from appearance. Preserve working API, validation, and
   interaction behavior while normalizing visual variants.
3. Use semantic tokens. Do not add page-specific colors or arbitrary values
   when a theme token can express the intent.
4. Prefer composition over large configuration objects.
5. Every interactive component must have keyboard, focus, disabled, and error
   behavior.
6. Components must support real API states, not only the successful fixture.
7. Shared components must be dark-mode-ready even while light mode remains the
   primary implementation milestone.

## Existing components versus modules

The project already has useful components under `components/Ui/` and form,
navigation, cart, and product components elsewhere. Do not replace them just
because a module exists.

Use an external module when it provides behavior that would be expensive or
error-prone to maintain, such as a date picker, accessible headless menu, or
complex data table. Keep a local wrapper around that module so the application
controls:

- colors and semantic states
- spacing and sizing
- typography
- focus and disabled styling
- application-specific events and data

If a module makes visual customization harder than the local component, keep
the local component. A dependency is not automatically more optimal than a
small, well-tested component.

## Design tokens

Use these semantic roles instead of raw values:

### Color roles

- `brand`: primary Kafinta action and emphasis color
- `brand-foreground`: content placed on the brand color
- `surface`: default component and page surface
- `surface-muted`: subdued section or control background
- `text`: primary content
- `text-muted`: secondary content and metadata
- `text-inverted`: content on dark surfaces
- `border`: default borders and dividers
- `border-strong`: emphasized borders and focus-adjacent boundaries
- `success`, `warning`, `danger`, `info`: status semantics

Components may use a role only for its intended meaning. For example, do not
use `danger` as a decorative accent.

Every surface, text, border, status, and control token must have an intentional
light and dark value. Prefer semantic theme classes or CSS variables over
hardcoded values such as `bg-white`, `text-black`, or `border-gray-200` in
shared components. The existing brand gold may need a different shade or
foreground color in dark mode to maintain contrast.

### Typography roles

- `display`: page hero or marketing title
- `heading-1`: primary page heading
- `heading-2`: major section heading
- `heading-3`: card or subsection heading
- `body-lg`: emphasized introductory content
- `body`: default content
- `body-sm`: supporting content and form help
- `caption`: metadata and compact labels

Use a small, consistent set of font weights. Do not introduce a new font size
for one page without documenting why.

### Spacing roles

Use the Tailwind spacing scale. Preferred application-level groupings are:

- `xs`: tight icon and text relationships
- `sm`: control internals and compact lists
- `md`: standard control gaps and field spacing
- `lg`: card padding and related content groups
- `xl`: component groups
- `2xl`: page sections
- `3xl`: major page regions

Default decisions:

- icon-to-label gap: `gap-2`
- form fields: `space-y-4`
- compact card padding: `p-4`
- standard card padding: `p-6`
- mobile page gutter: `px-4`
- tablet page gutter: `px-6`
- desktop page gutter: `px-8`

Avoid arbitrary values such as `gap-[13px]` unless the exception is recorded.

### Shape, elevation, and motion

- Use a small radius scale: `sm`, `md`, `lg`, and `full`.
- Use `full` only for pills, avatars, and circular controls.
- Use three elevation levels: none, subtle, and elevated.
- Keep the default visual language flat: buttons, controls, and cards should
  not use shadows unless a component explicitly needs elevation to communicate
  layering. Use borders, surface tokens, and spacing for hierarchy instead.
- Use motion durations of approximately 150ms, 200ms, and 300ms.
- Prefer opacity and transform transitions.
- Respect `prefers-reduced-motion`.
- Do not add decorative animation to every component.

## Theme strategy

The UI system should support light and dark themes without requiring a second
set of page components. Build the token layer for both themes now, then expose
the user-facing theme switch after the shared primitives and light theme are
stable.

Theme rules:

- Default to the user's system preference until they choose light or dark.
- Expose only light and dark in the theme toggle; system preference is the
  initial default, not a selectable toggle state.
- Keep the public theme toggle in the public navigation bar on desktop and
  mobile. Dashboard users can also access the same toggle from Account Settings.
- Keep theme state separate from component appearance.
- Prevent a flash of the wrong theme during Nuxt SSR and hydration.
- Persist a manual light or dark choice in local storage. With no saved choice,
  continue following the system preference.
- Verify cards, forms, navigation, drawers, modals, dropdowns, alerts, toasts,
  skeletons, and overlays in both themes.
- Do not use shadows as the only way to distinguish surfaces in dark mode.
- Do not solve dark mode by adding `dark:` classes independently on every page
  when a semantic token can express the role.

Dark mode is a readiness requirement during component work, not a reason to
delay API integration. The first implementation may prioritize light mode, but
new shared components must not make dark mode structurally difficult.

## Component API rules

Every shared component should document:

- supported variants
- supported sizes
- required and optional props
- emitted events
- slot expectations
- loading behavior
- disabled behavior
- error and validation behavior
- accessibility requirements

Prefer predictable APIs such as:

```vue
<UiButton variant="primary" size="md" :loading="isSaving">
  Save changes
</UiButton>
```

Avoid one-off boolean props that encode visual decisions, such as
`isGoldWithLargePadding`. Use named variants or sizes instead.

## Icon rules

Use Lucide for interface icons through a local `UiIcon` wrapper once the
dependency is adopted. Do not import icon components directly in feature pages.

The wrapper should control:

- approved icon names
- standard sizes
- default stroke width
- decorative versus labelled behavior
- class merging

Use icon-only buttons only when the action is familiar and the button has an
accessible label. Use text plus an icon for unfamiliar or high-risk actions.
Brand logos remain separate from Lucide.

## State rules

Shared and feature components must account for:

- default
- hover
- active
- focus-visible
- disabled
- loading
- success
- warning
- error
- empty

Loading states must not cause large layout shifts. Error messages should be
specific and placed next to the affected action or field. Never hide a failed
request behind an empty success-shaped state.

Authentication pages should use the shared `AuthFrame` for page width,
surface, logo, and theme controls. Use `UiResponse` for full-page terminal
success, error, and loading states; keep validation errors next to their
fields.

Use `UiResponse` for shared full-card success, error, warning, and loading
states. Loading responses announce progress and must not expose an action
button. The component requires `status` and `title`, accepts optional
`description` and `actionLabel`, and emits `action` when its button is used.
Destructive confirmations are a separate interaction with explicit confirm
and cancel actions, not a response status.

## Responsive rules

Build mobile-first. Components must remain usable with:

- long labels
- translated or expanded text
- narrow screens
- touch targets of at least approximately 44px for primary interactions
- keyboard navigation on desktop

Pages should use the shared container rather than independently choosing
different maximum widths.

## Shared component API quick reference

Keep this list current when a primitive's API changes. It records the contract the
seller product pages rely on.

### `UiButton`

- variants: `primary`, `secondary`, `outline`, `ghost`, `plain`, `tertiary`, `danger`, `solid-dark`, `hero`
- sizes: `sm`, `md`, `lg`
- `align`: `center` (default), `start`, `between` — use `start` for full-width menu items
- `to` renders a `NuxtLink`, otherwise a native button with `type`
- `loading` disables the control, shows the loader icon, and renders `loading-text`
- The `Ui/Buttons/{Primary,Secondary,Tertiary}` wrappers are retired. They emitted
  `click`, so the `@clicked` handlers used at their call sites never fired. Use
  `UiButton` with `@click`.

### `UiBadge`

- `severity`: `primary`, `secondary`, `success`, `info`, `warning`, `danger`, `contrast`
- `size`: `small`, `normal`, `large`; content comes from `value` or the default slot
- there is no `variant` prop; product status chips map through `utils/productStatus.ts`

### `UiSkeleton`

- `width` and `height` accept CSS lengths; `shape="circle"` is used for avatars
- the component already applies `bg-surface-muted` and `rounded-ui`; do not add radius
  or colour classes on top of it

### `Form/Input` and `Form/Select`

- optional `icon` renders a leading `UiIcon` and keeps the floating label aligned
- `error` accepts `boolean | string`; pass a string to show the message inline

### `Form/MultiSelect`

- `v-model` is an array of option values; `options` are `{ label, value }`
- keyboard: Enter/Space toggles, arrows move, Escape closes, Backspace removes the last chip
- exposes `focus()` and emits only `update:modelValue`

### `UiDropdownMenu`

- `items`: `{ label, icon, action, disabled, danger, separator }[]`
- `icon` accepts a `UiIcon` registry name (preferred) or a component

## Model handoff checklist

Before a model edits a feature page:

- [ ] Read this document and `docs/UI-SYSTEM-CHECKLIST.md`.
- [ ] Identify the assigned page area.
- [ ] Reuse existing primitives before creating a new one.
- [ ] Avoid changing shared tokens unless explicitly assigned.
- [ ] Avoid direct imports from the legacy icon directory.
- [ ] Cover loading, empty, error, disabled, and success states.
- [ ] Use theme tokens and verify the component does not assume a light-only
  background, border, shadow, or text color.
- [ ] Run the relevant verification command.
- [ ] Update the UI checklist with completed work.

Before merging shared-component work:

- [ ] Verify all known consumers.
- [ ] Check responsive behavior.
- [ ] Check light and dark theme behavior or document the remaining theme gap.
- [ ] Check keyboard and screen-reader behavior.
- [ ] Check for console warnings.
- [ ] Run the application build.
- [ ] Document any intentional exception.
