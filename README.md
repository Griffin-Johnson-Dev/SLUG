# SLUG

**Symbolic Low-Overhead Unified Grammar**

A compact, compiled programming language designed around dense syntax, deterministic ambiguity resolution, built-in terseness, postfix arithmetic and native machine-code generation. SLUG V2 is written in SLUG and can rebuild its own compiler without an external compiler toolchain.

[![Release](https://img.shields.io/badge/release-2.0.0-blue)](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.0.0)
[![License](https://img.shields.io/badge/license-Apache--2.0-green)](LICENSE)
[![Linux](https://img.shields.io/badge/Linux-x86__64-blue)](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.0.0)
[![Windows](https://img.shields.io/badge/Windows-x86__64-blue)](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.0.0)

**[Download](#download)** · **[Installation guide](v2/INSTALL.md)** · **[Your first program](#your-first-program)** · **[Language guide](v2/DOCUMENTATION_MASTER.md)** · **[How to rebuild](#build-and-verify-the-compiler)** · **[Release notes](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.0.0)**

## Why SLUG?

SLUG explores how much expressive power a compact language and toolchain can provide without unnecessary runtime or compiler dependencies. Its objectives are:

- **Native by design.** Compile directly to x86-64 executable machine code: ELF64 on Linux, PE32+ on Windows.
- **Self-hosted.** The compiler is a SLUG program; successive native compiler builds reproduce identical bytes at the qualified fixed point.
- **Compact.** The optimized Linux V2 compiler occupies only 721,211 bytes, and a minimal program compiles to a 148-byte ELF.
- **Built-in terseness.** Unnecessary call brackets, statement semicolons and layout whitespace can often be omitted; the compiler resolves token and expression boundaries using deterministic rules. Write expanded or crushed source according to preference.
- **Expressive.** Use variables, typed values, lists, maps, functions, closures, conditionals and loops.
- **Auditable.** Release source, executable hashes, test cases, native bootstrap evidence and reproducible validation scripts are publicly available.

You do not need Python, Node.js, GCC, Clang or LLVM to compile and run an ordinary SLUG V2 program. Python and PowerShell are used only by separate qualification tooling.

## Download

Choose the compiler for the system where you will run it. No source build is required.

| Platform | Ready-to-use release | Native compiler size | Output |
| --- | --- | ---: | --- |
| Windows x86-64 (64-bit Intel/AMD) | [Download Windows ZIP](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-windows-x86_64.zip) | 49,418,240 B (R23) | PE32+ .exe |
| Linux x86-64 / WSL | [Download Linux ZIP](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-linux-x86_64.zip) | 721,211 B (OPT117) | ELF64 |

[All release assets](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.0.0) · [SHA-256 checksums](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SHA256SUMS.txt) · [Source archive](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-source.zip)

The qualified release targets are x86-64 Linux (validated under WSL) and x86-64 Windows. Native macOS, ARM, 32-bit and other targets are not certified. Windows compiler-size optimization remains a separate development track.

## Installation

There is no installer needed: extract the ZIP into a folder you can write to. It contains the native compiler, a hello program, the license, and internal file hashes.

### Windows

1. Download the Windows ZIP above. Right-click it in File Explorer and choose **Extract All**.
2. Open the extracted folder (the one containing **slug.exe** and **hello.slg**).
3. Click File Explorer's address bar, type **powershell**, and press Enter.
4. Run:

```powershell
.\slug.exe hello.slg hello.exe
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
.\hello.exe
```

The generated program should print `42`. You have compiled and executed your first SLUG program.

### Linux (or WSL)

1. Download and extract the Linux ZIP.
2. Open a shell in the extracted directory.

```bash
chmod +x slug
./slug hello.slg hello
chmod +x hello
./hello
```

Expected program output: `42`.

For installation into your personal command path, keeping V1 and V2 side by side, checksum verification, project layout and troubleshooting, follow the **[complete installation guide](v2/INSTALL.md)**.

## Your first program

Create a plain-text file named `hello.slg` (not `hello.slg.txt`) with:

```slug
co[42];
```

SLUG's console-output operation accepts explicit and inferred argument expressions. In this example both the brackets and semicolon are optional: `co42` and `co 42` generate exactly the same native executable as `co[42];` in each tested target. The two-argument compiler interface takes the input source file and the output executable path.

```text
slug <input.slg> <output-executable>
```

Use `./slug` on Linux or `.\slug.exe` on Windows when invoking it in the extracted directory. Compilation and execution are separate operations; the compiler's progress messages are not the generated program's output.

## Built-in terseness

SLUG does not force a rigid punctuation-heavy style. Its deterministic parser identifies token and statement boundaries and supports unbracketed expressions and omitted semicolons in many contexts. These two programs produce the same result and byte-identical native output within each tested target:

```slug
a:=20;
b:=22;
co[a b +];
```

```slug
a:=20b:=22coab+
```

Both print `42`. A short function also works as `~abx{rvx}coab22` (prints `22`). You can keep spacing or explicit delimiters wherever they make the code easier to read. Structural punctuation and true ambiguities still matter. For example, `co20$22+` prints 42: the numeric terminator `$` explicitly separates adjacent numeric values rather than relying on spaces.

Read **[Terseness and inferred syntax](v2/TERSE_SYNTAX.md)** for verified examples, whitespace behavior, deterministic ambiguity resolution and the exact 2.0.0 edge cases.

## A taste of the language

SLUG combines compact notation with familiar programming constructs. The following examples are drawn from the checked V2 documentation suite.

**Variables, lists and postfix arithmetic**

```slug
l:=[7];
k:=l[0];
co[k 1 +];
```

Output: `8`. A list starts at index zero, `:=` initializes a variable, and `k 1 +` adds 1 using postfix notation.

**Functions and returned values**

```slug
~ab x { rv x; }
co[ab[22]];
```

Output: `22`. Define a function with `~`, use `rv` to return, and call it with bracketed arguments.

**Closures**

```slug
~mk x { rv lb z { rv x z +; }; }
f:=mk[2];
co!f[4];
```

Output: `6`. A lambda captures `x`; the returned callable remains usable after the enclosing function returns.

**Conditional control**

```slug
~aa i {
    if ?i==1 { rv 1; }
    ei ?i==2 { rv 2; }
    ei ?i==3 { rv 3; }
    ee { rv 0; }
}
co[aa[3]];
```

Output: `3`.

For more syntax, collection operations, floating-point behavior, loops, modules, and practical examples, read the **[V2 Documentation Master](v2/DOCUMENTATION_MASTER.md)**. The [downloadable documentation ZIP](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2.0.0-Documentation-Master.zip) contains 48 checked example source files and their verification audit.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Installation and project layout](v2/INSTALL.md) | Get the compiler, verify downloads, configure your command path, compile and run your first project |
| [Terseness and inferred syntax](v2/TERSE_SYNTAX.md) | Optional delimiters, whitespace transparency, contextual parsing and tested compact forms |
| [V2 Documentation Master](v2/DOCUMENTATION_MASTER.md) | Demonstrated syntax, language examples, native build and qualification instructions |
| [V2 source overview](v2/README.md) | Release-specific platform source trees and evidence |
| [Linux qualification](v2/qualification/LINUX.json) | Exact compiler hash, bootstrap identity and test counts |
| [Windows qualification](v2/qualification/WINDOWS.json) | Exact native PE compiler hash, bootstrap identity and test counts |
| [Diagnostics roadmap](v2/DIAGNOSTICS_ROADMAP.md) | Known error-reporting limitations and planned compiler/editor improvements |
| [V1.0.2 documentation and release](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/1.0.2) | Frozen V1 reference, older CLI, DevKit and certification |

## Architecture and repository layout

At a high level, V2 reads and links modules, lowers and parses source into internal representations, resolves symbols and runtime kinds, generates native x86-64 instructions and writes the platform executable format.

| Directory | Purpose |
| --- | --- |
| `v2/linux/source/` | Exact 619-file OPT117 Linux source checkpoint |
| `v2/windows/source/` | Exact 621-file R23 Windows source checkpoint |
| `v2/qualification/` | Human- and machine-readable native qualification reports |
| `v2/examples/` | Minimal user-facing V2 source |
| `v2/linux/SOURCE_SHA256.json`, `v2/windows/SOURCE_SHA256.json` | Exact source manifests |

The V2 checkpoints contain retained historical probes as well as the production compiler. The rest of the repository retains V1 material; it is not the V2 compiler or an authoritative V2 language specification. The platform source trees are distinct and should not be mixed.

## Build and verify the compiler

Ordinary users should use the ready-to-run binary packages. Compiler developers and auditors can instead reproduce and verify the native fixed-point build with the release validation kits.

| Host | Native fixed-point validation kit | How to start |
| --- | --- | --- |
| Linux / WSL x86-64 | [OPT117 Linux qualification](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-OPT117-linux-qualification.zip) | Extract the outer archive, then the inner validation ZIP; run `python3 run_native.py` on Linux |
| Windows x86-64 | [R23 Windows qualification](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-R23-windows-qualification.zip) | Extract the outer archive, then the inner validation ZIP; run `RUN_WINDOWS_VALIDATION.cmd` |

The Linux compiler entry point is `n2_module_compile.slg`; the Windows entry point is `n2_windows_module_compile.slg`. The kits contain the exact input seed, source manifests, test cases, original results and scripts that control the source paths and native build steps. The published compiler binaries are the verified native fixed-point artifacts.

**What was qualified?**

| Qualification | Linux OPT117 | Windows R23 |
| --- | --- | --- |
| Native self-hosting | C = D = E = F, byte-for-byte | Gen1 = Gen2 = Gen3, byte-for-byte |
| Functional corpus | 10,000 semantic + 792 practical + 180 cross-feature per native generation | 10,000 semantic + 792 practical + 180 cross-feature on final compiler |
| Additional evidence | 10,972 byte-identical core outputs against OPT98, 1,600 whitespace variants, all archived and focused checks | 480 focused cases per compiler, 160 whitespace groups per compiler, 53 preflight cases |
| Combined reported checks | 25,824 executions/checks/comparisons per D/E/F | 12,945 native test executions |

For the exact test records and compiler hashes, see [release evidence](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2_RELEASE_EVIDENCE.json) and [publication manifest](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2_PUBLICATION_MANIFEST.json). Qualification is project-authored and limited to the included tests, not a formal correctness proof or independent certification.

## Editor support and known limitations

SLUG V2 currently works with any plain-text editor and a terminal. The existing VS Code **SLUG Lang DevKit** is available with V1.0.2, but that extension's compiler integration and diagnostics are not V2-qualified.

V2 uses a new two-path compilation interface rather than V1's `slug build` and `slug run` CLI. Do not assume full compatibility with the old standard-module registry, project tooling, or editor features. Error messages may be misleading in some circumstances; in particular, an internal failure can be reported as a `ci` prompt error or an incomplete program. See the [diagnostics roadmap](v2/DIAGNOSTICS_ROADMAP.md) and the documentation's compatibility notes. Pre-existing indexed-text comparison and numeric-terminator whitespace differences across the Linux and Windows checkpoints are documented. See the [terse syntax guide](v2/TERSE_SYNTAX.md).

The next priorities are accurate diagnostics and editor integration, then continued compiler improvements. Any changed compiler binary needs new qualification before a stable release.

## Security and contributing

SLUG is a native compiler, not a sandbox. Generated programs execute with your operating-system permissions; do not build or run untrusted source outside an appropriately isolated environment. Verify the release checksums before running any downloaded executable.

To report an issue, open a [GitHub issue](https://github.com/Griffin-Johnson-Dev/SLUG/issues) with your platform, candidate, exact compiler hash, source, command, expected result, actual output and exit status. Keep examples small and avoid including secrets or personal data. For changes to the toolchain, preserve the exact release artifacts and existing test gates.

## License

SLUG is released under the [Apache License 2.0](LICENSE). See [releases](https://github.com/Griffin-Johnson-Dev/SLUG/releases) for version history and exact release artifacts.
