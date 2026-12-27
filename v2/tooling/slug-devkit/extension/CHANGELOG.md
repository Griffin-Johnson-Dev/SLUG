# Changelog

## 2.0.12

- Recognize a missing square closer in L004 mismatches and L005 unclosed brackets; use exact known-good single-token deletions or a conservative fresh-source hint. Preserve the original compiler detection point.
- Regression coverage includes 36 real compiler L004 layout variants and first-attempt and edit-based VS Code integration. Both qualified compiler binaries are unchanged.

## 2.0.11

- Aligned bundled installation/reference documentation with SLUG 2.1.0 and exact E494 Linux qualification; native Windows R164 qualification. No editor runtime behavior changed in this documentation-only alignment.

- Requalify the native V2 editor workflow against the current Linux compiler, retaining source-location hints and original compiler diagnostics.
- Document typed parameter-contract runtime failures and the unchanged public map syntax.
- Keep the package manifest, VSIX metadata and version-aware tests synchronized.

## 2.0.10

- Distinguish the unmatched brace reported by the compiler from a likely missing closing-brace insertion. Show a separate, explicitly editor-inferred insertion hint for a uniquely orphaned else/else-if, including on the first check. A verified prior successful source with a single removed brace provides an additional clue. Preserve the compiler location and raw record. No compiler or language-semantics changes.
- Update diagnostic documentation and integration tests for the qualified D243/R149 original-source positions.

## 2.0.9

- Add first-compile grammar hints for missing conditional/loop question marks and missing block bodies; no previous successful compile is required.
- For otherwise unlocated parser diagnostics, optionally point at a small recent edit since the last successful compile of the same file with the same compiler. Explicitly label the edit as a clue, not a verified cause. Do not infer from imported or ambiguous source.
- True compiler-emitted original-source coordinates remain a separate compiler architecture enhancement.

## 2.0.8

- Locate uniquely identifiable malformed declaration delimiters for P322/P195/P326/P197/P287/P196, including split layout. Clearly label inferred positions separately from compiler-provided positions, and avoid guessing in ambiguous or imported-source cases.
- Improve the file-level diagnostic message to explicitly distinguish its marker from an actual error location.

## 2.0.7

- Add a whitespace-aware semantic token overlay for recognized split calls, declarations, control keywords and operators spanning multiple physical lines or spaces. Hover and definition lookup work across split function-name fragments; signature hints recognize split calls.
- Preserve strings and comments, and leave unresolved dense syntax to the compiler.

## 2.0.6

- Expand hover and completion descriptions for 54 core constructs and 22 standard-library calls, with compiler-tested core examples.
- Identify explicitly declared functions in call contexts before same-spelling control keywords (such as tr[...] vs tr{...}); show declaration, known parameters and preceding documentation.
- Add contextual parameter and operator hover, local function signature hints, and the Open Language Reference command.

## 2.0.5

- Avoid accumulating executable files in the workspace: ordinary Run and Debug use a stable private scratch path per source; only explicit Build retains new project artifacts. Ordinary run deletes its output after exit; native debug retains one temporary executable for Restart.
- Reuse shared task terminals and finished standalone terminals, and stable native debug terminal names for VS Code’s reuse pool. Never close unrelated terminals or delete existing user builds.
- Keep last-build inspection metadata even after the temporary executable is cleaned.

## 2.0.4

- Show the native-debugger limitation warning once per VS Code profile after acknowledgement.
- Run immediately by default; opt into stopping at the native entry point with slug.nativeDebugStopAtEntry.

## 2.0.3

- Register the native SLUG task type with VS Code to avoid unknown-task warnings in Output.
- Correct the diagnostic catalog command label in the bundled guide.

## 2.0.2

- Integrate the native SLUG launch configuration into the VS Code Run menu, with ordinary execution and optional native debugging kept separate.
- Use a line-input extension terminal when no workspace is open, avoiding a VS Code task-directory restriction.
- Show clear diagnostic summaries and explicit verified line/character locations, retaining verbatim compiler output.
- Add a beginner-friendly diagnostic guide command.

## 2.0.1

- Accept literal compiler paths copied from Windows File Explorer, including one enclosing quote pair.
- Repair command-palette visibility and keyboard shortcuts using a dedicated runtime legacy-mode context instead of depending on configuration context defaults.
- Add a direct native terminal launch for single saved files outside a workspace.
- Add an explicit native-debug action next to the Run, Build and Check controls.

## 2.0.0

- Native SLUG V2.0.1 direct compiler checks, build/run, project entry, diagnostics, Testing integration, editor references, conservative formatting and executable inspection.
- Explicit legacy V1 toolchain mode retains the original language-server client.
- Optional native-machine debugger launch. Source-level debug symbols and stepping remain compiler work.


## 1.0.4

- Highlight static cast descriptors such as `@f`, `@i32`, and `@s` instead of leaving them as plain text.
- Give simple binding contracts such as `a@f:=...` a distinct TextMate scope from value-converting casts.
- Add permanent cast-adjacency coverage for compact forms such as `@fs`, proving that adding/removing ordinary whitespace does not change static-cast parsing.

## 1.0.3

- Repair VSIX Open Packaging Convention metadata so `icon.png` is declared in `[Content_Types].xml` and the Marketplace can resolve the existing icon asset.
- Preserve the SLUG 1.0 whitespace-aware TextMate grammar shipped in DevKit 1.0.2 unchanged.
- Add package validation that requires a content-type declaration for every file extension carried by the VSIX.

## 1.0.2

- Align syntax highlighting with SLUG 1.0 whitespace invariance for core builtins, reserved two-letter keywords, class names, namespace punctuation, and hard operators such as spaced `: =`.
- Publish under the stable `griffinjohnson.slug-devkit` identity as **SLUG Lang DevKit**.
- Include the banana-slug Marketplace icon and explicit public/non-prerelease VSIX metadata.

## 0.9.0-preview

- Thin VS Code client over the native-backed SLUG 1.0 LSP contract.
- Diagnostics with lexical, parse/structural, and semantic failure provenance.
- Document formatting.
- Tooling/project inspection commands.
- Cross-platform installed-prefix discovery.
- SLUG syntax highlighting and language configuration.
