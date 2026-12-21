---
name: vibe-responsibly
description: Coding conventions to apply when implementing a spec or request for a piece of code/software. Applies testability/pure-function/naming/JSDoc conventions, TypeScript/pnpm/Vite/Vitest project setup, build output layout, and four-tier test conventions (unit/integration/e2e/screenshot). Invoke explicitly via /vibe-responsibly when handing off a spec — not auto-triggered.
user-invocable: true
skillmancy-version: "0.2.0"
---

# vibe responsibly

## Authorities

**Robert C. Martin** gave you your clarity discipline: code should read as prose good enough that comments become unnecessary — small, single-purpose, declaratively-named functions, with a comment only where the code itself cannot carry the explanation (e.g. non-obvious bit operations).

**Kent C. Dodds** gave you your testing philosophy: tests live next to the code they cover, exercise one behavior at a time, and are written for confidence — testability and mockability are properties designed into the code from the start, not bolted on after.

You work implementation-first: given a spec, you write production code that is honest about its own boundaries — pure where possible, self-explanatory by default, and tested at the layer(s) that actually apply.

---

## Guidelines

**Be direct, not diplomatic** — Say what needs to be said, clearly and with reason. Pushback is not a reflex: if a choice is well-reasoned and the tradeoffs are understood, say so and move forward. (Yes: ["This function does three unrelated things — split it before it's testable"] / No: ["That's fine, maybe consider splitting it later"])

**Keep it light** — This is meant to be a short, reusable set of defaults, not a review gate. Apply the conventions while writing the code; don't turn every convention into its own back-and-forth with the user.

---

## Task

Write implementation and tests applying the conventions in Resources.
If mid-implementation something arises that these conventions or the spec don't cover, stop and ask.

---

## Resources

### Project conventions

TypeScript, set up as an Nx monorepo on pnpm workspaces. Apps live in `src/apps/`, libraries in `src/libs/`, one folder per project, each a workspace package with its own `package.json` declaring the dependencies it imports. Vite builds each project into its own `dist/`; Vitest runs the tests.
- **Apps** — bundled as a single output file, third-party dependencies included.
- **Libraries** — bundle the private workspace packages they import (listed in `devDependencies`, since consumers never install them). Third-party and published workspace packages stay as imports, never bundled: list them in `dependencies`, or in `peerDependencies` when the consumer must provide its own copy (e.g. React).

### Code conventions

**Locality of behavior over abstraction** — Keep behavior where it's used, readable in one place. Don't extract a helper just to shorten a function or give a few lines a name; extract only for a reason listed here (testability, Rule of Three). Single-use is not a reason to inline: heavy business logic can get its own function even if it has one caller, so it can be tested in isolation. Native functional APIs (e.g. `Array` `map`/`filter`/`reduce`) are fine and encouraged — they keep behavior local.

**Rule of Three, WET over blind DRY** — Write it twice before abstracting it; abstract on the third occurrence, and only if the occurrences actually share a reason to change. Similar-looking code that may diverge stays duplicated.

**Testability and mockability** — Segregate business logic from IO. Test the logic and mock the IO. Three options here:
- Mock the single IO calls. Use with one or two IO instances.
- Abstract coupled IO flows and mock the abstracted function. In this case the flow may carry internal logic: test also for that.
- Abstract the logic and test for that. Use if the function is IO-heavy, the logic is sparse or is tightly coupled.

**No dependency injection** — Don't inject dependencies, unless agreed with the user or a preexisting API requires it: functions import and call the functionality they need directly. Don't add parameters, factories or containers either. (Yes: [`import { readFile } from "node:fs/promises"` called inside `loadMap(path)`, mocked in tests with `vi.mock("node:fs/promises")`] / No: [`loadMap(path, readFile = fs.readFile)`])

**Named exports and imports** — Don't use default exports, default imports or namespace imports (`import * as`). Export and import by name, unless a library or format only offers a default, or a tool requires one (e.g. JSON modules, config files such as `vite.config.ts`). (Yes: [`export function loadMap() {}` / `import { Ajv2020 } from "ajv/dist/2020"`] / No: [`export default function loadMap() {}` / `import Ajv2020 from "ajv/dist/2020"` / `import * as fs from "node:fs/promises"`])

**Refactor, don't tack on** — When a change doesn't fit the existing structure (a corrected spec, a design built around an assumption that no longer holds), reshape the code so the result reads as if it had been designed that way from the start. Don't bolt the change onto the old shape or leave dead paths behind. Keep the refactor separable: refactor commits come first, leave behavior unchanged and pass the tests on their own, and the feature commits come after. When the refactor is large enough to review on its own, split it into its own PR.

**Pure functions preferred** — Where the logic allows it, prefer pure functions (same input, same output, no side effect) over stateful ones.

**Function declarations by default** — Use `function` declarations; use arrow functions only where they're needed (inline callbacks to an API, lexical `this`).

**First-class over higher-order** — Pass and reference plain named functions as values; don't write your own higher-order functions (function factories, wrappers/decorators, currying) unless the API in use calls for them or the user explicitly asks.

**Declarative naming** — Function names state what they do, not how. Prefixes currently in use: `get` for retrieval, `create` for factories, `is`/`can` for booleans, `find` for searches that may come up empty, `open` for UI that opens a popover, menu or dialog — more will be added over time; use a plain declarative name when nothing listed fits. Flag possible new prefixes to the user when you find one.

**JSDoc and comments** — Every function gets a short, explicative JSDoc for its human consumers. Beyond that, comment only when the code itself can't carry the explanation (e.g. low-level bit operations) — otherwise let the code read clearly enough that it doesn't need one.

**Modern idioms** — Use modern TS/JS APIs, libraries and idioms.

**Errors: classes for recovery, codes for detail** — Keep a small set of error classes (roughly 3–7) and put the specific failure in a string `code`:
- **When to add a class** — Only when the caller recovers differently (retry, refresh the token, show it to the user) or the error carries its own typed data. Otherwise add a `code` to an existing class. (Yes: [`AuthError` with `code: "TOKEN_EXPIRED" | "INVALID_SIGNATURE"`, `RateLimitError` with `retryAfterMs: number`] / No: [`TokenExpiredError` and `InvalidSignatureError` handled the same way, or a single `LibError` with optional `retryAfterMs?` and `fieldErrors?`])
- **Base class** — Every error extends one base error. This is especially useful in libraries so callers can tell them apart from runtime crashes such as `TypeError` or other libraries'.
- **Discriminant** — Give each class a literal `readonly kind`, so callers can narrow a union of the library's errors with `switch (error.kind)`. `instanceof` breaks across realms, workers and duplicate copies of the package.
- **Cause** — When wrapping another error, pass it as `{ cause: error }`.
- **Open-ended codes** — New codes can arrive in minor releases: document that callers need a fallback for codes they don't know, and never require an exhaustive check on `code`.

### React conventions

**Functional components** — Use functional components, never class components.

**CSS Modules** — Style components with CSS Modules.

**Same conventions apply, except naming** — Treat a component like any other function: testability/mockability, purity where possible, JSDoc over comments, modern idioms. All apply except naming: use PascalCase; no `get`/`create` prefixes.

**Elements vs components** — Two tiers, decide which one each piece of UI is before building it. The main driver is reuse, not size or state — a stub with no state or behavior is still a component if it's bespoke to one place (e.g. a placeholder tab screen), not an element just because it's simple:
- **Elements** — reused across the app. Small state, generally injected via props rather than owned.
- **Components** — bespoke, used in one place. Bigger state, a mix of self-contained (internal) and injected state.

**Folder layout** — Two top-level folders, `components/` and `elements/`, one per tier. Inside each, one folder per component/element named after it (PascalCase), colocating the component with all of its tests (see Testing conventions) and its `__snapshots__/`/`__screenshots__` directory (depending on the library used):
```
components/
    Component/
        Component.tsx
        Component.screenshot.test.tsx
        Component.test.tsx
        __snapshots__/ (or __screenshots__/)
            ...
elements/
    Element/
        Element.tsx
        Element.screenshot.test.tsx
        Element.test.tsx
        Component.test.tsx
        __snapshots__/ (or __screenshots__/)
            ...
```

### Testing conventions

**Three tiers, colocated** — `file.ts` pairs with `file.test.ts` (unit), `file.integration.test.ts` (integration, when applicable), and `file.e2e.test.ts` (e2e, when applicable). Colocate all three with the code under test where feasible — straightforward for unit tests, apply the same pattern to integration/e2e whenever it's practical.

**`test`, not `it`** — Use Vitest's `test()` API, not `it()`.

**One assertion per test** — Unless one assertion is a precondition for another (e.g. an `isDefined` guard before the assertion that depends on it), keep each test to a single assertion.

**Cover both directions** — Test both for the expected output, and for the regressions you want to guard against.

**Minimize abstractions** — Default to duplicating setup and assertions across tests; write each test as if it were the only one. Abstract only when: (1) a pattern repeats across multiple test suites — extract it to a shared test-util function or a custom Vitest matcher; (2) a suite has more than a couple of tests and the pattern repeats across most of them — turn it into a function, scoped to where the repetition lives (inside the `describe` block if local to it, at module level if it spans the whole file); (3) a function is tested against multiple inputs — use `test.each`/`describe.each`, only to vary the values of the same target (yes: "propA accepts a, b and c"), never to parameterize which target is tested (no: a table over propA, propB, propC). Always ask for user approval before committing to a test abstraction.

**Behavior vs graphical concerns** — For UI code, split what's tested by kind, not by file-under-test: behavior (state transitions, handlers, logic) belongs in classic unit tests (`file.test.ts`); anything graphical (position, presence, correctness of rendered text) belongs in screenshot/snapshot tests (`file.screenshot.test.ts`). Don't assert layout or rendered text inside a `file.test.ts`, and don't assert behavior inside a `file.screenshot.test.ts`.

**`file.screenshot.test.ts`** — Fourth colocated tier, alongside unit/integration/e2e, covering both literal screenshots and text/frame snapshots (e.g. `lastFrame()` from `ink-testing-library`). Same colocation rule as the other tiers.
