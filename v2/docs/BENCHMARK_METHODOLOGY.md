# Reproducing SLUG language comparisons

A language benchmark is a test of specific programs, compiler versions and configurations on one measured machine. It is not a proof that a language is universally faster, safer or more compact.

## Versions and workloads

The release comparison includes these separately identified configurations wherever the required toolchain is installed:

- SLUG 1.0.2 rebuilt from the exact published C bootstrap source using GCC C11 -O2 (ordinary V1 compilation invokes an external C compiler).
- SLUG 2.0.0 from the exact original Linux release asset (SHA-256 10dd5d46f2c5185de162ffb58e4fabf732ac4c918ef588fc52d40536ee158ac8).
- SLUG 2.1.0 E494 Linux candidate (SHA-256 5de362b793de66c21a90a54810856c78a83ed26cfa2dc1681621eb43a1771f92).
- C (dynamic system-library linkage), static C, C++, Rust, Go, Zig ReleaseSafe, Nim checked, Python and JavaScript. The result manifest records exact tool versions and flags. Unavailable toolchains are explicitly labeled N/A.

The original suite includes startup, integer recurrence, prime sieve, histogram, merge sort, matrix, rainwater, floating point and file scan. The practical suite includes graph BFS, hashing, RLE compression, text tokenization and software triangle rasterization. The systems suite verifies 4 MiB local loopback transfer and streaming, 200 owned temporary-file transactions, 32 HTTP requests and 32 inert process creations. The empirical safety suite measures actual outcomes for selected invalid and valid programs, including bounds, type and closed-handle behavior. Ownership and aliasing policies differ between languages.

## Correctness comes first

Before timing, compile and execute each version with the same frozen source and independent expected outputs for seeds 7, 19 and 41. Systems cases verify complete payloads/transactions and the expected output. Timeouts or outputs that differ from the oracle are recorded as failures. There is no artificial performance score for a failed case. If an entire suite does not have correct observations for a configuration, its overall score is N/A, even if some individual workloads passed.

The original Linux 2.0.0 release cannot compile the unchanged 14 current original/practical programs. See [the failure audit](V2_0_0_FAILURE_AUDIT.md). The diagnostic constant-seed variants in that audit are **not** comparative benchmark measurements.

## Measurements

- Wall time includes starting the process and passing its input, as observed by a user. CPU time is child process user + system time, reported separately.
- Startup is a separate small workload. A 148-byte minimal hello executable is not the same program as a startup test that reads a seed.
- Source bytes count the actual fixture. Native artifact bytes count the generated executable; shared operating-system libraries are not included, so dynamic and static C are separately identified. The compiler executable/download size is a separate measure.
- Peak RSS is the sampled process high-water value in independent runs. Extremely short programs may exit before meaningful memory sampling; missing data must be reported rather than invented. It does not measure the entire process tree during an external C build.
- Native build time includes the applicable compiler/toolchain path, including V1's C compiler. Interpreter entry files are not equivalent to standalone native executables. Warm and measured builds use the same flags.
- Each release report records sample counts, shuffle seed, machine and tool versions, input hashes, error status and raw per-run results. Compare only matched runs on the same host. The current cloud historical comparison uses 7 timing runs, 3 measured builds after warmup, and a 120-second per-build deadline for every applicable language. The downloadable review kit retains its documented longer deadline unless explicitly configured otherwise.

## Scores

For any metric and workload where smaller is better, score = 100 × best correct observed value / the configuration's value. Equal workload weighting uses the geometric mean of these relative ratios. A score of 100 denotes the best measured result in every included workload for that metric, not an absolute ceiling on possible improvement.

| Category | Original common | Original native | Practical common | Practical native |
|---|---:|---:|---:|---:|
| Runtime | 45% | 35% | 55% | 40% |
| Memory | 25% | 20% | 30% | 25% |
| Startup | 15% | 10% | N/A | N/A |
| Source bytes | 15% | 5% | 15% | 5% |
| Build | N/A | 15% | N/A | 15% |
| Native executable | N/A | 15% | N/A | 15% |

Overall scores are weighted averages only over fully measured and correct configurations. CPU runtime is an independent secondary comparison. Systems raw measurements and empirical safety outcomes are separate; don't combine incomparable suites or assume one language's ownership rules are a numeric safety rating for another.

## Run

Use the published reproduction kit with its verified input manifest, from Linux x86-64 or WSL2. Install your desired peer compilers separately using their normal documented procedures; the reproduction runner does not install software. In PowerShell in the extracted folder:

    wsl.exe -- bash RUN_RELEASE_COMPARISON.sh

Keep normal security protection enabled. Do not run other CPU-heavy tasks during timing; retain the complete raw results and error logs.
