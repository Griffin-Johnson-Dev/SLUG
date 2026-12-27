# SLUG 2.1.0 Linux candidate E494 — release verification and performance review

**Decision:** Linux candidate meets the full qualification gates on the exact native binary. Windows port, native verification, and maintainer review remain required before publication. This is not a completed multi-platform release.

## Exact identity

- Linux compiler: 1,631,673 bytes (E488: 1,626,562 bytes; +5,111 bytes, +0.31%).
- SHA-256: `5de362b793de66c21a90a54810856c78a83ed26cfa2dc1681621eb43a1771f92`.
- D494 and E494 are byte-identical, plus three further independently built native generations. The seed C494 built using E488 differs slightly, and is **not** the release candidate.
- Minimal executable: 148 bytes, prints 42.
- 19,199/19,199 regression groups; all 19,199 layouts in each group byte-identical, 19,188 raw historical pass. Eleven documented legacy oracle disagreements retained from the prior baseline (including two invalid address-dependent typed input values).
- All seven SALT layouts, each with 272 assertions and real loopback HTTP; 30 targeted diagnostics and 228 exact source positions.
- 148 new directed zero-reservation/affine-store cases included in the full gate; 72 independent real input/list/map, byte-file, float and bounds groups in two layouts all pass; 14 original and practical programs × 3 seeds, 42/42 executions.
- Five systems workloads pass, with the generated E494 executables byte-identical to the E488 systems benchmark. DevKit 2.0.11 25/25 tests and documentation 51/51 examples pass. Windows UI/native testing still needed.

## Two changes

1. RLE/list allocation: when a constant-zero append loop successfully reserves a **fresh** backing span from the monotonically growing anonymous-mmap arena, its untouched data pages are already zero. Copy existing elements and commit the required length; do not write redundant zeroes into the newly allocated tail. Other values, existing capacity and guarded fallback retain the previous behavior.
2. Graphics/affine loops: a guarded pure integer affine loop with one qualifying homogeneous mutable list store can precompute checked first/last index and one-step delta, then use a resident data pointer and checked-range induction instead of repeating index calculation and type/bounds checks. Invariant kind and bounds proofs and nonoverflowing counter/affine endpoints are required, otherwise original code executes. Exact final locals preserved. Redundant per-step overflow branches removed only after the proof.

No workload names or benchmark constants were added to the compiler. Failed exploratory C490/C491/C492 paths were not promoted: condition fusion failed to deliver reliable gains; C492 exposed an endpoint-order defect repaired in C493, then C494 added the proof-backed increment simplification. E494 is the native fixed point of C494 sources.

## Matched performance recheck

15 repeats per workload with all executions checked and order shuffled, three independent input seeds. Times include launch and input overhead. All three exact configurations measured on this cloud Linux host; other tools unavailable in this environment are not ranked. C compiled with GCC -O3 -DNDEBUG -s.

| Workload | E488 wall ms | E494 wall ms | C wall ms | E494 / C | E494 / E488 | E494 bytes |
|---|---:|---:|---:|---:|---:|---:|
| startup | 0.827 | 0.839 | 1.380 | 0.61× | 1.01× | 6,199 |
| integer_rng | 1.205 | 1.182 | 51.822 | 0.02× | 0.98× | 7,201 |
| prime_sieve | 22.034 | 16.153 | 15.787 | 1.02× | 0.73× | 11,488 |
| histogram | 0.917 | 0.972 | 15.397 | 0.06× | 1.06× | 19,068 |
| merge_sort | 20.916 | 20.453 | 15.385 | 1.33× | 0.98× | 24,495 |
| matrix | 4.920 | 5.530 | 3.051 | 1.81× | 1.12× | 21,685 |
| rainwater | 16.406 | 12.263 | 23.436 | 0.52× | 0.75× | 20,816 |
| float_kernel | 2.153 | 2.297 | 4.963 | 0.46× | 1.07× | 7,900 |
| file_scan | 4.145 | 3.146 | 28.158 | 0.11× | 0.76× | 16,906 |
| graph_bfs | 8.319 | 9.837 | 5.696 | 1.73× | 1.18× | 24,013 |
| hash_count | 5.150 | 5.520 | 4.628 | 1.19× | 1.07× | 23,738 |
| rle_encode | 14.909 | 8.478 | 6.967 | 1.22× | 0.57× | 25,289 |
| text_tokenize | 15.253 | 15.936 | 13.743 | 1.16× | 1.04× | 9,290 |
| graphics_triangles | 9.937 | 8.219 | 4.925 | 1.67× | 0.83× | 23,969 |

Across the 13 non-startup workloads, the sum of paired median wall times was E488 126.265 ms, E494 109.987 ms, C 193.957 ms (12.9% reduction from E488 and 43.3% below C); not a normalized overall score. Practical workloads alone remain 1.33x the C sum. The fresh RLE check saved 43.1% wall time and approximately 59% sampled peak RSS (11,768 to 4,832 KiB, below C 5,412 KiB). Graphics improved 17.3% wall time, but remains 1.67x C; graph BFS was 18% slower and hash count 7% slower in this particular matched run. These are explicit performance tradeoffs, not correctness failures. The earlier 21-run focused trial measured C494-generated RLE 7.626 ms vs E488 13.028 ms and C 7.563 ms, graphics 7.429 ms vs E488 8.797 ms and C 5.287 ms. The exact E494 generated RLE and graphics binaries match these timed artifacts byte-for-byte. Host variability was substantial across runs; use paired measurements, not cross-run ratios. The independent repeated startup audit of E488 found minimal startup 0.444 ms and input startup 0.662 ms; E494 produces those same executable bytes.

## Current release comparison

E494 passed 19/19 original, practical and systems workloads; V1.0.2 passed 17/19 and published V2.0.0 passed 0/19. Current common/native original scores: 94.3/93.3 (both first); practical 77.0/79.6 (second/first); systems wall-time score 89.6 (second). These are measured on the current host only. Raw data and archived peer results are in the release comparison evidence archive. They are not blended into one ranking.

## Remaining scope

- Current same-host comparison completed for all available toolchains. Rust, Go, Zig and Nim are unavailable on this host and appear separately in the older archived tables. See [the complete release comparison](RELEASE_COMPARISON.md).
- Port the current language and runtime improvements to Windows, preserving target-specific ABI and allocation semantics; native Windows self-build, full corpus, practical/systems and VS Code verification separate from Linux. R164 (7,761,920 bytes) passed 19,199 hosted PE groups and two byte-identical hosted self-builds; native Windows qualification subsequently passed, including three byte-identical self-builds. No native Windows performance comparisons have been measured. Linux-specific compiler optimizations are not represented as Windows results.
- Maintainer review of documentation, asset SHA-256 checksums and editor workflow before publication. No digital code signature is claimed. No claim of universal correctness, memory safety equivalence to Rust, or universal benchmark superiority.

[Benchmark scoring methodology](BENCHMARK_METHODOLOGY.md).
