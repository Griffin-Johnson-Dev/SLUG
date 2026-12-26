# SLUG V2 Linux OPT117 qualification
- Native x86-64 Linux via WSL, December 25, 2026.
- C = D = E = F, byte-identical, 721,211 bytes.
- SHA-256: `10dd5d46f2c5185de162ffb58e4fabf732ac4c918ef588fc52d40536ee158ac8`
- D/E/F self-build durations: 169.590 / 169.591 / 169.739 seconds.
- Each final generation passed 25,824 combined test executions, output comparisons and equivalence checks, including 10,972 runtime corpus cases, 10,972 byte-identical comparisons with OPT98, 1,600 whitespace variants in 100 groups, 66 nested typed-local regression cases, all archived historical/spacing checks, and all focused backend, parser, relocation, ABI and growth checks.
- The 148-byte minimal ELF produced 42 on every generation.
- Root cause: typed local declarations inside nested scopes could miss the runtime-kind sidecar initialization. OPT117 corrects the local-packing traversal. No language feature removed. The source-built seed and all three native generations are identical.
- Project-authored qualification, not third-party certification. Test suites are finite. See LINUX.json and the associated public evidence archive.
