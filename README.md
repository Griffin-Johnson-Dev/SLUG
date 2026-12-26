# SLUG V2 (2.0.0)

SLUG (Symbolic Low-Overhead Unified Grammar) is a compact compiled language and native x86-64 compiler.

**[Download SLUG V2](https://github.com/Griffin-Johnson-Dev/SLUG/releases)** · **[V2 documentation and source](v2/README.md)** · **[V1.0.2 release](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/1.0.2)**

| Platform | Compiler | Size | Qualification |
|---|---|---:|---|
| Linux x86-64 | OPT117 | 721,211 bytes | Native C/D/E/F identical; expanded qualification passed |
| Windows x86-64 | R23 | 49,418,240 bytes | Native three-generation fixed point; included qualification passed |

Create `hello.slg` containing `co[42];`. Extract the platform archive and follow its README. On Linux: `./slug hello.slg hello`, then `./hello` (make executable if needed). Windows: ` .\slug.exe hello.slg hello.exe`, then ` .\hello.exe`. Expected output: 42.

The native compiler and its generated programs do not need Python, a C compiler, Node, or LLVM as a language runtime. Test runners use Python or PowerShell for orchestration.

The two platform source trees are distinct qualified checkpoints. See [Linux qualification](v2/qualification/LINUX.json), [Windows qualification](v2/qualification/WINDOWS.json), and [known diagnostic limitations](v2/DIAGNOSTICS_ROADMAP.md).
The prior V1 documentation remains in the 1.0.2 tag; compatibility with every V1 module or editor extension is not claimed.
