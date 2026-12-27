# SLUG 2.1.0 diagnostics
## Reading an error
The compiler now uses a searchable set of coded diagnostic reasons with concrete descriptions. The code is a search term for the catalog, not a development checkpoint number. Coded compilation errors go to stderr and exit with status 66; a rejected program does not produce a new executable. A host or internal failure may still use a different error representation or exit status.
- **L**: source lexical structure (original module path, one-based physical line and character column).
- **P**: parser or callable-contract errors.
- **S**: name, type or scope resolution.
- **M**: modules, imports, exports and aliases.
- **O**: classes, traits and interfaces.
- **B**: native target generation or backend restrictions.
- **I**: compiler internals.
 
Lexical errors, parser-cursor diagnostics with a verified copied-source origin, and explicit binding/update diagnostics with preserved provenance report the real source path, one-based physical line, and one-based Unicode-character column. This can refer to an imported module or copied class source. The parser cursor indicates where parsing identified the problem; the correction may be just before it. These coordinates work on the first failed compilation. Some deeper semantic diagnostics and synthesized code still have no verified physical location; a labeled zero-based linked-source offset is **not** a physical file line or column.

### Examples
An opening bracket does not force all console output to be bracketed:
```slug
co[
```
SLUG L005 reports an unclosed explicitly opened square bracket at line 1, column 3. Either close the explicit bracket or use compact syntax such as `co42`, where valid.

```slug
co[z];
```
SLUG S002 names the undefined binding `z`. Declare or initialize it first.

```slug
~ab a{rv a;}co[ab[1,2]];
```
SLUG P167 states that the function expects one argument, but received two.

```slug
co[1$2];
```
SLUG P006 describes that the console expression must yield one value. `$` separates the integer values; it does not add them. Supply a postfix operator, for example `co[1$2+]`.

### Compiler errors versus program errors
The exception representation `ER(kind=..., message=..., payload=..., cause=..., suppressed=...)` is a public runtime behavior used by existing SLUG programs. Compiler diagnostics currently appear in the payload, with searchable codes. Program runtime errors remain distinct: a real invalid console-input prompt is a type error, whereas division by zero, indexing failures and cast failures retain their specific error kinds. A compiler defect should not be diagnosed as an unrelated user error merely to give a friendly message.

### Whitespace
Diagnostic coordinates describe the actual physical source, and therefore naturally shift when extra whitespace is inserted. This has no effect on successful parse, executable bytes or behavior. Strings preserve meaningful contents; comments and explicitly opened delimiters retain their grammar-defined interpretation. SLUG does not require all brackets or semicolons.

## Reading the location and details in VS Code

The Problems panel, editor underline and hover give a short, human-readable diagnostic. For example, for `co[` the compiler reports **L005 · Line 1, character 3**: the opening bracket is unmatched. A line is counted from 1, and character positions are also counted from 1, in the original saved file (Unicode characters, not bytes). The underline marks the offending bracket; the code is searchable in the diagnostic catalog. Click the Problems entry to jump to its location. For a dependency error, open the named source file instead of changing the calling file.

A typical original compiler record has the structure:

```text
ER(kind='user', message='user error', payload='hello.slg:1:3: SLUG L005: Unclosed square bracket. Add its matching ] or omit the entire optional bracket pair where SLUG allows it.', cause=nn, suppressed=[])
```

- **hello.slg:1:3** identifies the file, line 1 and character 3. A Windows drive-letter colon is part of the path, not the location.
- **L005** is the stable reason code. Search the catalog or use **SLUG: Search Diagnostic Codes** in VS Code.
- **Unclosed square bracket** describes the problem; the following sentence offers a possible correction. You can choose the appropriate valid SLUG syntax; do not assume all brackets or semicolons are required.
- **kind** describes the error category; **message** is its general description; **payload** contains the specific compiler message. **cause=nn** means no nested cause was attached; **suppressed=[]** means no additional suppressed errors are listed. Program-thrown ER records can have different values.
- The **SLUG V2** Output channel retains the raw compiler record and its progress markers (read, lower, parse, codegen, target format, write). A successful output byte count is informational, not an error.

If a physical position is not available, the Problems entry explicitly says so. The compiler locates parser errors when original-source provenance is available and preserves positions for explicit undefined binding references and ordinary immutable assignments. DevKit uses those compiler coordinates preferentially, converting Unicode-character columns to editor offsets. Where the compiler cannot supply a location, DevKit can sometimes infer a unique grammar location for missing declaration delimiters or conditional/loop markers. It labels such positions **editor inferred**, not compiler-provided. A small recent edit after a successful check may also be identified as a clue, never as a verified cause. Some callable-contract errors (for example P167/P182), invalid indexing (S167), and internally generated constructs still have no exact physical position. Do not treat a file-level underline as the error's true range. Read the reason and inspect the smallest relevant expression or declaration.

Example: if the compiler reports `hello.slg:3:4: SLUG P109: Expected ? after if.`, line 3, character 4 is the original parser cursor. Insert the condition marker immediately after `if`, even if the keyword is split across whitespace.


### Missing closing delimiters
The compiler reports the unmatched opening brace, which can be outside the block whose closer was deleted. DevKit may mark a likely insertion after the preceding statement when an orphaned else/else-if provides a unique grammar clue, or where a single closing brace was removed from the last successful source. The Problems message and Output preserve both the inferred insertion and the verified unmatched opener. This hint works on first compilation where the grammar clue is unique; it is not a proof that a specific repair was intended. For L004, the reported incompatible closer is the detection point, not necessarily the missing token. A deleted closing square bracket can be localized from an exact prior successful source, or a plausible insertion before the first statement delimiter after the unmatched opening bracket if that insertion restores delimiter balance. If the insertion is unclear, the editor points to the unmatched opener while retaining the compiler detection point. L005 missing square brackets use the same known-good deletion check. These are explicitly labeled editor hints, not compiler-reported source positions. Indentation is never used to determine language semantics.
