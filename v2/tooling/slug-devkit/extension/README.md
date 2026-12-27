# SLUG Lang DevKit 2.0.12

SLUG development tools for VS Code, using the native SLUG V2 compiler directly. The extension retains the 1.0.4 toolchain's original language-server client as an explicit legacy mode.

## Start here

1. Install the appropriate reviewed SLUG 2.1.0 compiler for the extension host (Windows x86-64 or Linux x86-64, including a VS Code WSL workspace). Verify the release checksum and keep normal security protection enabled.
2. In VS Code, install this VSIX through **Extensions → … → Install from VSIX** and reload if prompted.
3. Open a SLUG file in a trusted workspace. Run **SLUG: Select V2 Compiler** if the correct native compiler is not already on PATH. Select the actual `slug.exe` or `slug` executable, not a launcher. This changes only the extension's compiler selection.
4. Type `co42` in a saved `.slg` file. Use the editor's play button or **Ctrl+F5**. The VS Code Run menu can use the **SLUG (Native)** debugger configuration: choose **Run Without Debugging** to run normally, or **Start Debugging** for the optional native machine-code debugger. On macOS clients connected to a supported remote host, use the corresponding Command shortcut. Build and run the same way from the Command Palette if a keybinding conflicts.

The extension does not download or bundle a compiler, or run generated programs automatically. It requires workspace trust before invoking a compiler, running tests, or debugging. In Restricted Mode, static editor features remain available.

## Develop

| Feature | How to use |
|---|---|
| Native check / Problems | Save a file or **SLUG: Check Active File**. The compiler emits real error codes and guidance; the temporary executable is deleted, never run. |
| Build | **Ctrl+Shift+B** or **SLUG: Build Active File**. A unique output directory under the source directory's `.slug-build/` preserves artifacts without overwriting earlier builds. |
| Run | **Ctrl+F5** or **SLUG: Run Active File**. A native process task launches the resulting executable in an open project; a standalone file uses an extension terminal with line-oriented input. Both use the source directory as the working directory. Run and Debug use a stable private temporary path per source, not the project build folder. Ordinary run output is cleaned after exit; the latest native-debug executable remains reusable for Restart until a new run/build or editor shutdown. Explicit Build keeps your artifacts. Completed standalone terminal tabs are reused/replaced; the native debugger terminal uses VS Code’s own reuse mechanism. |
| Multi-file projects | Set `slug.entryFile` to the relative path of the workspace entry file, then use **Build Project Entry** or **Run Project Entry**. |
| Output tests | Put `hello.slg.expected.txt` beside `hello.slg`, containing the expected stdout, including its final newline. Optionally add `hello.slg.stdin.txt` with input. Use **Test Active File Output** or the **SLUG Tests** controller in Testing. Test files are discovered only when requested; native programs run only on explicit test commands. |
| Tooling references | Hover over language constructs and operators for detailed syntax, behavior and tested examples; user-defined functions show their declaration, parameters and preceding documentation comments. Open **SLUG: Open Language Reference** for the complete quick reference, or search the 614-code diagnostic catalog. |
| Outline and navigation | Explicit function/class/binding declarations appear in the outline. Go to Definition resolves unambiguous same-file declarations and qualified functions in safe in-workspace relative imports. Import paths are clickable. |
| Formatting | Format Document performs conservative line indentation. It does not insert semicolons or force bracketed syntax, rewrite expressions, collapse digits, or rewrite literal/comment content. Compact one-line code stays compact. |
| Native inspection | **Inspect Last Native Build** shows ELF64/PE32+ format, machine, executable bytes, SHA-256, entry point and available header/section metadata. |
| Native debugger (experimental) | **F5** / **SLUG: Debug Native (Experimental)** builds a program and explicitly launches the optional Microsoft C/C++ debugger. Windows uses its Visual Studio adapter; Linux uses GDB (set `slug.miDebuggerPath` if needed). If the native debugger is not installed or does not support a generated file, use normal Build/Run. |

The **SLUG V2** output channel shows a readable summary with the diagnostic code, file and verified line/character, followed by the original compiler output. Open **SLUG: Open Diagnostics Guide** to learn how to interpret error messages. The Problems panel shows the verified location; a missing physical location is explicitly marked rather than guessed.

### Whitespace and language authority

SLUG determines language semantics itself. Whitespace-aware semantic highlighting supplements the line-oriented TextMate grammar. For recognized split calls, declarations, control tokens and operators, each physical fragment is highlighted and hover retains the logical token’s description, even over newlines. Literal and comment contents remain opaque. Ambiguous dense syntax remains compiler-authoritative; this is not a complete semantic parser. Editor reference tools are conservative lexical conveniences, not a second SLUG parser. Symbols, navigation and completion intentionally avoid pretending to infer complex types, shadowed local bindings or pervasive dense-syntax ambiguities. They are not the qualification mechanism. The actual compiler remains responsible for deciding whether the program is valid.

SLUG V2 lexical errors, mapped parser-cursor errors, and explicit binding/update diagnostics with verified physical file/line/character coordinates are shown at those locations. An unmatched opening brace and its likely missing closing brace are different locations. For L006, DevKit may mark a unique likely insertion near an orphaned else/else-if on the first compilation or a single brace removed since the last successful check; both are explicitly editor-inferred suggestions, and the original compiler unmatched-opener location is preserved. For L004 mismatched closers and L005 unclosed square brackets, DevKit recognizes exact single-bracket deletions from a previously successful source. On a first check it may show a plausible insertion before the first statement delimiter following the unmatched opening bracket, if delimiter balance is restored. For ambiguous L004 square-bracket insertions, it highlights the unmatched opening bracket rather than guessing. The original compiler detection point remains in the message and raw output. Imported-module diagnostics are placed on the corresponding saved file when it is inside the project. For a set of declaration-delimiter and conditional/loop grammar errors that work even on the first compilation, the extension identifies a unique plausible location in the current source and explicitly labels it as editor inferred, not a compiler coordinate. A separate recent-edit clue can identify a small edit since the last successful compilation under the same compiler, but is explicitly not a verified cause and cannot help on the first failed compile. If no reliable clue exists, the Problems entry is a file-level diagnostic anchored at the document start and says that this anchor is not the error location. A normalized linked-source offset is never treated as a physical line. Save the source before checking: unsaved edits invalidate stale diagnostics. If an imported document is unsaved, its on-disk error is not displayed as a verified editor location.

### Examples

- `co42` and `co[42];` both output 42.
- `co24$75-` outputs -51.
- `co12$-` explicitly negates 12.
- See the 51 release examples in the companion documentation archive. A conservative formatter regression tested those exact programs against the actual compiler.

### Settings

- `slug.compilerPath`: absolute path to the installed native compiler. Empty looks on PATH.
- `slug.toolchain`: V2 by default. Set to `v1` and reload to use the original 1.0 language-server behavior, requiring the V1 toolchain and optionally `slug.lspPath`.
- `slug.checkOnSave`: true by default; compiler checks on saving and opening/selecting a saved document.
- `slug.compilerTimeoutSeconds`: timeout for a compiler/test process, default 90 seconds.
- `slug.entryFile`: workspace-relative path for project-entry commands.
- `slug.programArgs`: array of arguments for run/debug, e.g. `["two words", "42"]`; passed directly, never parsed as shell commands.
- `slug.nativeDebugStopAtEntry`: false by default. Turn it on if you want to pause immediately for machine-code inspection. The native-only warning appears once after you choose Start native debugger.
- `slug.miDebuggerPath`: optional GDB path on Linux for experimental native debugging.
- `slug.trace.server`: legacy V1 LSP trace.

### Debugger boundary

SLUG 2.1.0 emits working native machine code but does not emit original-source debug line tables or variable-location metadata. Full source breakpoints, step-in/over/return, scoped variable watches and expression evaluation like Python are **not implemented** by this extension. The optional C/C++ debugger launch is for machine-code inspection; no debugger is silently installed. It does not change the qualified compiler. See docs/DEBUGGER_ROADMAP.md for the source-debugging prerequisites.

### Verification scope

The Node extension logic was checked using real native V2 compiler executions and a VS Code API contract mock, including diagnostics, building, run-task configuration, import navigation, output tests, formatter parity, cancellation, workspace trust and debugger launch configuration. DevKit 2.0.1 was installed on actual Windows: the maintainer verified native build/run (42), a real L005 error at line 1 character 3, and editor hover. The maintainer verified Run/F5, native debugger launch, terminal reuse, split-token highlighting and hover on Windows during 2.0.x development. The 2.0.12 review passed 27/27 automated extension tests against Linux E494, including the missing-brace editor display. Native Windows R164 compiler qualification passed. Exact 2.0.12 installed-editor smoke retest remains a separate maintainer check. V1 is retained, not newly re-certified. 

The package contains the existing branding, license, and release documentation; no new runtime dependencies. The compiler remains independently qualified and unmodified.
