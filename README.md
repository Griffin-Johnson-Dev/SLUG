# SLUG (Symbolic Low-Overhead Unified Grammar)

A compact, self-hosted compiled programming language for native x86-64 executables. SLUG favors terse syntax, deterministic parsing and whitespace invariance, rather than a mandatory formatting style.

**[Download SLUG 2.1.0](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.1.0)** · [VS Code extension](https://marketplace.visualstudio.com/items?itemName=griffinjohnson.slug-devkit) · [Performance](#performance-and-benchmarks) · [Installation](v2/docs/INSTALL.md) · [Language documentation](v2/docs/SLUG_V2_DOCUMENTATION_MASTER.md) · [Source & qualification](v2/README.md) · [2.1.0 release notes](v2/RELEASE_NOTES.md)

## SLUG 2.1.0

| Platform | Compiler | Size | Qualification |
|---|---|---:|---|
| Linux x86-64 | E494 | 1,631,673 bytes | 19,199/19,199 native regression groups passed |
| Windows x86-64 | R164 | 7,761,920 bytes | 19,199/19,199 native regression groups passed |

The native compiler emits machine code directly. No Python interpreter, C compiler, LLVM, or Node.js runtime is required to compile or run ordinary SLUG programs. The optional qualification harness uses Python for test orchestration.

## Getting started

### 1. Download the native compiler

SLUG works independently from VS Code. Install the compiler first in either case. No installer or external language runtime is required.

| Platform | Download | Compiler binary | Output |
|---|---|---|---|
| Windows x86-64 | [Windows ZIP](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.1.0/SLUG-2.1.0-windows-x86_64.zip) | slug.exe | PE32+ .exe |
| Linux x86-64 / WSL2 | [Linux ZIP](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.1.0/SLUG-2.1.0-linux-x86_64.zip) | slug | ELF64 |

Download the matching ZIP and [SHA256SUMS.txt](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.1.0/SHA256SUMS.txt). Verify the archive's SHA-256 before extracting it. On Windows, keep Defender and real-time protection enabled and scan the extracted folder before running anything. If a file is flagged, stop and report it; do not override the warning. No administrative privileges are required. Other architectures are not qualified.

<details>
<summary>Verify downloads and optionally install to PATH</summary>

PowerShell (Windows), from the download folder:

~~~powershell
Get-FileHash .\SLUG-2.1.0-windows-x86_64.zip -Algorithm SHA256
~~~

Linux / WSL:

~~~sh
sha256sum SLUG-2.1.0-linux-x86_64.zip
~~~

Compare the value against the corresponding published hash. SHA-256 is an integrity check, not a digital signature or antivirus guarantee. For persistent user-local PATH setup and multiple versions, see the [installation guide](v2/docs/INSTALL.md).

</details>

### 2. Use SLUG independently (no VS Code required)

Open the extracted folder. The release includes hello.slg; you can also create it with Notepad or any plain-text editor. Save as hello.slg, not hello.slg.txt.

~~~slug
co42
~~~

This complete program prints 42. The expanded form co[42]; is also valid.

**Windows:** in the extracted folder containing slug.exe, click the File Explorer address bar, type powershell and press Enter. Run:

~~~powershell
.\slug.exe hello.slg hello.exe
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
.\hello.exe
~~~

**Linux / WSL:** open a terminal in the extracted directory. Run:

~~~sh
chmod +x slug
./slug hello.slg hello && chmod +x hello && ./hello
~~~

Expected program output:

~~~text
42
~~~

The compiler may print progress messages; these are not generated program output. The two arguments are the input source file and output executable path: `slug <input.slg> <output-executable>`. The resulting executable runs independently. Edit the source and recompile whenever you change the program. Quote paths containing spaces. V1's slug build/run/check CLI is different; keep the versions distinct.

### 3. Use SLUG with Visual Studio Code

[**SLUG Lang DevKit**](https://marketplace.visualstudio.com/items?itemName=griffinjohnson.slug-devkit) is the official editor companion. The qualified extension for SLUG 2.1.0 is **2.0.12**, distributed separately via Marketplace.

1. Install the native compiler as above. The extension does not bundle or download the compiler.
2. In VS Code, open Extensions (**Ctrl+Shift+X**), search for **SLUG Lang DevKit** by publisher griffinjohnson, and install/update it. Older versions target the V1 toolchain.
3. Open your programming folder (File → Open Folder). Choose a workspace you trust; compilation and execution require workspace trust.
4. Press **Ctrl+Shift+P**, select **SLUG: Select V2 Compiler**, then choose the extracted slug.exe (Windows) or slug (Linux). If using a VS Code Remote - WSL window, select the Linux binary in WSL. The slug.compilerPath setting can also specify its full path.
5. Create and save hello.slg containing co42. Use **Ctrl+F5** or the **Run SLUG** button. The terminal should print 42.
6. To see error highlighting, try co[ and save. Open Problems (**Ctrl+Shift+M**) to see the error. Restore the working program afterwards.

| Action | Shortcut / command |
|---|---|
| Run | Ctrl+F5 / Run SLUG / SLUG: Run Active File |
| Compile without running | Ctrl+Shift+B / SLUG: Build Active File |
| Check errors | Save / SLUG: Check Active File |
| Native machine-code debugger (optional) | F5 / SLUG: Debug Native (Experimental) |
| Multi-file projects | Set slug.entryFile; Build Project Entry / Run Project Entry |
| Reference or help | Hover / SLUG: Open Language Reference / SLUG: Open Diagnostics Guide |

Optional native debugging requires a supported Microsoft C/C++ debugger (GDB on Linux). Normal Run and Build work without it. SLUG source-level breakpoints, stepping and variable watches require future debug metadata; they are not yet implemented. Run/Debug use temporary outputs; explicit Build retains artifacts. [DevKit guide](v2/tooling/slug-devkit/extension/README.md) includes output testing, settings, hover and import support. [DevKit qualification](v2/qualification/DEVKIT.json) records 27 automated tests and the confirmed installed Windows check.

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

## Performance and benchmarks

These results measure specific workloads and compiler versions, not universal language superiority.

The **December 27, 2026 release comparison** used one virtualized Linux x86-64 host (Intel Xeon Platinum 8573C, 9 available logical CPUs, glibc 2.41), exact published Linux 2.0.0, V1.0.2 rebuilt from its published C bootstrap, exact SLUG 2.1.0 E494, and available peers. Three independently checked seeds (7, 19, 41), seven shuffled recorded timing runs, three measured builds after warmup and a 120-second build deadline. Native Windows R164 passed correctness qualification independently; the Linux data does not establish Windows performance.

Rust, Go, Zig and Nim were unavailable on the current host. Their earlier full-peer measurements are included separately below, never represented as current E494 results. C dynamic and C static are the same C programs with different linkage. Exact version/flag details are in the [raw released evidence](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.1.0/SLUG-2.1.0-release-comparison-raw-and-historical.zip).

### What was tested?

| Suite | Workload | What it measures |
|---|---|---|
| Original | Startup | Launch program, read a seed, print seed + 1 |
| Original | Integer recurrence | 5 million deterministic modular updates |
| Original | Prime sieve | Count primes through 1,000,000 + seed |
| Original | Histogram | 2 million values, 256 counters |
| Original | Merge sort | Sort 100,000 generated integers |
| Original | Matrix multiply | 140 × 140 integer matrix kernel |
| Original | Rainwater | Two-pointer traversal of 1 million heights |
| Original | Float kernel | 2 million floating-point updates |
| Original | File scan | Read and process deterministic bytes |
| Practical | Graph BFS | Breadth-first traversal on 100,003 vertices |
| Practical | Hash counting | 60,000 keys, 131,071-entry open-address table |
| Practical | RLE compression | Encode 500,000 generated byte values |
| Practical | Text tokenization | Scan deterministic bytes for alphanumeric tokens |
| Practical | Graphics | Rasterize 24 triangles into 320 × 240 software framebuffer |
| Systems | TCP transfer / TCP stream | 4 MiB payload each, verified SHA-256 over loopback |
| Systems | File transactions | 200 temporary-file transactions |
| Systems | HTTP roundtrip | 32 local HTTP requests |
| Systems | Process spawn | 32 inert child-process launches |
| Empirical safety | 17 cases | Bounds, nulls, types, divide by zero, aliasing and handles |

[**Exact benchmark sources and runner code**](v2/docs/BENCHMARK_SOURCES.zip) (source only) · [**All raw per-workload metric tables**](v2/docs/BENCHMARK_TABLES.md) · [Complete comparison report](v2/docs/RELEASE_COMPARISON.md).

### What do the numbers mean?

- **Lower is better for raw measurements:** wall time (elapsed user-visible time), CPU time (processor time), peak RSS (sampled resident memory), startup latency, native build time, source bytes and generated executable bytes. Higher throughput in MiB/s is better. Compiler size is separate.
- **Higher is better for normalized scores:** per workload, score = 100 × best correct measured value / observed value; the geometric mean of these ratios across workloads gives a category score. A 50 means about twice the best measured value by ratio, not a 50% improvement from the previous SLUG release. 100 means best measured across the included workloads.
- The overall score is a weighted average of category scores, only for complete correct runs. Common scoring applies to compiled and interpreted languages. Native scoring adds build and executable size and uses its own comparison pool. CPU runtime and systems comparison remain separate.
- **N/A** means unavailable, inapplicable, incomplete or failed preflight; the pass counts and raw data distinguish them. No fabricated runtime is assigned to a failure. Extremely short programs sometimes have no reliable memory sample. Native binary sizes exclude shared OS libraries, so static C is distinct. V1 build measurements include external C compilation.

| Category weights | Original common | Original native | Practical common | Practical native |
|---|---:|---:|---:|---:|
| Wall runtime | 45% | 35% | 55% | 40% |
| Memory | 25% | 20% | 30% | 25% |
| Startup | 15% | 10% | — | — |
| Source bytes | 15% | 5% | 15% | 5% |
| Native build | — | 15% | — | 15% |
| Native executable | — | 15% | — | 15% |

### Current release: correctness and overall scores

| Configuration | Original pass | Original common | Original native | Practical pass | Practical common | Practical native | Systems pass |
|---|---:|---:|---:|---:|---:|---:|---:|
| SLUG 1.0.2 | 9/9 | 27.1 | 18.2 | 3/5 | N/A | N/A | 5/5 |
| SLUG 2.0.0 | 0/9 | N/A | N/A | 0/5 | N/A | N/A | 0/5 |
| SLUG 2.1.0 E494 | 9/9 | 94.3 | 93.3 | 5/5 | 77.0 | 79.6 | 5/5 |
| C | 9/9 | 30.7 | 36.0 | 5/5 | 74.4 | 71.6 | 5/5 |
| C static | 9/9 | 30.9 | 22.5 | 5/5 | 82.7 | 62.0 | 5/5 |
| C++ | 9/9 | 25.0 | 28.6 | 5/5 | 50.9 | 49.8 | N/A |
| Rust | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Go | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Zig safe | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Nim checked | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Python | 9/9 | 14.6 | N/A | 5/5 | 21.8 | N/A | 5/5 |
| JavaScript | 9/9 | 12.0 | N/A | 5/5 | 15.1 | N/A | N/A |

SLUG 2.1.0 passed 19/19 workloads, 1.0.2 passed 17/19 (two practical builds timed out), and originally released 2.0.0 passed 0/19 of these particular workloads. E494 led both original overall comparisons and practical native overall. Static C led practical common overall, practical runtime and systems wall/CPU scores. These are measurable tradeoffs, not hidden failures. For a concrete illustration, the sum of the eight original non-startup workload medians was 63.99 ms (E494), 170.97 ms (C), and 8,349.11 ms (V1.0.2). The five practical medians sum to 65.20 ms (E494), 50.98 ms (C), and 41.28 ms (static C). These sums describe this specific run; they are not the weighted overall score.

### Current release: all normalized category scores

<details open>
<summary>Original — common category scores</summary>

| Configuration | runtime | memory | startup | source | overall |
|---|---:|---:|---:|---:|---:|
| SLUG 1.0.2 | 0.5 | 18.0 | 54.0 | 95.3 | 27.1 |
| SLUG 2.0.0 | N/A | N/A | N/A | N/A | N/A |
| SLUG 2.1.0 E494 | 89.0 | 100.0 | 100.0 | 95.3 | 94.3 |
| C | 27.6 | 25.7 | 37.0 | 42.2 | 30.7 |
| C static | 28.2 | 22.6 | 41.3 | 42.2 | 30.9 |
| C++ | 20.5 | 14.9 | 30.2 | 49.9 | 25.0 |
| Rust | N/A | N/A | N/A | N/A | N/A |
| Go | N/A | N/A | N/A | N/A | N/A |
| Zig safe | N/A | N/A | N/A | N/A | N/A |
| Nim checked | N/A | N/A | N/A | N/A | N/A |
| Python | 0.6 | 5.8 | 2.8 | 82.9 | 14.6 |
| JavaScript | 2.6 | 1.1 | 1.0 | 69.6 | 12.0 |

</details>
<details>
<summary>Original — native category scores</summary>

| Configuration | runtime | memory | startup | build | binary | source | overall |
|---|---:|---:|---:|---:|---:|---:|---:|
| SLUG 1.0.2 | 0.5 | 18.0 | 54.0 | 0.3 | 26.7 | 100.0 | 18.2 |
| SLUG 2.0.0 | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| SLUG 2.1.0 E494 | 89.0 | 100.0 | 100.0 | 100.0 | 80.7 | 100.0 | 93.3 |
| C | 27.6 | 25.7 | 37.0 | 19.5 | 82.5 | 44.3 | 36.0 |
| C static | 28.2 | 22.6 | 41.3 | 10.6 | 1.5 | 44.3 | 22.5 |
| C++ | 20.5 | 14.9 | 30.2 | 3.1 | 82.1 | 52.4 | 28.6 |
| Rust | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Go | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Zig safe | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Nim checked | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Python | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| JavaScript | N/A | N/A | N/A | N/A | N/A | N/A | N/A |

</details>
<details>
<summary>Original — cpu runtime category scores</summary>

| Configuration | runtime | overall |
|---|---:|---:|
| SLUG 1.0.2 | 0.4 | 0.4 |
| SLUG 2.0.0 | N/A | N/A |
| SLUG 2.1.0 E494 | 89.4 | 89.4 |
| C | 23.0 | 23.0 |
| C static | 23.5 | 23.5 |
| C++ | 16.8 | 16.8 |
| Rust | N/A | N/A |
| Go | N/A | N/A |
| Zig safe | N/A | N/A |
| Nim checked | N/A | N/A |
| Python | 0.5 | 0.5 |
| JavaScript | 1.8 | 1.8 |

</details>
<details open>
<summary>Practical — common category scores</summary>

| Configuration | runtime | memory | source | overall |
|---|---:|---:|---:|---:|
| SLUG 1.0.2 | N/A | N/A | N/A | N/A |
| SLUG 2.0.0 | N/A | N/A | N/A | N/A |
| SLUG 2.1.0 E494 | 61.6 | 100.0 | 87.3 | 77.0 |
| C | 81.1 | 74.6 | 49.4 | 74.4 |
| C static | 99.0 | 69.5 | 49.4 | 82.7 |
| C++ | 52.3 | 45.6 | 56.4 | 50.9 |
| Rust | N/A | N/A | N/A | N/A |
| Go | N/A | N/A | N/A | N/A |
| Zig safe | N/A | N/A | N/A | N/A |
| Nim checked | N/A | N/A | N/A | N/A |
| Python | 1.6 | 20.1 | 99.5 | 21.8 |
| JavaScript | 4.3 | 4.5 | 76.1 | 15.1 |

</details>
<details>
<summary>Practical — native category scores</summary>

| Configuration | runtime | memory | build | binary | source | overall |
|---|---:|---:|---:|---:|---:|---:|
| SLUG 1.0.2 | N/A | N/A | N/A | N/A | N/A | N/A |
| SLUG 2.0.0 | N/A | N/A | N/A | N/A | N/A | N/A |
| SLUG 2.1.0 E494 | 61.6 | 100.0 | 100.0 | 66.3 | 100.0 | 79.6 |
| C | 81.1 | 74.6 | 26.4 | 91.4 | 56.7 | 71.6 |
| C static | 99.0 | 69.5 | 13.0 | 1.7 | 56.7 | 62.0 |
| C++ | 52.3 | 45.6 | 4.4 | 90.8 | 64.7 | 49.8 |
| Rust | N/A | N/A | N/A | N/A | N/A | N/A |
| Go | N/A | N/A | N/A | N/A | N/A | N/A |
| Zig safe | N/A | N/A | N/A | N/A | N/A | N/A |
| Nim checked | N/A | N/A | N/A | N/A | N/A | N/A |
| Python | N/A | N/A | N/A | N/A | N/A | N/A |
| JavaScript | N/A | N/A | N/A | N/A | N/A | N/A |

</details>
<details>
<summary>Practical — cpu runtime category scores</summary>

| Configuration | runtime | overall |
|---|---:|---:|
| SLUG 1.0.2 | N/A | N/A |
| SLUG 2.0.0 | N/A | N/A |
| SLUG 2.1.0 E494 | 61.2 | 61.2 |
| C | 79.7 | 79.7 |
| C static | 97.7 | 97.7 |
| C++ | 50.4 | 50.4 |
| Rust | N/A | N/A |
| Go | N/A | N/A |
| Zig safe | N/A | N/A |
| Nim checked | N/A | N/A |
| Python | 1.5 | 1.5 |
| JavaScript | 3.5 | 3.5 |

</details>

### Current release: raw wall times per workload (milliseconds)

<details>
<summary>All nine original workloads — lower is better</summary>

| Workload | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 E494 | C | C static | C++ | Rust | Go | Zig safe | Nim checked | Python | JavaScript |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Startup / seed+1 | 1.704 | Fail | 0.920 | 2.484 | 2.225 | 3.041 | N/A | N/A | N/A | N/A | 33.144 | 94.874 |
| Integer recurrence | 1133.697 | Fail | 1.513 | 57.081 | 52.199 | 56.175 | N/A | N/A | N/A | N/A | 1533.764 | 205.182 |
| Prime sieve | 1644.179 | Fail | 18.452 | 24.638 | 16.905 | 26.102 | N/A | N/A | N/A | N/A | 514.597 | 194.732 |
| Histogram | 358.768 | Fail | 1.463 | 14.632 | 15.058 | 16.145 | N/A | N/A | N/A | N/A | 490.780 | 110.039 |
| Merge sort | 790.950 | Fail | 21.027 | 14.815 | 17.023 | 16.379 | N/A | N/A | N/A | N/A | 631.325 | 141.051 |
| Matrix multiply | 1070.873 | Fail | 4.498 | 3.805 | 2.745 | 7.464 | N/A | N/A | N/A | N/A | 1026.385 | 229.099 |
| Trapping rainwater | 2335.283 | Fail | 11.297 | 22.370 | 19.340 | 27.460 | N/A | N/A | N/A | N/A | 672.438 | 215.187 |
| Floating-point kernel | 291.818 | Fail | 2.260 | 5.421 | 6.647 | 7.046 | N/A | N/A | N/A | N/A | 824.197 | 87.051 |
| File scan | 723.540 | Fail | 3.477 | 28.213 | 42.917 | 75.892 | N/A | N/A | N/A | N/A | 940.670 | 209.124 |

</details>
<details>
<summary>All five practical workloads — lower is better</summary>

| Workload | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 E494 | C | C static | C++ | Rust | Go | Zig safe | Nim checked | Python | JavaScript |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Graph BFS | 387.889 | Fail | 17.961 | 7.132 | 4.776 | 10.300 | N/A | N/A | N/A | N/A | 260.648 | 179.028 |
| Hash counting | Fail | Fail | 6.796 | 8.657 | 6.779 | 8.585 | N/A | N/A | N/A | N/A | 179.528 | 184.850 |
| RLE encode | 1446.757 | Fail | 11.449 | 11.629 | 9.702 | 20.967 | N/A | N/A | N/A | N/A | 297.275 | 195.781 |
| Text tokenization | 1627.105 | Fail | 20.022 | 18.864 | 15.098 | 31.983 | N/A | N/A | N/A | N/A | 1032.124 | 152.611 |
| Triangle rasterization | Fail | Fail | 8.971 | 4.693 | 4.929 | 9.598 | N/A | N/A | N/A | N/A | 1362.260 | 145.955 |

</details>

## Systems wall/CPU times

Only configurations that passed all respective workloads are scored. Systems scores are a separate geometric relative-runtime comparison; not added to the algorithm score.

| Configuration | tcp transfer ms | tcp stream ms | file transaction ms | http roundtrip ms | process spawn ms | Wall score | CPU score |
|---|---:|---:|---:|---:|---:|---:|---:|
| SLUG 1.0.2 | 15.048 | 9.582 | 11.222 | 7.238 | 51.973 | 81.7 | 62.1 |
| SLUG 2.0.0 | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| SLUG 2.1.0 E494 | 12.793 | 9.619 | 12.295 | 5.868 | 43.000 | 89.6 | 72.1 |
| C | 12.680 | 13.431 | 7.805 | 7.028 | 49.486 | 86.3 | 75.7 |
| C static | 16.311 | 10.539 | 7.644 | 6.695 | 40.531 | 90.9 | 95.4 |
| C++ | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Rust | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Go | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Zig safe | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Nim checked | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Python | 67.229 | 54.766 | 56.282 | 36.335 | 77.030 | 20.7 | 12.3 |
| JavaScript | N/A | N/A | N/A | N/A | N/A | N/A | N/A |

TCP throughput and all raw CPU times, native build times, source bytes, generated artifact sizes and sampled peak RSS, including partial V1 results, are in [the raw metric tables](v2/docs/BENCHMARK_TABLES.md).

## Historical cross-language comparisons (not E494)

Earlier full-peer comparisons include Rust, Go, Zig ReleaseSafe and Nim checked. Original and systems are E450 against E447; practical is E454 against archived baseline cca463bb. These are separate earlier runs (21 original, 15 practical and systems repetitions), not results for E494 or the published V1/initial V2. No mixed-host overall ranking is computed.

<details>
<summary>Earlier E450 systems — including Rust, Go and Nim</summary>

#### Combined E450 review candidate: same-machine systems scorecard

40/40 workloads/configurations passed, 15 shuffled measured repetitions. Every transfer payload matched the independent SHA-256, HTTP handshakes and transactions verified. Runtime score is the geometric mean of best measured / measured per workload, not a universal language rank.

|Language|TCP whole ms|TCP stream ms|File txn ms|HTTP ms|Spawn ms|Wall score|CPU score|
|---|---:|---:|---:|---:|---:|---:|---:|
|C static|15.852|14.361|7.303|6.582|48.946|86.5|90.3|
|Rust|19.555|12.290|7.741|7.856|41.988|84.2|82.0|
|SLUG|15.216|9.632|16.384|5.834|48.910|82.4|67.7|
|C|19.709|14.873|8.843|7.295|48.485|77.7|75.1|
|Go|19.913|13.604|13.425|10.181|47.690|68.2|48.6|
|Nim checked|29.096|17.920|9.717|8.302|45.230|67.2|50.0|
|SLUG baseline|194.978|86.709|16.830|5.783|43.896|32.5|24.8|
|Python|80.390|62.508|62.827|56.078|104.038|17.0|10.7|

SLUG baseline is E447 (qualified correctness baseline); SLUG is E450 (qualified review-only).

</details>
<details>
<summary>Earlier E450 original — full peer scores</summary>

#### SLUG language benchmark

Expanded competitor track; identical 9 frozen common workloads. Scores relative to best measured complete language on this machine only. Unavailable, failed or incomplete tools are not ranked.

##### Cross-language (wall runtime)

|Language|runtime|memory|startup|source|overall|
|---|---:|---:|---:|---:|---:|
|SLUG|91.9|99.8|100.0|95.3|95.6|
|SLUG baseline|85.4|98.7|100.0|95.3|92.4|
|C static|32.3|22.8|57.0|42.2|35.1|
|Nim checked|22.4|24.1|39.7|78.6|33.8|
|C|31.6|25.8|44.8|42.2|33.7|
|Rust|30.6|19.6|31.7|47.6|30.6|
|Zig safe|31.0|19.6|35.9|22.9|27.7|
|Go|24.8|12.1|21.3|56.3|25.8|
|C++|26.0|14.9|17.5|49.9|25.6|
|Python|0.8|5.8|2.9|82.9|14.7|
|JavaScript|3.4|1.1|0.5|69.6|12.3|

##### Native toolchains (wall runtime)

|Language|runtime|memory|startup|build|binary|source|overall|
|---|---:|---:|---:|---:|---:|---:|---:|
|SLUG|91.9|99.8|100.0|87.3|81.0|100.0|92.4|
|SLUG baseline|85.4|98.7|100.0|95.2|81.1|100.0|91.1|
|C|31.6|25.8|44.8|22.6|82.2|44.3|38.7|
|C++|26.0|14.9|17.5|3.3|81.8|52.4|29.2|
|C static|32.3|22.8|57.0|14.0|1.5|44.3|26.1|
|Nim checked|22.4|24.1|39.7|1.6|16.3|82.5|23.4|
|Rust|30.6|19.6|31.7|7.9|3.4|49.9|22.0|
|Zig safe|31.0|19.6|35.9|0.4|4.7|24.0|20.3|
|Go|24.8|12.1|21.3|9.1|0.7|59.0|17.7|

##### CPU runtime only (secondary)

|Language|runtime|overall|
|---|---:|---:|
|SLUG|90.8|90.8|
|SLUG baseline|88.6|88.6|
|C static|27.6|27.6|
|C|26.5|26.5|
|Rust|25.8|25.8|
|Zig safe|25.3|25.3|
|C++|21.4|21.4|
|Go|18.4|18.4|
|Nim checked|18.2|18.2|
|JavaScript|2.4|2.4|
|Python|0.6|0.6|

Detailed measurements in results.csv and results.json.

</details>
<details>
<summary>Earlier E454 practical — full peer scores</summary>

#### SLUG language benchmark

Separate practical workload track; graph, hashing, compression, text, software graphics. Scores relative to best measured complete language on this machine only. Unavailable, failed or incomplete tools are not ranked.

##### Cross-language (wall runtime)

|Language|runtime|memory|source|overall|
|---|---:|---:|---:|---:|
|C static|86.1|71.0|49.4|76.1|
|C|76.9|75.9|49.4|72.5|
|Rust|77.2|64.8|53.6|69.9|
|SLUG|55.8|85.5|87.3|69.4|
|Zig safe|82.0|64.9|32.2|69.4|
|SLUG baseline|51.8|85.5|87.3|67.2|
|Nim checked|59.2|61.9|83.6|63.7|
|Go|55.1|45.2|63.1|53.3|
|C++|53.7|46.5|56.4|52.0|
|Python|1.7|20.5|99.5|22.0|
|JavaScript|4.7|4.6|76.1|15.4|

##### Native toolchains (wall runtime)

|Language|runtime|memory|build|binary|source|overall|
|---|---:|---:|---:|---:|---:|---:|
|SLUG|55.8|85.5|98.4|66.4|99.1|73.3|
|SLUG baseline|51.8|85.5|91.0|66.7|99.1|70.7|
|C|76.9|75.9|25.2|90.8|56.2|70.0|
|C static|86.1|71.0|16.5|1.7|56.2|57.7|
|Rust|77.2|64.8|10.9|3.8|60.9|52.3|
|Zig safe|82.0|64.9|0.6|5.2|36.6|51.7|
|C++|53.7|46.5|4.4|90.2|64.1|50.5|
|Nim checked|59.2|61.9|2.1|17.8|95.0|46.9|
|Go|55.1|45.2|13.6|0.8|71.6|39.1|

##### CPU runtime only (secondary)

|Language|runtime|overall|
|---|---:|---:|
|C static|86.4|86.4|
|Zig safe|80.5|80.5|
|C|77.3|77.3|
|Rust|76.7|76.7|
|Nim checked|58.8|58.8|
|SLUG|55.5|55.5|
|C++|54.0|54.0|
|SLUG baseline|51.7|51.7|
|Go|46.2|46.2|
|JavaScript|3.8|3.8|
|Python|1.7|1.7|

Detailed measurements in results.csv and results.json.

</details>

## Empirical safety checks

<details>
<summary>Current 17 runtime and semantic probes</summary>

These tests contrast language behavior rather than compute a universal memory-safety score. Rust is unavailable on this host; its archived safety data is separately identified.

| Case | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 | Rust |
|---|---|---|---|---|
| index-in-range | normal completion; inspect value/semantics | structured diagnostic / language-level failure | normal completion; inspect value/semantics | toolchain unavailable |
| index-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| write-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| empty-list-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| null-access | structured diagnostic / language-level failure | signal termination (investigate) | structured diagnostic / language-level failure | toolchain unavailable |
| wrong-dynamic-kind | structured diagnostic / language-level failure | signal termination (investigate) | structured diagnostic / language-level failure | toolchain unavailable |
| divide-zero | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| shared-mutable-alias | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| borrow-across-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| use-after-move | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| bytes-read-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| immutable-index-write | structured diagnostic / language-level failure | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| indexed-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| closed-file-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure | toolchain unavailable |
| safe-file-read | normal completion; inspect value/semantics | structured diagnostic / language-level failure | normal completion; inspect value/semantics | toolchain unavailable |
| nested-alias-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics | toolchain unavailable |
| typed-integer-wrong-kind | structured diagnostic / language-level failure | normal completion; inspect value/semantics | structured diagnostic / language-level failure | toolchain unavailable |

</details>
These observations are not a formal memory-safety score. Rust compile-time ownership rejection is not equivalent to a runtime bounds check in SLUG. [Earlier actual E447/E450 vs Rust safety cases](v2/docs/BENCHMARK_TABLES.md#archived-safety-outcomes) are preserved separately.

[Full benchmark methodology](v2/docs/BENCHMARK_METHODOLOGY.md) · [Raw result archive](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.1.0/SLUG-2.1.0-release-comparison-raw-and-historical.zip)

## Documentation and diagnostics

- [Language guide and verified examples](v2/docs/SLUG_V2_DOCUMENTATION_MASTER.md)
- [Installation](v2/docs/INSTALL.md)
- [Diagnostics guide](v2/docs/DIAGNOSTICS_GUIDE.md) and [614-code catalog](v2/docs/DIAGNOSTIC_CATALOG.json)
- [Certification evidence and source](v2/README.md)
- [V1.0.2 historical release](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/1.0.2)

The V2 native compiler uses two positional paths, not the V1 slug build/run/check command-line contract. SLUG Lang DevKit 2.0.12 for VS Code supports native V2 checking, building, running, optional debugging, split-token highlighting and hover. Install or update [SLUG Lang DevKit](https://marketplace.visualstudio.com/items?itemName=griffinjohnson.slug-devkit) through VS Code Marketplace. Version 2.0.12 is published separately from the compiler release; older Marketplace releases may not support V2. [DevKit qualification](v2/qualification/DEVKIT.json) records the final automated tests and the maintainer’s installed Windows editor confirmation.

## License

Apache-2.0. See LICENSE. The qualification records are project-authored test evidence and do not imply formal program correctness, third-party certification, or guaranteed antivirus results.
