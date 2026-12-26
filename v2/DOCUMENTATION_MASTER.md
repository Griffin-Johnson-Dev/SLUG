# SLUG V2.0.0 Documentation Master

**Release:** 2.0.0 · **Date:** December 25, 2026 · **License:** Apache-2.0

This is an evidence-based user guide for the exact published Linux OPT117 and Windows R23 compilers. It documents demonstrated syntax and workflow, not a claim that all possible programs or legacy V1 library calls are compatible. The source and regression suites are the authoritative record of this release's implementation.

## 1. Architecture and release identity

SLUG (Symbolic Low-Overhead Unified Grammar) is a compact compiled language. V2 is a native self-hosting compiler rewrite. The compiler itself emits x86-64 machine code; a host C compiler, Python interpreter, Node runtime, or LLVM installation is not needed for ordinary compilation. Linux produces ELF64; Windows produces PE32+. The qualification tools use Python or PowerShell as orchestration, not to translate SLUG into machine code.

| Host | Candidate | Native compiler size | Proven bootstrap |
|---|---|---:|---|
| Linux x86-64 (native Linux under WSL) | OPT117 | 721,211 bytes | C = D = E = F |
| Windows x86-64 | R23 | 49,418,240 bytes | Generation 1 = 2 = 3 |

The compact Linux and larger Windows compilers are separately qualified checkpoints, not interchangeable source trees. Windows size work has not yet received the equivalent debloating passes. The Linux minimal program `co[42];` produces a 148-byte native executable.

## 2. Installation and first program

Download the matching `SLUG-V2-linux-x86_64.zip` or `SLUG-V2-windows-x86_64.zip`. Extract into a writable directory. The compiler expects two arguments, source path and output path. The native compiler does not use the V1 `slug build` / `slug run` CLI.

Linux shell:
```sh
chmod +x slug
./slug hello.slg hello
chmod +x hello
./hello
```

Windows PowerShell:
```powershell
.\slug.exe hello.slg hello.exe
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
.\hello.exe
```

The included hello.slg contains:
```slug
co[42];
```

Expected program stdout: 42 followed by a newline. Compiler progress messages are distinct from the generated program stdout. Use only the platform-matching compiler and output executable. Paths with spaces should be quoted. Do not overwrite the input source with output.

## 3. Language reference by verified example

### Built-in terseness is a language feature

The explicit punctuation in the examples is a choice of presentation, not a universal requirement. You may use `co42`, `co 42`, or `co[42];` to print the same value. Similarly, `a:=20b:=22coab+` is equivalent to the expanded declarations and bracketed postfix console expression; both print 42. In many contexts, the compiler infers token, expression, call argument and statement boundaries from the language grammar itself.

See [Terseness, inferred syntax and whitespace](TERSE_SYNTAX.md) for expanded-versus-crushed examples, the numeric terminator `$`, punctuation that remains structural, and the additional cross-platform verification and limitations. This online reference includes a documentation-only clarification after release; the original downloadable documentation and release hashes are preserved.

SLUG uses compact syntax and deterministic lexical resolution. Outside of literals, insignificant spacing is intended not to change meaning. The current Linux release passes 1,600 generated equivalent layouts across 100 groups, plus 300 archived whitespace tests and separate spacing anchors including a million-space fixture. Windows passes 160 groups of three variants on each of four compiler generations. Preserve meaningful text inside quoted literals.

The examples below are exact source from the native Windows qualification input, with their recorded native Windows result independently checked. Each example was also compiled and executed again using the exact Linux release compiler; examples with divergent results are not represented as cross-platform matches. A newline is shown as a line break; trailing layout whitespace is trimmed in the displayed snippets, and the example files preserve exact bytes. The companion ZIP has runnable files and a machine-readable example audit, keyed by test case ID. This is a practical reference, not an exhaustive grammar specification.

### Reading the syntax

- Many statements may omit their semicolon when the parser can infer the boundary; explicit semicolons remain useful for clarity and are required by some operations. Console output accepts `co[value];` as well as inferred forms such as `co42` and `co'Hello, SLUG!'`. The examples below deliberately retain some optional punctuation for readability.
- `name:=value;` declares/initializes a variable; `name=value;` reassigns. Demonstrated typed locals use `@i` for integer and `@s` for text. Integers, floating-point values, text in single quotes, Boolean literals `@b1` / `@b0`, and null `nn` are covered.
- Arithmetic uses postfix forms such as `a b +` or the crushed `ab+`; comparisons in the examples use `?` and infix comparison operators. Whitespace is not a general token separator: for adjacent numeric literals use an attached `$` terminator (e.g. `co20$22+` prints 42), or named locals. Do not assume ordinary infix arithmetic or C/Python precedence.
- Lists are written `[... ]`, indexed from zero, and support indexed updates and nesting; `ln[value]` queries length. The examples demonstrate passing and mutating collections. Avoid assuming deep-copy semantics.
- Maps can be initialized with `[:]`. Demonstrated map operations include `mu[map,key,value]`, `mg[map,key]`, `in[key,map]`, and indexed insertion. `ty[value]` is used in the qualification corpus for runtime type checks.
- Functions use `~name parameters { ... }`, with `rv` for return, and `name[arguments]` for explicit invocation. Supported one-argument calls can be written without brackets; e.g. `~abx{rvx}coab22` prints 22. Lambdas use `lb` and callable invocation is demonstrated with `!`.
- Conditional branches use `if ?condition{...}`, `ei`, `ee`; a short question-mark conditional is also demonstrated. While loops use `wl` and continue uses `cl;`.
- The module import form `>'module.slg':ALIAS` is used by the actual compiler source, with namespaced calls like `ALIAS.function[arguments]`. The system-arguments example uses `@std/sys`. The build drivers also use `@std/fs` to write output, and the tested list append form is `LI.ap`. No comprehensive V1 stdlib compatibility or DevKit compatibility is certified here.
- The included examples retain optional syntax where helpful, but neither a rigid expanded style nor a maximally crushed style is required. Use spaces and indentation outside meaningful literal content for readability. Where the current parser cannot distinguish intended structure, retain explicit delimiters; the [terse syntax guide](TERSE_SYNTAX.md) lists verified boundaries and known historical exceptions.


### 1. Console output

Case: `direct_output_base`

```slug
co[42];
```

Expected stdout:

```text
42
```

### 2. Inferred local declaration

Case: `inferred_scalar_base`

```slug
k:=7;co[k];
```

Expected stdout:

```text
7
```

### 3. Typed integer declaration and reassignment

Case: `typed_reassign_base`

```slug
l:=[7];k@i:=0;k=l[0];co[k];
```

Expected stdout:

```text
7
```

### 4. Postfix arithmetic

Case: `idx_then_arith_base`

```slug
l:=[7];k:=l[0];co[k 1 +];
```

Expected stdout:

```text
8
```

### 5. Floating-point arithmetic

Case: `f64_add_base`

```slug
co[1.25 2.5 +];
```

Expected stdout:

```text
3.75
```

### 6. Division and round-trip text formatting

Case: `f64_div_base`

```slug
co[1 3 /];
```

Expected stdout:

```text
0.33333333333333331
```

### 7. Text-to-float conversion

Case: `cast_f64_precise_base`

```slug
co[@f|'1.2345678901234567'|];
```

Expected stdout:

```text
1.2345678901234567
```

### 8. Boolean true

Case: `boolean_true_base`

```slug
co[@b1];
```

Expected stdout:

```text
true
```

### 9. Boolean false

Case: `boolean_false_base`

```slug
co[@b0];
```

Expected stdout:

```text
false
```

### 10. Null

Case: `null_literal_base`

```slug
co[nn];
```

Expected stdout:

```text
nn
```

### 11. Nested list indexing

Case: `idx_from_nested_base`

```slug
l:=[[7]];k:=l[0][0];co[k];
```

Expected stdout:

```text
7
```

### 12. Mutable indexed list assignment

Case: `indexed_write_base`

```slug
l:=[7];l[0]=8;co[l[0]];
```

Expected stdout:

```text
8
```

### 13. Conditional and else-if chain

Case: `else_if_chain_base`

```slug
~aa i {if ?i==1{rv 1;}ei ?i==2{rv 2;}ei ?i==3{rv 3;}ee{rv 0;}}co[aa[3]];
```

Expected stdout:

```text
3
```

### 14. While loop and continue

Case: `elseif_continue_base`

```slug
~aa {i:=0;wl ?i<1{if ?i==0{i=i 1 +;cl;}ei ?i==1{cl;}rv i;}rv i;}co[aa[]];
```

Expected stdout:

```text
1
```

### 15. Map insertion and membership

Case: `queenmap_const_return_membership_base`

```slug
~sm m k v {mu[m,k,v];rv 0;}m:=[:];n:=['a'];sm[m,n[0],0];if ?in['a',m]{co[1];}ee{co[0];}
```

Expected stdout:

```text
1
```

### 16. Map lookup with dynamic string key

Case: `__qaext_map_param_string_base`

```slug
~sm m k v{mu[m,k,v];rv 0;}m:=[:];n:=['a'];sm[m,n[0],1];co[mg[m,'a']];
```

Expected stdout:

```text
1
```

### 17. Map indexed insertion

Case: `set_map_dynamic_base`

```slug
~aa a k v {a[k]:=v;rv 0;}a:=[:];aa[a,'x',7];co[mg[a,'x']];
```

Expected stdout:

```text
7
```

### 18. List and map dynamic indexed assignment

Case: `set_mixed_target_base`

```slug
~aa a k v {a[k]:=v;rv 0;}a:=[:];aa[a,'x',7];co[mg[a,'x']];b:=[0];aa[b,0,8];co[b[0]];
```

Expected stdout:

```text
7
8
```

### 19. List append and return

Case: `ap_int_param_base`

```slug
~aa a {o:=[];k@i:=0;wl ?k<ln[a]{LI.ap[o,a[k]];k=k 1 +;}rv o;}x:=aa[[7]];co[x[0]];
```

Expected stdout:

```text
7
```

### 20. Text slice used as list item

Case: `ap_local_slice_base`

```slug
~aa s@s {a:=[];LI.ap[a,s[0:1]];o:=[];k@i:=0;wl ?k<ln[a]{LI.ap[o,a[k]];k=k 1 +;}rv o;}x:=aa['x'];co[x[0]];
```

Expected stdout:

```text
x
```

### 21. Qualified system arguments import

Case: `sys_av_qualified_base`

```slug
>'@std/sys':SY
a:=SY.av[];co[42];
```

Expected stdout:

```text
42
```

### 22. Known single-character indexed comparison fixture

Case: `cond_idx_text_base`

```slug
~aa a {if ?a[0]=='x'{rv 42;}rv 0;}co[aa[['x']]];
```

Expected stdout:

```text
0
```

### 23. Forward function resolution and returned list

Case: `retlocal_fwd_base`

```slug
~aa {r:=bb[];rv r;}~bb {rv [7];}a:=aa[];co[a[0]];
```

Expected stdout:

```text
7
```

### 24. Semantic corpus: literal print

Case: `SEM-00000`

```slug
co[22];
```

Expected stdout:

```text
22
```

### 25. Semantic corpus: list length

Case: `SEM-00001`

```slug
e:=[22,23,24,25,26,27,28,29,30];co[ln[e]];
```

Expected stdout:

```text
9
```

### 26. Semantic corpus: list index

Case: `SEM-00002`

```slug
e:=[22,23,24,25,26,27,28,29,30];co[e[8]];
```

Expected stdout:

```text
30
```

### 27. Semantic corpus: list alias

Case: `SEM-00003`

```slug
e:=[22,23,24,25,26,27,28,29,30];p:=e;co[ln[p]];
```

Expected stdout:

```text
9
```

### 28. Semantic corpus: null reassign

Case: `SEM-00004`

```slug
e:=[22,23,24,25,26,27,28,29,30];e=nn;?e==nn{co[101];}ee{co[202];}
```

Expected stdout:

```text
101
```

### 29. Semantic corpus: null reverse

Case: `SEM-00005`

```slug
e:=[22,23,24,25,26,27,28,29,30];e=nn;?nn==e{co[101];}ee{co[202];}
```

Expected stdout:

```text
101
```

### 30. Semantic corpus: function scalar

Case: `SEM-00006`

```slug
~ab x{co[x];}ab[22];
```

Expected stdout:

```text
22
```

### 31. Semantic corpus: function list

Case: `SEM-00007`

```slug
~ab x{co[ln[x]];}ab[[22,23,24,25,26,27,28,29,30]];
```

Expected stdout:

```text
9
```

### 32. Semantic corpus: map single

Case: `SEM-00008`

```slug
m:=[:];mu[m,'key22',34];co[22];
```

Expected stdout:

```text
22
```

### 33. Semantic corpus: map double literal

Case: `SEM-00009`

```slug
m:=[:];mu[m,'k22',34];mu[m,'z4',22];
```

Expected stdout:

No output; exit 0.

### 34. Semantic corpus: map double local

Case: `SEM-00010`

```slug
m:=[:];j:='z4';mu[m,'k22',34];mu[m,j,22];
```

Expected stdout:

No output; exit 0.

### 35. Semantic corpus: map duplicate

Case: `SEM-00011`

```slug
m:=[:];mu[m,'k22',34];mu[m,'k22',4];
```

Expected stdout:

No output; exit 0.

### 36. Semantic corpus: nested index

Case: `SEM-00012`

```slug
p:=[[22,23,24,25,26,27,28,29,30],[22,34]];q:=p[0];co[q[8]];
```

Expected stdout:

```text
30
```

### 37. Semantic corpus: function index

Case: `SEM-00013`

```slug
~ab o{p:=o[0];co[ln[p]];}ab[[[22,23,24,25,26,27,28,29,30]]];
```

Expected stdout:

```text
9
```

### 38. Semantic corpus: function return

Case: `SEM-00014`

```slug
~ab x{rv x;}co[ab[22]];
```

Expected stdout:

```text
22
```

### 39. Semantic corpus: source layout

Case: `SEM-00015`

```slug
e:=[22,23,24,25,26,27,28,29,30];p:=e;co[ln[p]];co[e[0]];
```

Expected stdout:

```text
9
22
```

### 40. Lambda capturing an integer

Case: `int_root_00`

```slug
x:=2;f:=lb z {rv x z +;};co!f[4];
```

Expected stdout:

```text
6
```

### 41. Nested closure

Case: `int_nested_00`

```slug
f:=lb y {x:=y 3 +;rv lb z {rv x z +;};};g:=!f[2];co!g[4];
```

Expected stdout:

```text
9
```

### 42. Escaping closure

Case: `int_escape_00`

```slug
~mk x {rv lb z {rv x z +;};}f:=mk[2];co!f[4];
```

Expected stdout:

```text
6
```

### 43. Captured mutable state

Case: `int_mutate_00`

```slug
~mk x {rv lb z {x=x z +;rvx;};}f:=mk[2];co!f[3];co!f[4];
```

Expected stdout:

```text
5
9
```

### 44. Floating-point closure

Case: `float_nested_00`

```slug
f:=lb y {x:=y 1.5 +;rv lb z {rv x z +;};};g:=!f[0.5];co!g[2.5];
```

Expected stdout:

```text
4.5
```

### 45. Captured string mutation

Case: `text_mutate_00`

```slug
~mk x {rv lb z {x=x z +;rvx;};}f:=mk['A'];co!f['B'];co!f['C'];
```

Expected stdout:

```text
AB
ABC
```

### 46. Array search / two sum

Case: `LC0001-000`

```slug
a:=[2,7,11,15];t:=9;i:=0;b:=0;c:=0;f:=0;wl?i<ln[a]{j:=i1+;wl?j<ln[a]{u:=a[i];z:=a[j];s:=u z+;?s==t{?f==0{b=i;c=j;f=1;}}j=j1+;}i=i1+;}co[b];co[c];
```

Expected stdout:

```text
0
1
```

### 47. Maximum subarray

Case: `LC0053-000`

```slug
a:=[14,7];s:=a[0];b:=s;i:=1;wl?i<ln[a]{v:=a[i];t:=s v+;?t>v{s=t;}ee{s=v;}?s>b{b=s;}i=i1+;}co[b];
```

Expected stdout:

```text
21
```

### 48. First unique character

Case: `LC0387-000`

```slug
a:=['c','a','c','d','a'];b:=0 1 -;i:=0;wl?i<ln[a]{?b<0{v:=a[i];c:=0;j:=0;wl?j<ln[a]{t:=a[j];?t==v{c=c1+;}j=j1+;}?c==1{b=i;}}i=i1+;}co[b];
```

Expected stdout:

```text
3
```


### Additional documentation probes with platform differences

- cond_text_mirror_base: Windows recorded '42\n'; Linux observed "ER(kind='user', message='user error', payload='C18 invalid string comparison operand', cause=nn, suppressed=[])\n" (exit 66). Not included as a portable example. Reproduces identically on the original November 19 Linux F, OPT7R1 F and OPT98 C; not a new optimization regression.


## 4. Native compiler self-hosting and repeatable qualification

The source archive contains the exact 619-file Linux source tree under `v2/linux/source` and 621-file Windows source tree under `v2/windows/source`, with SHA-256 manifests. Retained probes and historical experiments are part of the archived source checkpoints, not all production-reachable modules. The canonical driver entry files are respectively `n2_module_compile.slg` and `n2_windows_module_compile.slg`.

**Recommended verification (the exact tested entry points):**
- Linux: extract the outer `SLUG-V2-OPT117-linux-qualification.zip` and then `OPT117_NATIVE_VALIDATION.zip` into a fresh folder. On Linux x86-64 run `python3 run_native.py`; from Windows with WSL run `wsl.exe -- python3 run_native.py`. This verifies manifests, reproduces the compiler through D/E/F, and runs the expanded suites. Do not interrupt the multi-minute generations. The public archive contains the subsequent successful native results separately; the input runner README retains its original pre-run status.
- Windows: extract `SLUG-V2-R23-windows-qualification.zip`, then the inner `SLUG_WINDOWS_R23_NATIVE_VALIDATION.zip`. Double-click `RUN_WINDOWS_VALIDATION.cmd` or run `powershell -NoProfile -ExecutionPolicy Bypass -File .\run_windows_native.ps1` from the fresh validation directory. It verifies the original seed and source, then generates and qualifies three identical compilers. The initial Windows cross-built seed is distinct from the final native fixed point. The distributed compiler is the final native executable, not that seed.
- To inspect the supplied Windows evidence without recompiling, run `python3 audit_R23.py` in the extracted outer Windows qualification folder. Full original generated bootstrap artifacts and detailed per-suite results are in the qualification archives. For Linux, compare D/E/F compiler artifacts to the recorded SHA-256 and inspect report.json and per-suite reports.
- For manual self-builds, run the known compiler from the source directory with the canonical driver path as input and a different output path. For faithful automated reproduction use the supplied runner; it controls naming, working directory, arguments and all checks.

A byte-identical fixed point means repeated compilation of the exact same compiler source with successive generated compilers produces the same executable bytes. It is strong reproducibility evidence, not proof that every possible program is correct.

## 5. Qualification and scope

Linux: each of D/E/F executes 10,000 generated semantic programs, 792 practical algorithm cases, 180 cross-feature cases, and 1,600 whitespace variants. All 10,972 core program binaries are byte-identical to their OPT98 baseline. Each generation also passes the 66 nested typed-local regressions, archived historical and spacing checks, comparison replay, and focused parser, ABI, relocation, dynamic operations, growth, fusion, argument stream, arithmetic/store packet and backend checks: **25,824** combined executions/checks/comparisons per generation. The independent source-built seed also passed native decoder exercises and 27,705 combined case checks and comparisons, excluding additional group/driver checks.

Windows: 53 preflight tests, 480 focused cases on each of seed, gen1, gen2, gen3, 10,000 semantic, 792 practical and 180 cross-feature cases on the final native compiler: **12,945 executions**, with zero failures on the included qualification. All 480 focused generated binaries match across the four tested compilers. The Linux and Windows test totals differ because their qualification harnesses and targets differ; do not compare them as interchangeable counts.

The 792 practical cases span 50 algorithm problem families; examples include array/hash-search, string scanning/counting, sorting, matrix search, graph reachability, dynamic programming, binary search and numerical algorithms. See the full corpus and expected outputs within the test archives.

The original Linux OPT116 regression was an omitted runtime-kind sidecar annotation for typed locals inside nested blocks. OPT117 fixes the traversal, restores all 66 focused regressions and passes the complete fixed-point validation. Windows R23 repairs the synchronous output call's pointer argument initialization and resolves the 50 previously failing practical programs; all source and binary hashes in the published qualification records refer to the repaired candidates.

## 6. Known limitations, debugging, and compatibility

- Compiler diagnostic fidelity is unfinished. An unrelated internal failure can be reported as an incorrect `ci prompt must be string` message or an unhelpful incomplete-program report. Do not interpret such reports as definitive proof of the source error. Capture the original source, exact compiler hash, command, stdout/stderr and exit code when reporting a defect. Use a small reproducible example.
- Some indexed text comparison behavior is known from the archived fixtures: a single-character indexed text equality example returns 0 even though the visually similar multi-character case returns 42. This is documented observed behavior, not a promise of intended language semantics. The native qualification suites are finite, and passing fixtures do not make every behavior desirable.
- Pre-existing Linux/Windows differences in inferred adjacent-numeric expressions and whitespace before the numeric terminator are documented in [Terseness](TERSE_SYNTAX.md); keep the terminator attached and use explicit valid boundaries.
- Windows size optimization, freestanding target certification, full V1 module parity and V2 editor integration remain separate development tasks. The V1 DevKit 1.0.3 remains in the [V1.0.2 release](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/1.0.2); it is not represented as tested against V2.
- Proposed 2.0.1 work: compiler-side stage-specific messages, actual source spans and error codes; compact human-readable stderr and optional structured diagnostics; negative tests and full requalification of any changed native compiler. VS Code should consume these diagnostics afterward.
- This is not a claim of third-party certification, formal program correctness, or support for architectures beyond the stated x86-64 Linux and Windows release targets.

## 7. Download integrity and evidence

Check the hashes in SHA256SUMS.txt before executing the compiler. On Linux, `sha256sum -c SHA256SUMS.txt` in the release-asset directory verifies listed files. On Windows, use `Get-FileHash -Algorithm SHA256 <file>` and compare the digest with the matching line. Platform ZIPs also include their internal SHA256SUMS.json.

| Compiler | SHA-256 |
|---|---|
| Linux OPT117 | `10dd5d46f2c5185de162ffb58e4fabf732ac4c918ef588fc52d40536ee158ac8` |
| Windows R23 | `a7e9fbe8caec0958806610ac5220507e77b5643a10f798cdd2d26637d38693af` |

The qualification JSONs identify the exact executable and coverage; the full qualification archives preserve repeatable runners and actual reported results. Release evidence aggregates the two qualification records, and the publication manifest binds release assets to tag 2.0.0. SHA-256 provides integrity checking, not publisher authentication by itself.

Repository: https://github.com/Griffin-Johnson-Dev/SLUG — release tag 2.0.0, merge commit a054ed7.
