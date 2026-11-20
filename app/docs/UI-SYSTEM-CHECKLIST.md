# UI System Revamp Checklist

This checklist tracks the UI revamp on the `ui-system-revamp` branch.

The goal is to improve consistency without rewriting components that already
work. Keep existing components when they provide useful behavior, and
standardize their visual API before replacing them.

## How to use this checklist

- Check an item only after it has been implemented and verified.
- Record important decisions in the relevant documentation.
- Do not redesign every page before the shared primitives are stable.
- Keep API integration work moving in parallel with this branch.
- A model working on a feature page must not change shared tokens or primitives
  without updating the component standards and checking for regressions.

## 0. Branch and baseline

- [x] Create the `ui-system-revamp` branch.
- [x] Confirm the current application builds before UI changes.
- [ ] Record the baseline routes and key user flows.
- [ ] Confirm current uncommitted changes are understood before editing shared files.
- [ ] Create a screenshot or manual reference for the current UI.

## 1. Design decisions

- [x] Choose the initial brand palette and semantic color names.
- [ ] Define the typography family, weights, sizes, and line heights.
- [ ] Define the spacing scale and page gutter rules.
- [ ] Define container widths and responsive breakpoints.
- [ ] Define border radii and border colors.
- [x] Define the shadow/elevation scale.
- [x] Define motion durations and reduced-motion behavior.
- [ ] Define the z-index layers for navigation, overlays, drawers, and modals.
- [x] Decide the light, dark, and system theme behavior.
- [ ] Record all decisions in `docs/UI-COMPONENT-STANDARDS.md`.

## 2. Theme and tokens

- [ ] Replace page-specific color values with semantic theme tokens.
- [ ] Remove new arbitrary color values from feature pages.
- [x] Add semantic Tailwind theme tokens and dark-mode class support.
- [x] Add light and dark CSS variable values in `assets/css/main.css`.
- [ ] Remove or migrate remaining one-off global CSS values from `assets/css/main.css`.
- [ ] Verify light, hover, focus, active, disabled, success, warning, and error states.
- [ ] Define dark-theme values for all semantic surface, text, border, control,
  and status tokens.
- [ ] Ensure shared components do not depend on light-only hardcoded colors.
- [ ] Verify brand color contrast in both themes.
- [ ] Verify sufficient color contrast for text and controls.
- [ ] Decide how system preference and manual theme overrides will be persisted.
- [x] Add a theme preference control to Account Settings.
- [x] Remove theme controls from primary navigation.
- [x] Add an icon-only appearance selector with an accessible label to the far
      right of the public footer utility row.
- [x] Add an SSR theme bootstrap to avoid a stored-theme flash.

## 3. Shared primitives

- [ ] Audit existing components under `components/Ui/`.
- [ ] Keep working primitives whose behavior is already correct.
- [x] Standardize `UiButton` variants and sizes.
- [x] Migrate existing form controls to semantic input, select, and textarea states.
- [ ] Standardize `UiCard`, `UiBadge`, and status indicators.
- [ ] Standardize `UiContainer` and page section spacing.
- [ ] Standardize loading, skeleton, empty, alert, and error states.
- [ ] Standardize modal, drawer, dropdown, and overlay behavior.
- [ ] Verify keyboard focus and disabled behavior for every interactive primitive.
- [ ] Add usage examples for primitives that have multiple variants.

## 4. Icons

- [x] Add `@lucide/vue` as the maintained Lucide package.
- [x] Create a controlled `UiIcon` wrapper and approved icon-name map.
- [ ] Define icon sizes and default stroke width.
- [ ] Define when an icon is decorative and when it needs an accessible label.
- [ ] Keep brand/provider logos separate from interface icons.
- [ ] Migrate existing icon usages incrementally.
- [ ] Confirm there are no remaining imports from `components/Ui/Icons/`.
- [ ] Remove the old icon directory only after the migration is verified.

## 5. Application shell

- [ ] Redesign and verify the desktop navigation.
- [ ] Redesign and verify the mobile navigation.
- [ ] Redesign and verify marketplace layout and page container behavior.
- [ ] Redesign and verify dashboard layout and sidebar behavior.
- [ ] Verify responsive behavior at mobile, tablet, and desktop widths.
- [ ] Verify page-level loading and navigation transitions.

## 6. Page migration

### Marketplace

- [ ] Home/marketplace landing page.
- [ ] Product listing and filters.
- [ ] Product detail.
- [ ] Categories, subcategories, and locations.

### Buying

- [ ] Cart.
- [ ] Checkout.
- [ ] Order confirmation and payment states.
- [ ] Empty cart and cart error states.
- [ ] Verify server-authoritative totals and validation states.

### Selling

- [ ] Seller onboarding.
- [ ] Product list.
- [ ] Create product.
- [ ] Edit product.
- [ ] Product specifications and publishing.

### Account and authentication

- [ ] Login and OAuth.
- [ ] Forgot password and verification.
- [ ] Profile.
- [ ] Settings.

For every migrated page:

- [ ] Use shared tokens and primitives.
- [ ] Verify loading, empty, error, disabled, and success states.
- [ ] Verify long text and large data sets.
- [ ] Verify keyboard navigation and visible focus.
- [ ] Verify mobile and desktop layouts.
- [ ] Verify light and dark themes, or record the remaining theme gap.
- [ ] Verify the page against real API response shapes when available.

## 7. Quality and cleanup

- [ ] Run the relevant build after shared-component changes.
- [ ] Run a manual smoke test for authentication, marketplace, cart, and checkout.
- [ ] Check for duplicated page-specific primitives.
- [ ] Check for arbitrary spacing, colors, and undocumented exceptions.
- [ ] Check all shared surfaces and overlays in both themes.
- [ ] Check for console warnings and broken asset requests.
- [ ] Update related frontend documentation.
- [ ] Review the branch diff before merging.

## Recommended ownership

Only one model should edit these shared surfaces at a time:

- `tailwind.config.js`
- `assets/css/main.css`
- `components/Ui/`
- the `UiIcon` registry
- layouts and global navigation

Feature work can be parallelized by page area after the shared primitive
contract is stable. Each model should claim a page area, avoid editing another
model's files, and check this document when completing work.
