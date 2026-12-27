# Source-level SLUG debugging roadmap

The current native compiler emits self-contained ELF64 and PE32+ executables without source-level debug metadata. An editor alone cannot reliably infer which machine instruction corresponds to a SLUG statement or where an arbitrarily optimized dynamic value lives. Reporting invented source breakpoints or locals would mislead developers.

## Proposed native debug target
1. Add an opt-in compiler debug build mode (separate output contract; retain the default size-optimized native path and its exact regression baseline).
2. Carry original-source spans through import loading, lexical crushing, deterministic tokenization, scope resolution and lowering. Distinguish generated instructions from source-authored instructions. Emit deterministic line/address records.
3. Define a compact mapping from instruction address to SLUG scope, binding lifetime, location and runtime kind. Preserve valid optimized-out states and avoid fabricating values. Test branches, loops, nested and closure scopes, imported modules and structured errors.
4. Support an interoperable debug-information format or a versioned SLUG debug sidecar, with executable identity bound by hash. Never use stale metadata for another binary. For ELF, evaluate DWARF; for PE, evaluate CodeView/PDB or a sidecar appropriate to the actual Windows debugging backend.
5. Build a Debug Adapter Protocol adapter that consumes verified mappings, controls native execution, maps source breakpoint requests to valid executable locations, exposes registers/locals where available, correctly handles stepping and unwinding, and accurately marks unbound breakpoints.
6. Qualify debug outputs independently on native Linux and Windows. Compare observable semantics with release outputs, including whitespace-layout mapping, nested errors, debug process cleanup and runtime input. Re-run full release qualification if compiler changes affect the ordinary output path.

Today the DevKit can launch a separately installed native debugger experimentally and inspect executable headers. It does not implement these source-debug symbols or fabricate variable watches.
