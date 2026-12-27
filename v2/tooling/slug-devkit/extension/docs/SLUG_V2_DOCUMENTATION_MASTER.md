# SLUG V2.1.0 Documentation Master

**Release:** 2.1.0 · **Date:** December 27, 2026 · **License:** Apache-2.0

This reference documents the exact qualified Linux E494 and Windows R164 native compilers. It is an evidence-backed reference, not an exhaustive specification or a formal proof of correctness.

## 1. Architecture and release identity

SLUG (Symbolic Low-Overhead Unified Grammar) is a compact compiled programming language with deterministic ambiguity resolution. Its native, self-hosted x86-64 compiler generates executable machine code directly: ELF64 on Linux and PE32+ on Windows. Ordinary compilation and running generated executables need no C compiler, Python interpreter, Node.js or LLVM installation. Python is used by optional qualification harnesses.

| Host | Release candidate | Compiler bytes | Fixed point |
|---|---|---:|---|
| Linux x86-64 | E494 | 1,631,673 | D494 = E494 and three additional native builds |
| Windows x86-64 | R164 | 7,761,920 | Original plus three byte-identical native builds |

The Linux compiler emits a 148-byte minimal ELF64. R164 emits a 1,536-byte minimal PE32+.

## 2. Installation and first program

Download the matching platform archive from the release assets. Extract to a writable directory. Verify the archive hash against SHA256SUMS.txt; on Windows keep Defender enabled, scan the extracted file before executing, and stop/report any detection. The compiler expects two arguments: an input source file and an output executable path.

Create a plain text file named `hello.slg`:

```slug
co42
```

Or use explicit grouping and a context terminator: `co[42];`. Both produce the same executable for the same target.

Linux:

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

Expected program stdout: 42 and a newline. Compiler progress output is separate. Quote paths containing spaces. Do not overwrite the input file with output. For installation in a user-local PATH directory see INSTALL.md. The V1 subcommand CLI (slug build, slug run, slug check, slug --version) is not the V2 two-path driver contract.

## 3. Language reference by verified example

### Compact syntax and whitespace invariance

Outside quoted literals and meaningful comment boundaries, ordinary layout whitespace is insignificant and does not separate values. Adding or removing spaces, tabs or line breaks where they are insignificant must not change the compiled program. Comments preserve their grammar-defined boundaries; adding a line break inside a line comment changes where that comment ends. String content, including spaces, is meaningful.

SLUG's deterministic terseness algorithm interprets compact forms. You are not required to write a bracket pair or a semicolon for every statement. Use explicit brackets and semicolons when the chosen construct requires them or when they make grouping and context boundaries clearer. Do not use whitespace as a delimiter between adjacent integer digits. For example:

```slug
co2475-;
co24$75-;
co12$-;
```

The individual expressions print 242, -51 and -12 respectively. The unmarked integer run before a binary postfix operator is split at the operand nearest the operator: 247 and 5 in the first case. An explicit dollar sign separates integer operands (24 and 75). A dollar sign before unary minus explicitly negates the preceding integer (12). A single-digit or decimal unary negative remains supported; use explicit delimiters for unambiguous multi-digit negation. Since whitespace is not a token separator, don't write `co24 75-` expecting 24 minus 75. For a sequence of console statements, `co2475-;co24$75-;co12$-;` explicitly terminates all three; this is included in the audited examples.

- `a:=value` declares/initializes; `a=value` reassigns. Demonstrated typed names include `@i` (integer) and `@s` (text). Text uses single quotes, booleans use `@b1`/`@b0`, and null is `nn`.
- Arithmetic is postfix, such as `ab+` with two local bindings or `20$22+` with two explicit integers. Comparisons use question-mark conditions and infix comparison operators. Do not assume C/Python infix arithmetic precedence.
- Lists use `[...]`, zero-based indexing, nested elements, and indexed updates. `ln[value]` queries length.
- Maps can be initialized with `[:]`. Included examples use `mu[map,key,value]`, `mg[map,key]`, `in[key,map]`, indexed insertion and runtime type checks with `ty[value]`.
- Functions use `~name parameters { ... }` with `rv` for return and `name[arguments]` for invocation. Lambdas use `lb` and demonstrated callable invocation uses `!`.
- Conditionals use `if ?condition{...}`, `ei`, `ee` or a concise question-mark conditional. While loops use `wl` and `cl` continues.
- Import with `>'module.slg':ALIAS` and call `ALIAS.function[arguments]`. Tested standard modules include `@std/sys`, `@std/fs`, list, time, random and networking operations in the supplied SALT V2 suite. No claim of complete V1 module parity.

The following 48 example files were rerun with the exact native Linux and hosted Windows compilers and matched by source/output hash to the corresponding programs in the actual Windows native qualification. The single-character indexed text equality case was corrected from an outdated expected 0 to the verified result 42. Three additional compact/nearest-operator/mirrored-comparison examples passed in Linux and hosted Windows; the native qualification independently covered those feature families. See EXAMPLES_AUDIT.json for the exact evidence labels.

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

### 22. Single-character indexed text equality

Case: `cond_idx_text_base`

```slug
~aa a {if ?a[0]=='x'{rv 42;}rv 0;}co[aa[['x']]];
```

Expected stdout:

```text
42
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



### Additional verified compact examples

- `co42` produces 42.
- `co2475-;co24$75-;co12$-;` produces 242, -51, -12 on separate lines.
- `~aa a {if ?'xy'==a[0]{rv 42;}rv 0;}co[aa[['xy']]];` produces 42, resolving the previously documented mirrored string comparison difference.

## 4. Native compiler self-hosting and repeatable qualification

A fixed point means successive compilers built from the same source produce identical executable bytes. This is reproducibility evidence, not a proof of universal program correctness.

Linux E494 SHA-256: `5de362b793de66c21a90a54810856c78a83ed26cfa2dc1681621eb43a1771f92`. D494 and E494 match, followed by three more byte-identical native builds. Windows 2.1.0 must pass an independent native fixed point.

## 5. Qualification and scope

Linux E494 passed all 19,199 original/multi-layout regression groups, three additional native compiler generations, all seven SALT layouts of 272 assertions, 30 targeted diagnostics, 228 original source-position checks, 14 independent benchmark programs at three inputs each, and 72 additional interaction groups in two layouts. All 19,199 regression groups produced byte-identical layouts. Eleven documented historical oracle disagreements are retained, not hidden.

Large native text-key maps retain their public insertion/look-up syntax and ordering while optionally attaching a collision-safe auxiliary index. Typed function contracts check the runtime value kind rather than interpreting a reference as an integer. Checked loop transformations preserve the unoptimized fallback if proof of bounds or arithmetic safety fails.

The Linux lazy-zero optimization is limited to fresh anonymous-arena allocations whose unused tail is already zero, preserving existing mutable aliases, old values, and normal fallback behavior. It is not a new language syntax.

If adjacent scalar and indexed operands create a callable-shaped ambiguity (such as `h a[i]` being compacted to `ha[i]`), write a distinct intermediate binding such as `v:=a[i];h=h v+;`. Whitespace still does not separate tokens or adjacent digits; the language uses explicit grammar boundaries.

## 6. Diagnostics, debugging and compatibility

2.1.0 includes 614 cataloged diagnostic codes, categorized by lexer, parser, scope, modules, object/class, backend and internal errors. Messages identify missing names, invalid delimiters, argument counts and provide corrective context.

- Lexical errors report original source path, physical line and character column even with imported files.
- Parser-cursor and explicit binding/update diagnostics report verified original path, line and Unicode-character column when provenance is available. Some deeper and synthesized errors have no location or only labeled linked-source offsets.
- Compiler diagnostics are emitted on stderr inside the public ER representation. DevKit 2.0.12 renders the diagnostic code and message, prefers verified source coordinates, and can suggest a likely missing closing bracket or brace separately from the original compiler detection location. Full original-source coverage of all synthesized and deeper semantic errors remains future work.
- The compiler's ordinary diagnostic exit status is 66. Internal/host failures can have different statuses. Record the exact compiler SHA-256, small source reproducer, command, stderr and exit status when reporting a defect.
- Three invalid structured-error indexing operations that caused crashes now receive explicit S003 diagnostics; structured-error field indexing is not claimed implemented.
- VS Code V1 DevKit compatibility with this native V2 two-path interface has not been qualified. Full V1 module parity and other architectures are not claimed.

See DIAGNOSTICS_GUIDE.md and DIAGNOSTIC_CATALOG.json. The user's installed editor extension need not change to run the native compiler directly.

## 7. Download integrity and evidence

Verify the release asset digests using SHA256SUMS.txt. SHA-256 checks integrity, not publisher identity or absence of malware.

| Compiler | SHA-256 |
|---|---|
| Linux E494 | 5de362b793de66c21a90a54810856c78a83ed26cfa2dc1681621eb43a1771f92 |
| Windows R164 | 3c51dfaf6a064cd5da1232d3ce23e62013f8dbabc5aadfaded8248e853371df7 |

Release qualification reports are project-authored evidence, not third-party certificates or code signatures. The source and binary manifests bind the exact qualified bytes; the publication manifest is for the maintainer-reviewed 2.1.0 assets. No repository publication or tag is claimed before the maintainer publishes them.

Repository: https://github.com/Griffin-Johnson-Dev/SLUG
