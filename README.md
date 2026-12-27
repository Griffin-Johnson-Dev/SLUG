# SLUG (Symbolic Low-Overhead Unified Grammar)

A compact, self-hosted compiled programming language for native x86-64 executables. SLUG favors terse syntax, deterministic parsing and whitespace invariance, rather than a mandatory formatting style.

**[Download SLUG](https://github.com/Griffin-Johnson-Dev/SLUG/releases)** · [Installation](v2/docs/INSTALL.md) · [Language documentation](v2/docs/SLUG_V2_DOCUMENTATION_MASTER.md) · [Source & qualification](v2/README.md) · [2.1.0 release notes](v2/RELEASE_NOTES.md)

## SLUG 2.1.0

| Platform | Compiler | Size | Qualification |
|---|---|---:|---|
| Linux x86-64 | E494 | 1,631,673 bytes | 19,199/19,199 native regression groups passed |
| Windows x86-64 | R164 | 7,761,920 bytes | 19,199/19,199 native regression groups passed |

The native compiler emits machine code directly. No Python interpreter, C compiler, LLVM, or Node.js runtime is required to compile or run ordinary SLUG programs. The optional qualification harness uses Python for test orchestration.

## Get started

Download the matching platform ZIP from Releases and extract it. Verify SHA-256 checksums; on Windows scan the folder before launching and leave Defender enabled. Create a file named `hello.slg` containing:

```slug
co42
```

Linux:

```sh
chmod +x slug
./slug hello.slg hello
chmod +x hello
./hello
```

Windows (PowerShell):

```powershell
.\slug.exe hello.slg hello.exe
.\hello.exe
```

Expected stdout: 42. For persistent user-local installation and PATH setup, see the [installation guide](v2/docs/INSTALL.md).

## Terse, but not whitespace-dependent

SLUG's native V2 compiler uses compact forms such as `co42` and explicit forms such as `co[42];`. Brackets and semicolons are not mandatory for every construct; the compiler resolves grammar-defined boundaries. Use them when the construct requires them, for explicit grouping, or for clarity. Outside meaningful literal and comment boundaries, ordinary whitespace is insignificant, not a separator between integer digits.

```slug
co2475-;
co24$75-;
co12$-;
```

Prints 242, -51, -12. Arithmetic is postfix; the explicit integer delimiter is `$`. An unmarked integer run in the nearest-operator rule associates the last digit with the closest binary operator. See the documentation for precise boundaries and examples.

## What's new in 2.1.0

- Correctness repairs across console input, typed floats, filesystem reads, dynamic list arithmetic and indexed text comparisons.
- Linux native text-key maps have a collision-safe lazy index for larger maps, without changing public syntax or entry order. Windows uses its separately tested target backend.
- Stronger typed argument contracts, including runtime checks for values with dynamic kinds.
- Improved source-position diagnostics and VS Code run/debug integration.
- Linux checked loop specialization and lazy zero initialization of newly reserved native list storage.

[Performance and qualification evidence](v2/docs/PERFORMANCE.md) includes exact compiler hashes, raw measurements and the historical 2.0.0 failure analysis. Scores describe tested workloads and configurations only; no universal superiority or formal safety claim is made.

## Documentation and diagnostics

- [Language guide and verified examples](v2/docs/SLUG_V2_DOCUMENTATION_MASTER.md)
- [Installation](v2/docs/INSTALL.md)
- [Diagnostics guide](v2/docs/DIAGNOSTICS_GUIDE.md) and [614-code catalog](v2/docs/DIAGNOSTIC_CATALOG.json)
- [Certification evidence and source](v2/README.md)
- [V1.0.2 historical release](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/1.0.2)

The V2 native compiler uses two positional paths, not the V1 slug build/run/check command-line contract. SLUG Lang DevKit 2.0.12 for VS Code supports native V2 checking, building, running, optional debugging, split-token highlighting and hover. Install or update [SLUG Lang DevKit](https://marketplace.visualstudio.com/items?itemName=griffinjohnson.slug-devkit) through VS Code Marketplace. Version 2.0.12 is published separately from the compiler release; older Marketplace releases may not support V2. [DevKit qualification](v2/qualification/DEVKIT.json) records the final automated tests and the maintainer’s installed Windows editor confirmation.

## License

Apache-2.0. See LICENSE. The qualification records are project-authored test evidence and do not imply formal program correctness, third-party certification, or guaranteed antivirus results.
