# SLUG 2.0.0 public Linux release failure investigation

**Result:** The exact released Linux compiler (OPT117) fails all 14 unchanged original/practical workloads at compilation; E488 passes all 14 unchanged workloads and all 42 seeded executions. This is a correctness preflight, not a performance score. Windows was not tested in this investigation.

## Exact binaries

- Public V2.0.0 OPT117: 721,211 bytes; SHA-256 `10dd5d46f2c5185de162ffb58e4fabf732ac4c918ef588fc52d40536ee158ac8`. Matches the published binary manifest and archived native fixed-point report.
- E488: 1,626,562 bytes; SHA-256 `710766cb6815ea48cc329b38d9cb5ba5522723ffb647c22f984009261fa34f6d`.

## Four confirmed defects

1. Console input: `co[ci[]];` and `co[ci['']];` both produce an internal index error in the old compiler. OPT117 parser ~ux emitted the two-element [opcode, arguments] node (n2_parser.slg:615–620; ir.slg:201). Its resolver wrote t[2] unconditionally (scope_resolve.slg:832), which does not exist. E488 appends this metadata when the node has two entries (scope_resolve.slg:890). This is the first failure in 11 workloads.
2. Floats: `x@f:=0.0;co[x];` is rejected by OPT117. The typed assignment paths (~mz and nested assignment) set kind 2 for text and kind 1 for every other annotation (n2_parser.slg:873,1336); a float literal has kind 9, so scope_resolve.slg:1077 rejects it. The E488 parser distinguishes float, boolean and integer. The minimal case now prints 0, and the unchanged float kernel passes.
3. Filesystem: `>'@std/fs':FS
a:=FS.fr['tiny.bin'];co[ln[a]];` is valid in E488. The OPT117 module linker explicitly only registered ft/fw under @std/fs (module_link.slg:418) and rejected fr. E488 includes fr and the additional filesystem functions (module_link.slg:595). The exact file scan and tokenizer now pass.
4. Dynamic list arithmetic: replacing the input expression by constant 7 in the old histogram and hash-count programs gets them to code generation, but at execution both fail with the unrelated message “ci prompt must be string.” Reduced probe: `>'@std/list':LI
a:=[];LI.ap[a,0];j:=0;a[j]=a[j]1+;co[a[j]];` (no console input). OPT117 exits 66; E488 prints 1. Simple indexed arithmetic on a literal list and a constant store after append both work on OPT117. This localizes the second failure to arithmetic involving the runtime-kind of indexed values after list append, rather than an actual input prompt; exact internal machine-code branch has not been separately proven.

## All 14 workloads

Constant-seed diagnostic variants are deliberately NOT included in comparative scores. They were used only to isolate further errors. Unchanged programs were tested against independent reference results at seeds 7, 19, 41.

| Workload | Public 2.0.0 (unchanged) | Public 2.0.0 (seed 7 diagnostic) | E488 (unchanged) |
|---|---|---|---|
| startup | ci index error | PASS | 3/3 PASS |
| integer_rng | ci index error | PASS | 3/3 PASS |
| prime_sieve | ci index error | PASS | 3/3 PASS |
| histogram | ci index error | runtime type error | 3/3 PASS |
| merge_sort | ci index error | PASS | 3/3 PASS |
| matrix | ci index error | PASS | 3/3 PASS |
| rainwater | ci index error | PASS | 3/3 PASS |
| float_kernel | float target type | compile error | 3/3 PASS |
| file_scan | FS.fr unsupported | compile error | 3/3 PASS |
| graph_bfs | ci index error | PASS | 3/3 PASS |
| hash_count | ci index error | runtime type error | 3/3 PASS |
| rle_encode | ci index error | PASS | 3/3 PASS |
| text_tokenize | FS.fr unsupported | compile error | 3/3 PASS |
| graphics_triangles | ci index error | PASS | 3/3 PASS |

## Why the original certification did not catch them

The archived native OPT117 report genuinely records D/E/F byte-identical to the released binary and 10,972/10,972 semantic/practical/cross-feature passes. However, scanning all 11,342 .slg files under baseline/ in that same validation archive found zero bracketed ci calls, zero @f:= declarations, and zero @std/fs imports. This is a concrete coverage gap in those archived fixtures, not a claim that every additional generated fixture or all historical tests were exhaustively audited. The performance programs exercise those missing combinations. Self-hosting proves reproducibility, not completeness of the language implementation.

## Release gate

Preserve the entire historic corpus, add the exact unchanged 14-workload/3-seed preflight, reduced probes for each failure, and explicit input, typed float, binary file and runtime list arithmetic tests. The newer compiler already passed the reproduced cases, but the Windows port and native fixed-point qualification remain separate. In public comparisons mark 2.0.0 failed workloads N/A, never score them as zero runtime or use constant-seed diagnostic variants as benchmark measurements.

## Evidence

The companion ZIP includes exact probe inputs, raw JSON outcomes, test scripts, original and current source hashes, and coverage counts. No executable files are included.
