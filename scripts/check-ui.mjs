#!/usr/bin/env node
/**
 * Targeted UI guard for the design-system revamp.
 *
 * This is deliberately narrow: it checks the rules that are cheap to verify
 * mechanically and expensive to catch in review, without pretending to be a
 * full ESLint run over a codebase that has not been linted yet.
 *
 * Hard failures:
 *   1. Retired button components (UiButtonsPrimary/Secondary/Tertiary) or the
 *      retired Ui/Buttons/ directory being referenced again.
 *   2. @clicked= on UiButton/FormButton (the components emit @click).
 *   3. <UiIcon> names that are not in the approved registry in Ui/Icon.vue.
 *   4. Legacy colour utilities inside the migrated seller product surface.
 *
 * Warnings (tracked debt, does not fail the run):
 *   - Remaining imports from the legacy app/components/Ui/Icons/ directory.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = process.cwd()
const appDir = join(root, 'app')

const files = []
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) walk(full)
    else if (/\.(vue|ts|js)$/.test(entry)) files.push(full)
  }
}
walk(appDir)

const errors = []
const warnings = []
const report = (list, file, line, message) => {
  list.push({ file: relative(root, file).replaceAll('\\', '/'), line, message })
}

/* ------------------------------------------------------------------ */
/* Approved icon registry                                              */
/* ------------------------------------------------------------------ */
const iconSource = readFileSync(join(appDir, 'components/Ui/Icon.vue'), 'utf8')
const mapBody = iconSource.match(/const iconMap = \{([\s\S]*?)\n\}\s*satisfies/)
if (!mapBody) {
  console.error('check-ui: could not read the UiIcon registry from components/Ui/Icon.vue')
  process.exit(1)
}
const approvedIcons = new Set(
  [...mapBody[1].matchAll(/^\s*'?([a-z][a-z0-9-]*)'?\s*:/gm)].map(match => match[1])
)

/* ------------------------------------------------------------------ */
/* Scope + rules                                                       */
/* ------------------------------------------------------------------ */
const LEGACY_COLOR =
  /(?:^|[\s"'`:])(?:bg|text|border|ring|divide|from|via|to)-(?:accent(?:-\d{2,3})?|primary(?:-\d{2,3})?|secondary|gray(?:-\d{2,3})?|red(?:-\d{2,3})?|yellow(?:-\d{2,3})?|green(?:-\d{2,3})?|blue(?:-\d{2,3})?|orange(?:-\d{2,3})?)(?=[\s"'`/]|$)/

const SCOPED = [
  'app/pages/[username]/selling/products/',
  'app/components/Filter/SellerSidebar.vue',
  'app/components/Form/MultiSelect.vue',
  'app/components/Form/ImageUpload.vue',
  'app/components/Form/Input.vue',
  'app/components/Form/Select.vue',
  'app/components/Ui/Stepper.vue',
  'app/components/Ui/Button.vue',
  'app/components/Ui/Badge/Index.vue',
  'app/components/Ui/DropdownMenu.vue',
  'app/components/Ui/Icon.vue',
  'app/components/Ui/Skeleton/Index.vue'
]

const isScoped = rel => SCOPED.some(entry => (entry.endsWith('/') ? rel.startsWith(entry) : rel === entry))

for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const lines = source.split(/\r?\n/)
  const rel = relative(root, file).replaceAll('\\', '/')

  lines.forEach((text, index) => {
    const line = index + 1

    if (/UiButtons(?:Primary|Secondary|Tertiary)/.test(text) || /components\/Ui\/Buttons\//.test(text)) {
      report(errors, file, line, 'retired button component reference (use UiButton)')
    }

    if (/<UiButton\b|<FormButton\b/.test(text) && /@clicked=/.test(text)) {
      report(errors, file, line, '@clicked on a UiButton/FormButton; these emit @click')
    }

    if (isScoped(rel)) {
      const colorMatch = text.match(LEGACY_COLOR)
      if (colorMatch) {
        report(errors, file, line, `legacy colour utility "${colorMatch[0].trim()}" (use a semantic token)`)
      }
      if (/\bbg-white\b/.test(text)) {
        report(errors, file, line, 'bg-white (use bg-surface)')
      }
      if (/\b(?:bg|text|border)-(?:surface|ui-border)-dark\b/.test(text)) {
        report(errors, file, line, 'non-existent *-dark token; the theme flips via CSS variables')
      }
    }
  })

  // UiIcon names must exist in the registry. Scan each <UiIcon ...> tag.
  const tagPattern = /<UiIcon\b[^>]*>/g
  let tag
  while ((tag = tagPattern.exec(source))) {
    const line = source.slice(0, tag.index).split(/\r?\n/).length
    const staticMatch = tag[0].match(/\sname="([^"]+)"/)
    const boundMatch = tag[0].match(/\s(?::|v-bind:)name="/)

    if (staticMatch) {
      if (!approvedIcons.has(staticMatch[1])) {
        report(errors, file, line, `UiIcon name "${staticMatch[1]}" is not in the approved registry`)
      }
    } else if (!boundMatch) {
      report(errors, file, line, '<UiIcon> is missing a name')
    }
  }

  // Icon names passed as strings (e.g. dropdown menu items) must also be valid.
  if (isScoped(rel)) {
    const iconString = /icon:\s*'([a-z0-9-]+)'/g
    let iconMatch
    while ((iconMatch = iconString.exec(source))) {
      const line = source.slice(0, iconMatch.index).split(/\r?\n/).length
      if (!approvedIcons.has(iconMatch[1])) {
        report(errors, file, line, `icon name "${iconMatch[1]}" is not in the approved registry`)
      }
    }
  }

  if (/components\/Ui\/Icons\//.test(source)) {
    report(warnings, file, 0, 'still imports from the legacy Ui/Icons directory')
  }
}

/* ------------------------------------------------------------------ */
/* Output                                                              */
/* ------------------------------------------------------------------ */
const print = (label, list) => {
  if (!list.length) return
  console.log(`\n${label} (${list.length})`)
  for (const item of list) {
    console.log(`  ${item.file}${item.line ? `:${item.line}` : ''}  ${item.message}`)
  }
}

print('ERRORS', errors)
print('KNOWN DEBT', warnings)

if (errors.length) {
  console.log(`\ncheck-ui: ${errors.length} error(s).`)
  process.exit(1)
}

console.log(`\ncheck-ui: OK (${files.length} files scanned, ${warnings.length} known-debt warning(s)).`)
