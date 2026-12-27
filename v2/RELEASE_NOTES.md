# SLUG 2.1.0 — release notes

This minor release is a substantial correctness and native performance update, not merely a patch. Exact Linux E494 and Windows R164 compilers independently passed native qualification. Both compilers and DevKit 2.0.12 have passed the recorded qualification checks.

## Correctness
- Repaired console input, typed float declarations, filesystem reads and the misleading runtime list arithmetic error identified in the original 2.0.0 public release.
- Preserved layout invariance outside meaningful literal/comment boundaries. Explicit integer and context delimiters clarify ambiguous compact forms; documented nearest-operator subtraction and compact negation.
- Corrected Unicode text equality, dynamic kind transport, typed argument and return contracts, structured diagnostics, and indexing/collection cases.
- Improved source-position diagnostics and optional VS Code native debugging workflows. No claim of complete SLUG source-level debugger metadata.

## Performance and features
- Linux collision-safe lazy indexing of large native text-key maps, preserving ordering and mixed runtime kinds.
- Indexed compiler lookups and guarded local/loop optimizations; exact source mapping retained.
- Lazy reservation of already-zeroed fresh list backing memory on Linux; proof-backed affine indexed stores and checked range propagation.
- E494 fresh paired benchmark: aggregate medians of 13 non-startup workloads improved from E488's 126.26 ms to 109.99 ms; C measured 193.96 ms on that host. This is not a normalized overall language score. RLE dropped from 14.91 to 8.48 ms and sampled RSS by about 59%; graphics dropped from 9.94 to 8.22 ms, with C still faster. Graph/hash tradeoffs are documented in the raw results.
- Minimal ELF remains 148 bytes. Compiler binary 1,631,673 bytes, prioritizing correctness and capabilities over the smaller defective original 2.0.0.

## Evidence and compatibility
- Native E494 Linux: 19,199/19,199 frozen and expanded regression groups, 7 SALT layouts, 30 diagnostic and 228 exact-position checks, three byte-identical additional generations.
- DevKit 2.0.12 is distributed separately on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=griffinjohnson.slug-devkit); its source, updated guide and verified examples are provided here. Automated editor tests passed 27/27, and the installed Windows editor diagnostic smoke was confirmed by the maintainer.
- The original public Linux V2.0.0 fails build preflight on all 14 current original/practical workloads despite its simple hello program passing. Historical failure details and evidence are separate assets. Do not interpret failed workloads as a performance score.
- The matched current peer comparisons are included; unavailable toolchains are disclosed, with historical full-peer runs kept separate.
- R164 hosted PE: 19,199/19,199 groups, 57,182 layouts, all seven SALT V2 runs, 30 diagnostic and 228 exact positions, 42 seeded algorithms and five systems preflights. Both hosted self-builds are byte-identical (three identical compiler generations). Actual native Windows verification also passed all 19,199 groups / 57,182 layouts, all seven SALT runs, 30 diagnostics, 228 exact positions, 42 workload executions, native capabilities, and three additional byte-identical builds. Defender reported zero active threats and candidate detections with protection enabled.
- No claim of complete legacy V1 compatibility, Rust-equivalent formal memory safety, macOS/other architecture support, or universal language superiority.
