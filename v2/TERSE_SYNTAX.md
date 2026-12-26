# Terseness, inferred syntax and whitespace

[Project home](../README.md) · [Language guide](DOCUMENTATION_MASTER.md) · [Installation](INSTALL.md)

**Built-in terseness is a defining feature of SLUG, not a formatting requirement.** Write a readable, explicitly delimited program or crush supported syntax into a compact form. The parser determines token and expression boundaries using deterministic language rules rather than treating ordinary whitespace as a mandatory separator.

## Write in your preferred style

These are all valid V2 ways to print the integer 42. They generate identical executable bytes within each verified target:

```slug
co[42];
```

```slug
co 42
```

```slug
co42
```

Even `c o 4 2` generates the same executable in the tested releases. That last spelling demonstrates whitespace-transparent parsing; it is not a recommended style.

This also works across multiple statements and function boundaries:

| Explicit form | Terse form | Program output |
| --- | --- | --- |
| `co[7];co[8];` | `co7co8` | 7, then 8 |
| `a:=7;co[a];` | `a:=7coa` | 7 |
| `a:=20;b:=22;co[a b +];` | `a:=20b:=22coab+` | 42 |
| `~ab x{rv x;}co[ab[22]];` | `~abx{rvx}coab22` | 22 |
| `~ab x{co[x];}ab[22];` | `~abx{cox}ab22` | 22 |
| `l:=[7];co[l[0]];` | `l:=[7]col[0]` | 7 |
| `i:=0;wl ?i<3{co[i];i=i 1 +;}` | `i:=0wl?i<3{co[i]i=i1+}` | 0, 1, 2 on separate lines |
| `co[20$22+];` | `co20$22+` | 42 |

All eight pairs were compiled and executed with the exact Linux V2 OPT117 compiler and the exact Windows V2 R23 compiler in a hosted Win64 ABI diagnostic environment. Each pair produced the same binary bytes within its respective target. Linux and Windows executables are different formats; they are not expected to match each other byte for byte.

Text can also omit the outer console argument brackets and statement semicolon:

```slug
co'Hello, SLUG!'
```

This prints the same content as `co['Hello, SLUG!'];`. The two text spellings may select different static/dynamic output lowering paths and thus produce different executable bytes even though their output is equal.

## How the compiler determines what you mean

The V2 frontend implements **deterministic, bounded ambiguity resolution**, not a whitespace-sensitive grammar and not an unrestricted guess at the author's intentions.

- Scanning and punctuation-matching routines consume permitted layout whitespace without using it as a general token delimiter. Quoted literal content is handled separately.
- The expression parser recognizes known statement starts, declaration and assignment targets, block endings and EOF as possible expression boundaries. Console output accepts explicit bracketed expressions and inferred unbracketed expressions.
- Callable-name and argument recognition allow one inferred argument in supported contexts. The internal postfix representation tracks values and operators, allowing return parsing to infer a result list from surviving stack values.
- Resolution is contextual. Arithmetic, explicit grouping, local names and callable spellings have deterministic choices and constraints. Use punctuation when it supplies otherwise missing information, intentionally selects a grouping, or is required by the particular operation.

The implementation is in the platform-specific `n2_parser.slg` files (expression parsing `ex`, console parsing `pc`, call parsing `fc`, return parsing `rr`, and stack-value analysis `rl`). Both the original explicit parsing paths and later compact alternatives are present. Some early comments describing a strict subset predate the compact additions.

## Numeric ambiguity: whitespace is not a numeric separator

Writing adjacent numbers with spaces does not automatically create separate operands. For example, `co20 22` prints 2022. Use the numeric terminator `$` immediately after a digit run when you need to establish its end, or put the values in named locals.

```slug
co20$22+
```

Expected output: 42. Here `$` ends the number 20, leaving 22 as the next operand; postfix plus adds them. Alternatively, `a:=20b:=22coab+` is valid.

Do not assume `co[20 22 +]` means the same thing: the exact 2.0.0 implementations print 204 for that spelling and `co[2022+]` because they deterministically segment the crushed digit run. Explicit numeric boundaries are the reliable portable choice. A known 2.0.0 frontend limitation: separating a number from its `$` with an intervening space can fail on Linux, while the tested Windows checkpoint accepts it. Keep `$` attached to the preceding number. The same Linux behavior exists in the November native compiler and preserved OPT7R1/OPT98 checkpoints; full whitespace transparency in this edge case remains an improvement target.

## When brackets and semicolons matter

- **Outer call brackets:** many console operations and one inferred argument calls can omit them. Multiple argument calls may still require brackets and commas. For example, `~adxy{rvxy+}co[ad[20,22]]` returns 42; the explicit two-argument call is retained.
- **Structural punctuation:** brackets for constructing/indexing lists and maps, braces delimiting blocks, quotes in strings, and required operators are not just decoration. Do not remove them indiscriminately.
- **Statement terminators:** semicolons are optional when a boundary can be inferred by the implemented grammar, including many declarations, console expressions, returns and ordinary calls. Some statements still require them or need an explicit boundary in a compressed context. For example, `mu[m,'a',7];` uses a semicolon; removing it from the checked map example fails. In the loop above, keep the console brackets or use an explicit semicolon after `coi`.
- **Nested inferred calls:** some inferred call spellings work in an unbracketed expression but not inside an explicit outer argument group in 2.0.0. The tested `~abx{rvx}coab22` works, while `~abx{rvx}co[ab22]` does not.
- **Meaningful content:** spaces inside `'a b'` are text data. Deleting them changes the result to `ab`. Comment syntax and literal content must be respected.

SLUG's intended whitespace invariance does not equate to unconditional removal of grammatical symbols. Use readable source while learning or compact source when convenient. Neither expanded nor shortest spelling is imposed as the sole style.

## Verification scope and next work

The supplemental audit tried 51 positive syntax variants across 13 groups, of which 50 gave the intended output in both exact release compilers. It also recorded boundary and rejection cases, including the historical Linux/Windows divergence around a detached numeric terminator. Linux programs executed directly on Linux; the Windows compiler and generated PE programs executed via the existing strict hosted Win64 ABI diagnostic loader. This is documentation verification, not replacement native Windows certification.

See [machine-readable results](qualification/TERSE_SYNTAX_EVIDENCE.json) for compiler SHA-256 values, source text, output, exit codes, per-target binary hashes and historical comparison. The original 2.0.0 compiler binaries, release assets and fixed-point certification remain unchanged.

Future work should extend grammar and cross-platform regression suites to cover numeric-terminator whitespace, contextual implicit calls and statement boundaries, preserving meaningful literal content and never substituting a formatting rule for deterministic language decisions.
