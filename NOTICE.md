# Third-Party Notices & Provenance

Lumetry is developed under the MIT License (`LICENSE`).

As components and interaction primitives are extracted from the originating projects
(`Polumix`, `xLumi`, and `Synconym`), any code derived from upstream open-source work
must preserve its original copyright and license notice below.

## Originating Projects & Component Provenance

- **Polumix** — Author's project (React / Next.js / Base UI + Tailwind).
  - Extracted & adapted into `@lumetry/react`: `Button`, `Badge`, `Card`, `Tabs`,
    `CollapsibleCard` (rewritten on `@base-ui/react/collapsible`), `OtpInput` (rewritten,
    with uppercase invite-code & validation status modes), `SelectionPopover` (generalized
    from `TextSelectionSourcePopover`), `Select` (cleaned onto `@base-ui/react/select` +
    Portal), `Switch`, `Input`, `Popover` (rebuilt on `@base-ui/react/popover`), and
    `Tooltip` (rebuilt on `@base-ui/react/tooltip`, also replacing `Orrery`/`PendingTooltip`).
- **xLumi-ID** — `Copyright (C) 2026 Lu-Mine` (identity & auth UI primitives, MIT License for Lumetry).
  - Extracted & generalized into `@lumetry/react`: `PhoneInput` (self-contained rules/masking,
    keyboard-accessible `@base-ui/react/popover` country picker, `--lm-*` tokens), `Field` &
    `InlineMessage`, `PasswordChecklist`, `ToastProvider` / `toast` (zero-effect store +
    reduced-motion support), and `DynamicWordSlot`.
- **Synconym** — `Copyright (C) 2026 Lu-Mine` (originally published under AGPL-3.0-only).
  - Original author re-licensed selected UI/motion primitives under MIT for Lumetry:
    `@lumetry/tokens` motion curves & durations, and `@lumetry/motion-core`
    (`createSceneMotion`, `createNavHistory`).
- **xLumi** — Contains MIT-licensed code derived from `Copyright (c) 2026 Naresh Khatri`
  alongside original additions by `Lu-Mine`.
  - `packages/react/src/components/floating-dock.tsx`: derived from
    `xLumi/src/components/ui/floating-dock.tsx` (`Copyright (c) 2026 Naresh Khatri`, MIT License).
  - `packages/react/src/components/radial-menu.tsx`: derived from
    `xLumi/src/components/radial-menu/` (`Copyright (c) 2026 Naresh Khatri`, MIT License).
  - `packages/react/src/components/elastic-cursor.tsx`: zero-GSAP pure-rAF rewrite derived
    from `xLumi/src/components/ui/ElasticCursor.tsx` (`Copyright (c) 2026 Naresh Khatri`, MIT License).
  - `packages/react/src/components/input.tsx` & `textarea.tsx`: radial spotlight hover glow
    derived from `xLumi/src/components/ui/ace-input.tsx` & `ace-textarea.tsx`
    (`Copyright (c) 2026 Naresh Khatri`, MIT License).
  - `packages/react/src/components/sliding-number.tsx`: clean rewrite for Lumetry
    inspired by `xLumi/src/components/ui/shadcn-io/sliding-number` (MIT License).
  - `packages/react/src/components/motion-provider.tsx` & `dialog.tsx`: clean Lumetry
    implementations replacing `xLumi`'s `MotionPreferences` and `ResponsiveDialog` patterns.

```text
MIT License

Copyright (c) 2026 Naresh Khatri

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
