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

**SLUG 2.1.0 passed all 19 benchmark workloads.** It led the original algorithm suite and the practical native-toolchain overall comparison on the final measured host. It also substantially improves on SLUG 1.0.2 and the initial 2.0.0 release.

| Current E494 result | Score / measurement | Position among eligible measured configurations |
|---|---:|---|
| Original algorithms, common overall | **94.3/100** | 1st of 7 |
| Original algorithms, native overall | **93.3/100** | 1st of 5 |
| Practical, common overall | **77.0/100** | 2nd of 6 |
| Practical, native overall | **79.6/100** | 1st of 4 |
| Systems, elapsed-time score | **89.6/100** | 2nd of 5 |
| Correctness preflights | **19/19** | All passed |

The eight non-startup original-workload medians total 63.99 ms for SLUG 2.1.0 and 170.97 ms for C (2.67× faster in this aggregate). Practical workloads still expose genuine performance gaps: graph traversal, text tokenization and software rasterization trail the fastest tested C configuration. Static C leads the practical common and systems elapsed-time scores. These results describe specific workloads and configurations, not universal language superiority or a complete ranking of all languages.

The **December 27, 2026 release comparison** used one virtualized Linux x86-64 host (Intel Xeon Platinum 8573C, 9 available logical CPUs, glibc 2.41), exact published Linux 2.0.0, V1.0.2 rebuilt from its published C bootstrap, exact SLUG 2.1.0 E494, and available peers. Three independently checked seeds (7, 19, 41), seven shuffled recorded timing runs, three measured builds after warmup and a 120-second build deadline. Native Windows R164 passed correctness qualification independently; the Linux data does not establish Windows performance.

**Coverage:** the release run includes C, C static, C++, Python, JavaScript and all three published SLUG versions. Rust, Go, Zig and Nim were measured in earlier development runs, but their working toolchains were unavailable for the final matched run. Their archived results are available in the appendix; they are neither zeros nor failures and do not participate in current rankings. C dynamic and C static are the same C programs with different linkage. Exact version/flag details are in the [raw released evidence](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.1.0/SLUG-2.1.0-release-comparison-raw-and-historical.zip).

### What was tested?

| Suite | Workload | What it measures |
| --- | --- | --- |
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
- **Not scored** means a complete correct result is not available for that suite. A dash means the category is inapplicable or no valid measurement exists; a failed workload is explicitly labeled Fail. Unmeasured peer toolchains are listed once above, not as rows of zero or N/A. No fabricated runtime is assigned to a failure. Extremely short programs sometimes have no reliable memory sample. Native binary sizes exclude shared OS libraries, so static C is distinct. V1 build measurements include external C compilation.

| Category weights | Original common | Original native | Practical common | Practical native |
|---|---:|---:|---:|---:|
| Wall runtime | 45% | 35% | 55% | 40% |
| Memory | 25% | 20% | 30% | 25% |
| Startup | 15% | 10% | — | — |
| Source bytes | 15% | 5% | 15% | 5% |
| Native build | — | 15% | — | 15% |
| Native executable | — | 15% | — | 15% |

### Current release: version and peer comparison (December 27, 2026)

| Configuration | Original pass | Original common | Original native | Practical pass | Practical common | Practical native | Systems pass |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SLUG 1.0.2 | 9/9 | 27.1 | 18.2 | 3/5 | Not scored | Not scored | 5/5 |
| SLUG 2.0.0 | 0/9 | Not scored | Not scored | 0/5 | Not scored | Not scored | 0/5 |
| SLUG 2.1.0 E494 | 9/9 | 94.3 | 93.3 | 5/5 | 77.0 | 79.6 | 5/5 |
| C | 9/9 | 30.7 | 36.0 | 5/5 | 74.4 | 71.6 | 5/5 |
| C static | 9/9 | 30.9 | 22.5 | 5/5 | 82.7 | 62.0 | 5/5 |
| C++ | 9/9 | 25.0 | 28.6 | 5/5 | 50.9 | 49.8 | Not tested |
| Python | 9/9 | 14.6 | — | 5/5 | 21.8 | — | 5/5 |
| JavaScript | 9/9 | 12.0 | — | 5/5 | 15.1 | — | Not tested |

SLUG 1.0.2 passed 17/19 workloads (two practical builds timed out); originally released 2.0.0 passed 0/19 of these specific workloads due to compiler defects, not measured slowness. Those version results remain visible for regression transparency. The eight non-startup original medians total 8,349.11 ms for V1.0.2. The five practical medians total 65.20 ms (E494), 50.98 ms (C), and 41.28 ms (static C). Sums are descriptive, not weighted scores.

### Current release: all normalized category scores

<details>
<summary>Original — common category scores</summary>

| Configuration | runtime | memory | startup | source | overall |
| --- | ---: | ---: | ---: | ---: | ---: |
| SLUG 1.0.2 | 0.5 | 18.0 | 54.0 | 95.3 | 27.1 |
| SLUG 2.1.0 E494 | 89.0 | 100.0 | 100.0 | 95.3 | 94.3 |
| C | 27.6 | 25.7 | 37.0 | 42.2 | 30.7 |
| C static | 28.2 | 22.6 | 41.3 | 42.2 | 30.9 |
| C++ | 20.5 | 14.9 | 30.2 | 49.9 | 25.0 |
| Python | 0.6 | 5.8 | 2.8 | 82.9 | 14.6 |
| JavaScript | 2.6 | 1.1 | 1.0 | 69.6 | 12.0 |

</details>
<details>
<summary>Original — native category scores</summary>

| Configuration | runtime | memory | startup | build | binary | source | overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SLUG 1.0.2 | 0.5 | 18.0 | 54.0 | 0.3 | 26.7 | 100.0 | 18.2 |
| SLUG 2.1.0 E494 | 89.0 | 100.0 | 100.0 | 100.0 | 80.7 | 100.0 | 93.3 |
| C | 27.6 | 25.7 | 37.0 | 19.5 | 82.5 | 44.3 | 36.0 |
| C static | 28.2 | 22.6 | 41.3 | 10.6 | 1.5 | 44.3 | 22.5 |
| C++ | 20.5 | 14.9 | 30.2 | 3.1 | 82.1 | 52.4 | 28.6 |

</details>
<details>
<summary>Original — cpu runtime category scores</summary>

| Configuration | runtime | overall |
| --- | ---: | ---: |
| SLUG 1.0.2 | 0.4 | 0.4 |
| SLUG 2.1.0 E494 | 89.4 | 89.4 |
| C | 23.0 | 23.0 |
| C static | 23.5 | 23.5 |
| C++ | 16.8 | 16.8 |
| Python | 0.5 | 0.5 |
| JavaScript | 1.8 | 1.8 |

</details>
<details>
<summary>Practical — common category scores</summary>

| Configuration | runtime | memory | source | overall |
| --- | ---: | ---: | ---: | ---: |
| SLUG 2.1.0 E494 | 61.6 | 100.0 | 87.3 | 77.0 |
| C | 81.1 | 74.6 | 49.4 | 74.4 |
| C static | 99.0 | 69.5 | 49.4 | 82.7 |
| C++ | 52.3 | 45.6 | 56.4 | 50.9 |
| Python | 1.6 | 20.1 | 99.5 | 21.8 |
| JavaScript | 4.3 | 4.5 | 76.1 | 15.1 |

</details>
<details>
<summary>Practical — native category scores</summary>

| Configuration | runtime | memory | build | binary | source | overall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SLUG 2.1.0 E494 | 61.6 | 100.0 | 100.0 | 66.3 | 100.0 | 79.6 |
| C | 81.1 | 74.6 | 26.4 | 91.4 | 56.7 | 71.6 |
| C static | 99.0 | 69.5 | 13.0 | 1.7 | 56.7 | 62.0 |
| C++ | 52.3 | 45.6 | 4.4 | 90.8 | 64.7 | 49.8 |

</details>
<details>
<summary>Practical — cpu runtime category scores</summary>

| Configuration | runtime | overall |
| --- | ---: | ---: |
| SLUG 2.1.0 E494 | 61.2 | 61.2 |
| C | 79.7 | 79.7 |
| C static | 97.7 | 97.7 |
| C++ | 50.4 | 50.4 |
| Python | 1.5 | 1.5 |
| JavaScript | 3.5 | 3.5 |

</details>

### Current release: raw wall times per workload (milliseconds)

<details>
<summary>All nine original workloads — lower is better</summary>

| Workload | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 E494 | C | C static | C++ | Python | JavaScript |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Startup / seed+1 | 1.704 | Fail | 0.920 | 2.484 | 2.225 | 3.041 | 33.144 | 94.874 |
| Integer recurrence | 1133.697 | Fail | 1.513 | 57.081 | 52.199 | 56.175 | 1533.764 | 205.182 |
| Prime sieve | 1644.179 | Fail | 18.452 | 24.638 | 16.905 | 26.102 | 514.597 | 194.732 |
| Histogram | 358.768 | Fail | 1.463 | 14.632 | 15.058 | 16.145 | 490.780 | 110.039 |
| Merge sort | 790.950 | Fail | 21.027 | 14.815 | 17.023 | 16.379 | 631.325 | 141.051 |
| Matrix multiply | 1070.873 | Fail | 4.498 | 3.805 | 2.745 | 7.464 | 1026.385 | 229.099 |
| Trapping rainwater | 2335.283 | Fail | 11.297 | 22.370 | 19.340 | 27.460 | 672.438 | 215.187 |
| Floating-point kernel | 291.818 | Fail | 2.260 | 5.421 | 6.647 | 7.046 | 824.197 | 87.051 |
| File scan | 723.540 | Fail | 3.477 | 28.213 | 42.917 | 75.892 | 940.670 | 209.124 |

</details>
<details>
<summary>All five practical workloads — lower is better</summary>

| Workload | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 E494 | C | C static | C++ | Python | JavaScript |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Graph BFS | 387.889 | Fail | 17.961 | 7.132 | 4.776 | 10.300 | 260.648 | 179.028 |
| Hash counting | Fail | Fail | 6.796 | 8.657 | 6.779 | 8.585 | 179.528 | 184.850 |
| RLE encode | 1446.757 | Fail | 11.449 | 11.629 | 9.702 | 20.967 | 297.275 | 195.781 |
| Text tokenization | 1627.105 | Fail | 20.022 | 18.864 | 15.098 | 31.983 | 1032.124 | 152.611 |
| Triangle rasterization | Fail | Fail | 8.971 | 4.693 | 4.929 | 9.598 | 1362.260 | 145.955 |

</details>

## Systems wall/CPU times

Only configurations that passed all five systems workloads are scored. Systems scores are a separate geometric relative-runtime comparison; not added to the algorithm score. C++ and JavaScript have no equivalent systems fixture in this suite; the initial SLUG 2.0.0 failed preflight.

| Configuration | tcp transfer ms | tcp stream ms | file transaction ms | http roundtrip ms | process spawn ms | Wall score | CPU score |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SLUG 1.0.2 | 15.048 | 9.582 | 11.222 | 7.238 | 51.973 | 81.7 | 62.1 |
| SLUG 2.1.0 E494 | 12.793 | 9.619 | 12.295 | 5.868 | 43.000 | 89.6 | 72.1 |
| C | 12.680 | 13.431 | 7.805 | 7.028 | 49.486 | 86.3 | 75.7 |
| C static | 16.311 | 10.539 | 7.644 | 6.695 | 40.531 | 90.9 | 95.4 |
| Python | 67.229 | 54.766 | 56.282 | 36.335 | 77.030 | 20.7 | 12.3 |

TCP throughput and all raw CPU times, native build times, source bytes, generated artifact sizes and sampled peak RSS, including partial V1 results, are in [the raw metric tables](v2/docs/BENCHMARK_TABLES.md).

### Earlier development evidence

Historical comparisons included Rust, Go, Zig ReleaseSafe and Nim checked. They are preserved in the [historical candidate scorecards](v2/docs/BENCHMARK_TABLES.md#historical-candidate-scorecards-not-slug-210), alongside the underlying raw measurements. Those scores are not results for SLUG 2.1.0. A repeat of the complete peer suite against E494 is needed for a current ranking against all languages.

## Empirical safety checks

<details>
<summary>Current 17 runtime and semantic probes</summary>

These tests contrast language behavior rather than compute a universal memory-safety score. The latest run measures the three published SLUG versions. Archived Rust safety results are linked below; they do not establish current Rust-versus-E494 equivalence.

| Case | SLUG 1.0.2 | SLUG 2.0.0 | SLUG 2.1.0 |
| --- | --- | --- | --- |
| index-in-range | normal completion; inspect value/semantics | structured diagnostic / language-level failure | normal completion; inspect value/semantics |
| index-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| write-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| empty-list-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| null-access | structured diagnostic / language-level failure | signal termination (investigate) | structured diagnostic / language-level failure |
| wrong-dynamic-kind | structured diagnostic / language-level failure | signal termination (investigate) | structured diagnostic / language-level failure |
| divide-zero | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| shared-mutable-alias | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| borrow-across-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| use-after-move | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| bytes-read-past-end | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| immutable-index-write | structured diagnostic / language-level failure | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| indexed-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| closed-file-read | structured diagnostic / language-level failure | structured diagnostic / language-level failure | structured diagnostic / language-level failure |
| safe-file-read | normal completion; inspect value/semantics | structured diagnostic / language-level failure | normal completion; inspect value/semantics |
| nested-alias-after-growth | normal completion; inspect value/semantics | normal completion; inspect value/semantics | normal completion; inspect value/semantics |
| typed-integer-wrong-kind | structured diagnostic / language-level failure | normal completion; inspect value/semantics | structured diagnostic / language-level failure |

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
