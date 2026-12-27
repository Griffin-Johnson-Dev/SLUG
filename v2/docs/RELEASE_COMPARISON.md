# SLUG 2.1.0 release comparison — current same-host run

**Current candidate:** E494 native Linux, exact SHA-256 5de362b793de66c21a90a54810856c78a83ed26cfa2dc1681621eb43a1771f92. Windows R164 independently passed its native correctness qualification; this scorecard measures Linux only.

This run includes the original published 2.0.0 Linux executable, a V1.0.2 compiler rebuilt from its published C seed, the current E494 candidate, and the available peers. The current cloud host lacks actual Rust, Go, Zig and Nim compiler toolchains (the unrelated /usr/bin/go did not identify as the Go compiler); they are N/A in this run. Archived comparisons on an earlier environment are included separately. No mixed-host ranking is computed.

## How to read scores
Lower raw wall/CPU milliseconds, bytes and RSS are better. For each category, 100 × geometric mean(best correct measurement / observed correct measurement) across its workloads. Weighted averages use the declared weights. Every program must pass the workload’s independent output preflight; timeouts/failures/unavailable data are not scored as zero or assigned invented performance numbers. See BENCHMARK_METHODOLOGY.md for weights and limitations.

All current build invocations use a 120-second deadline and three measured builds after warmup; seven timing repetitions per workload are shuffled. Tool versions, source hashes, input checks, per-run times and errors are in the raw result package. The old V1 external C build is included in its build time. Native binary sizes exclude shared OS libraries.

## Current correctness coverage and overall scores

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

## Original — common category scores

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

## Original — native category scores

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

## Original — cpu runtime category scores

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

## Practical — common category scores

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

## Practical — native category scores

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

## Practical — cpu runtime category scores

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

## Correctness failures and unavailable data

- Original: SLUG 2.0.0 / startup: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / integer_rng: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / prime_sieve: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / histogram: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / merge_sort: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / matrix: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / rainwater: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / float_kernel: ER(kind='user', message='user error', payload='C57 assignment violates declared target type', cause=nn, suppressed=[]).
- Original: SLUG 2.0.0 / file_scan: ER(kind='user', message='user error', payload='C44 unsupported @std/fs function', cause=nn, suppressed=[]).
- Practical: SLUG 2.0.0 / graph_bfs: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Practical: SLUG 2.0.0 / hash_count: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Practical: SLUG 1.0.2 / hash_count: build timed out after 120 seconds.
- Practical: SLUG 2.0.0 / rle_encode: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Practical: SLUG 2.0.0 / text_tokenize: ER(kind='user', message='user error', payload='C44 unsupported @std/fs function', cause=nn, suppressed=[]).
- Practical: SLUG 2.0.0 / graphics_triangles: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[]).
- Practical: SLUG 1.0.2 / graphics_triangles: build timed out after 120 seconds.
- Systems: SLUG 2.0.0 / tcp_transfer: ER(kind='user', message='user error', payload='C44 unsupported @std/fs function', cause=nn, suppressed=[])
.
- Systems: SLUG 2.0.0 / tcp_stream: ER(kind='user', message='user error', payload='C44 unsupported @std/fs function', cause=nn, suppressed=[])
.
- Systems: SLUG 2.0.0 / file_transaction: ER(kind='user', message='user error', payload='C44 unsupported @std/fs function', cause=nn, suppressed=[])
.
- Systems: SLUG 2.0.0 / http_roundtrip: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[])
.
- Systems: SLUG 2.0.0 / process_spawn: ER(kind='index', message='index out of range', payload=nn, cause=nn, suppressed=[])
.

## Empirical safety outcomes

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

## Previously measured complete peer configurations (historical, not E494)

The following tables are from exact archived E450/E454 runs on a previous environment. Do not combine their normalized ranks with the current E494/V1/V2 scorecard. They preserve earlier measurements of Rust, Go, Zig and Nim while current exact E494 measurements for those tools remain unavailable. Raw archived scores are bundled. Host workspace prefixes in textual result files are redacted; timings and outcomes are unchanged.

### Archived SLUG_E450_FINAL_COMPARISON_SCORECARDS.zip — E450-systems/scorecard.md

# Combined E450 review candidate: same-machine systems scorecard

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


### Archived SLUG_E450_FINAL_COMPARISON_SCORECARDS.zip — E450-original/scorecard.md

# SLUG language benchmark

Expanded competitor track; identical 9 frozen common workloads. Scores relative to best measured complete language on this machine only. Unavailable, failed or incomplete tools are not ranked.

## Cross-language (wall runtime)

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

## Native toolchains (wall runtime)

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

## CPU runtime only (secondary)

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


### Archived SLUG_E454_FINAL_PRACTICAL_SCORECARD.zip — scorecard.md

# SLUG language benchmark

Separate practical workload track; graph, hashing, compression, text, software graphics. Scores relative to best measured complete language on this machine only. Unavailable, failed or incomplete tools are not ranked.

## Cross-language (wall runtime)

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

## Native toolchains (wall runtime)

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

## CPU runtime only (secondary)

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

