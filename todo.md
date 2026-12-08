# TODO

## To refine

- [ ] **Notifications for incoming changes.** Read/unread mechanic: changes a user hasn't seen stay marked and roll up (item → component → tree/graph), listed in a notifications section where they can be marked as seen. Implementation TBD.
- [ ] **Change sets.** Group an author's related operations (e.g. an agent's work on one task) under one id and message, shown as a single entry and revertible as a whole. To define: how the grouping works and how agents open and close a set.
- [ ] **Change rendering.** How each kind of change is displayed (text fields, references, deletions, moves, use case steps), both in place and in the notifications section.

- [ ] **Component properties in the map model.** `depth`, `level` and `sourceLocation` are used in `.projMap` but are not specified in Pjama's map model (COM-016), so the map schema (COM-032) leaves them out for now. Decide which ones to keep, specify them, and add them to the schema. (`technologies` became a spec type, COM-060.)
- [ ] **Importing files from outside the project.** When a user adds a resource from a file outside the project, the editor (COM-003) asks where in the project to put a copy, defaulting to `.pjama/assets/`, and links the resource to the copy (D-005). To define: the flow, the default file name, and what happens on name clashes.
- [ ] **Conditions and parallel branches in use cases.** Use case branches currently act as alternative flows, with no condition stating when each one applies. Develop branch conditions, and parallel branches where more sequences happen at once.

## Out of scope for now

- [ ] **Explore linting/correctness checks driven by component qualifiers.** `depth` (and possibly a qualifier like logical / deliverable / code) currently carries no rules. If those values become more defined, a linter could raise advisory warnings rather than schema errors, e.g. "code component has no `sourceLocation`", "deliverable distributes nothing", "low-level component has no requirements". Decide which qualifiers get a fixed vocabulary and which checks are worth having, without making the tool rigid for users.

- [ ] **Better understand how conventions fit the model, to consider implementing them in the future.** Not enough real-world use yet to decide. Insights so far:
  - *Current lean:* the map acts as the implicit root and holds its own `specs`. A convention is a requirement there (e.g. `category: "convention"`), linked to a resource such as the skill or doc that defines it. No dedicated spec type yet.
  - *Real gap: partial application.* Most conventions apply to only part of the map ("all TypeScript code, not docs"). Options to evaluate: an `appliesTo` filter on the requirement (by depth, tech, path glob, …); a logical component that the affected components are `partOf`; explicit per-component links. Folders should **not** carry specs, or they turn back into containment.
  - *Convention vs implementation blur.* A linter config or the skill defining the code conventions is both a convention and a thing that exists in the repo. One possible split: the convention stays a requirement, and the artifact is a component (or resource) that enforces it. That would suggest letting `verifiedBy` point to components/resources, not only tests and requirements.
  - *Open:* is elevating a convention to a component ever right? Current test: "can you point to a thing that runs, ships, or exists as code?" The blur above makes that test fuzzy.

- [ ] **Explore the different "times" of a system: logical, build, runtime, deployment.** A map holds a single view, and the user or agent drawing it chooses how to structure the components. But the same pair can relate differently depending on the time: a vendored library is a dependency in the design but inside the app at build time, a microservice is part of a subsystem logically but runs on a cluster shared with other subsystems. Worth exploring whether these times bring their own behaviours, and how they could coexist with a single-view map. See the spec sharing model in [docs/model-definitions-and-capabilities.md](docs/model-definitions-and-capabilities.md).

- [ ] **Variants with the same children.** A component can have a variant that must keep the same children as the original, possibly with some of them changed. This brings its own set of behaviours and will be explored separately. See [docs/model-definitions-and-capabilities.md](docs/model-definitions-and-capabilities.md).


- moving specs across components
- verified specs visible from the spec card
- copy/paste/duplication spec options
- movable spec cards
- spec card categories: make the category a single-entry chip list, or have the text field suggest through the `Selector`, so it looks like the card's other fields (e.g. Enforced by)
- spec card notes: drop them and make the description work like them, or style them as a field; they're the only card field shown under a heading
- spec card closing: there's little bare space left to click to close an open card, and the card should show more clearly how to close it

- [ ] Make the files written by the editor compatible with formatters like biome, prettier and eslint- [ ] **Replace Floating UI in the editor's `Menu` with CSS anchor positioning.** Once anchor positioning is supported across major browsers, render the menu with the Popover API and position it with `position-anchor` and `position-try-fallbacks: flip-inline, flip-block`, then drop the `@floating-ui/react` dependency.
- [ ] **Markdown the editor's notes don't support yet.** `MarkdownNotes` shows these as the text they're written in, or renders them as plain text:
  - **Links and images**, of every kind: URLs, bare URLs, file paths, reference-style links and their definitions. Relative paths would resolve against the editor page's URL, and `file:` links are stripped as unsafe; pjama paths are relative to the project root. Deciding how they open (an IDE link like `vscode://file/<root>/<path>`, or served by the editor's server) comes first; `MarkdownNotes` would then take a prop turning a link into a URL. Images also need sizing so they don't overflow the notes.
  - **Footnotes.** Their links are `#…` anchors, which clash with the editor's hash routing (`#/items/<id>`).
  - **Tables.** A wide table would overflow the notes horizontally.
  - **Raw HTML** (`<details>`, `<br>`, …), shown escaped. Rendering it needs sanitising.
  - **GitHub alerts** (`> [!NOTE]`), rendered as plain quotes.
  - **Math** (`$…$`) and **Mermaid** diagrams.
  - **Emoji shortcodes** (`:smile:`).
  - **Heading anchors**: headings get no ids.
  - **`==highlight==`, `~sub~`, `^sup^`, definition lists and frontmatter.**
