# SLUG V2  -  native compiler release
SLUG (Symbolic Low-Overhead Unified Grammar) is a compact compiled language with dense syntax, deterministic ambiguity resolution and native x86-64 machine-code generation.

[Installation guide](INSTALL.md) · [Documentation master](DOCUMENTATION_MASTER.md) · [Terseness and inferred syntax](TERSE_SYNTAX.md) · [Repository home](../README.md)

## Download and use
Download the appropriate platform ZIP from the GitHub Releases page, extract it, and follow its README.
For a minimal program, write `co[42];` to hello.slg; the native compiler takes input and output paths as its two arguments. There is no Python, Node, C compiler or LLVM runtime dependency for these native compiler executables.

## Qualified builds
| Platform | Build | Compiler bytes | Status |
|---|---|---:|---|
| Linux x86-64 | OPT117 | 721,211 | Native C/D/E/F fixed point and all expanded qualification passed |
| Windows x86-64 | R23 | 49,418,240 | Native three-generation fixed point and all included tests passed |

These are distinct source checkpoints; Windows has not received the same debloating pass as Linux. Do not assume the current source trees are interchangeable or that every V1 module is supported. V1 remains separately available in the 1.0.2 Git tag and release.

## Source and evidence
- linux/source  -  exact 619-file Linux checkpoint (compiler entry: n2_module_compile.slg).
- windows/source  -  exact 621-file Windows checkpoint (compiler entry: n2_windows_module_compile.slg).
- qualification  -  project-authored qualification records and evidence scope.
- examples  -  minimal runnable program.
Full native validation runners and detailed test evidence are release assets, separate from the Git source snapshot. Test harnesses may use Python or PowerShell for orchestration only.

## Known issues and next work
Diagnostic accuracy needs improvement, especially incorrect ci prompt errors and unhelpful incomplete-program reports. The compiler is responsible for truthful diagnostics. The editor extension should consume structured compiler diagnostics rather than substitute its own guesses. Refer to DIAGNOSTICS_ROADMAP.md.
The qualification record covers included tests; no claim of formal proof or third-party certification.
