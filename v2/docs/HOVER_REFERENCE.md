# SLUG V2 interactive language reference

This is the quick reference used by DevKit hover and completion. All 54 complete core examples compile and run on the qualified native Linux compiler and have matching results with the Windows compiler executed in a hosted PE environment. Module examples are contextual call fragments; import the relevant module and provide the arguments indicated. The exact compiler is the authority for valid grammar and target capabilities. Whitespace outside strings is not an operand delimiter.

## Language constructs

### `if` — Conditional (if)

Evaluate the condition introduced by ?. If it is true, execute the block; otherwise skip it or take the next ei/ee branch. The condition uses comparison syntax (for example a==1), not an assignment. Braces group the branch body.

```slug
a:=1; if ?a==1{co42} ee{co0}
```

### `ei` — Alternative conditional (else if)

Test another condition only when the preceding if/ei branches were not selected. Several ei branches are allowed; the first matching branch runs. Use ee for the optional unconditional fallback. The example prints 2.

```slug
a:=2; if ?a==1{co1} ei ?a==2{co2} ee{co0}
```

### `ee` — Fallback branch (else)

Execute this unconditional block when the preceding if/ei chain did not select a branch. It has no separate condition. The example prints 0.

```slug
a:=0; if ?a==1{co1} ee{co0}
```

### `wl` — While loop

Re-evaluate the condition before each iteration; repeat the block while it remains true. This example prints 0, 1 and 2. Update the loop state to avoid an unintended infinite loop; bl exits, and cl skips to the next condition check.

```slug
i:=0; wl ?i<3{co[i];i=i1+;}
```

### `fl` — For loop / for each

Repeat a block for the supplied iteration form. In this example, i receives each element of the list in order and prints 1, 2 and 3. SLUG also supports numeric repetition and ranges. The iteration binding is not the same as the numeric index unless an index/range form is used.

```slug
fl i [1,2,3]{co[i]}
```

### `rv` — Return from function

Finish the current function or lambda and return the specified value to its caller. A bare rv returns without an explicit value where permitted. It is not console output: the caller chooses how to use the returned value. The example prints 42 only because co prints the result.

```slug
~ab a{rv a;} co[ab[42]];
```

### `bl` — Break loop

Exit the innermost active loop immediately. Execution continues after the loop rather than returning from the entire function. The example stops when a reaches 3 and then prints 3.

```slug
a:=0;wl ?a<5{a=a1+;if ?a==3{bl}}co[a];
```

### `cl` — Continue loop

Skip the remainder of the current iteration and proceed to the next loop iteration. In a while loop, ensure the loop state still advances. The example prints 1 and 3, skipping 2.

```slug
a:=0;wl ?a<3{a=a1+;if ?a==2{cl}co[a];}
```

### `tr` — Try block

Execute the protected block and allow a matching catch (ca) to handle a structured runtime error raised inside it. An optional finally (fn) block performs follow-up work. This is a statement beginning with tr{...}; a declared function named tr called with tr[...] is not a try block.

```slug
tr{er'failure'}ca e{co[e]}fn{co'finished'}
```

### `ca` — Catch structured error

Handle an error raised by the preceding try block. The binding e receives the structured ER error record, including its kind, message and payload. Printing it displays the error value. A catch handles runtime errors, not compiler errors in invalid source.

```slug
tr{er'failure'}ca e{co[e]}
```

### `fn` — Finally block

Run the finalization block associated with a try/catch sequence, for example to release resources or perform cleanup. In this example the catch prints the error and the finally block prints finished.

```slug
tr{er'failure'}ca e{co[e]}fn{co'finished'}
```

### `er` — Raise a structured runtime error

Raise an error from a running program. The text becomes error payload in a structured ER record; control transfers to a suitable catch, otherwise the program fails. Use it to report a violated runtime condition, rather than treating the value as ordinary console output.

```slug
tr{er'failure'}ca e{co[e]}
```

### `lb` — Lambda / anonymous callable

Create a callable without declaring a named function. The parameters follow lb and the braces contain its body. Store or pass the callable as a value; invoke a callable binding with !f[arguments]. Here the lambda returns 42.

```slug
f:=lb z{rv z};co[!f[42]];
```

### `co` — Console output

Print a value to standard output followed by a newline. The compact co42 and explicit co[42] are equivalent. Pass a list as one value to display the list; separate output statements for separate lines. Optional delimiters can be used when they clarify grouping.

```slug
co42;co[42];
```

### `ci` — Console input

Read input from the console as text. An optional text prompt is displayed before input; use ci[] without a prompt. The result can be stored, compared or explicitly converted when a numeric value is needed. A non-text prompt is not valid.

```slug
a:=ci['Name: '];co[a];
```

### `ln` — Length of a value

Return the length of a supported value. Lists count elements, text counts Unicode characters rather than UTF-8 bytes, and a byte sequence counts bytes. Use ln[list] to determine an appropriate loop boundary. Lists are indexed from zero.

```slug
co[ln[[1,2,3]]];co[ln['é']];
```

### `ty` — Runtime type

Inspect the runtime kind of a value. This is a runtime query, not a declaration or conversion; it can help generic code distinguish integer, text, list and other supported values. The integer example prints i.

```slug
co[ty[42]];
```

### `by` — Byte-sequence construction

Create or convert to a sequence of bytes. A byte sequence is distinct from a text string, so its length measures bytes rather than characters. Useful for binary file and network data. The ASCII example produces two bytes.

```slug
co[ln[by['AB']]];
```

### `mu` — Map update / insertion

Set a map entry by key, inserting a new entry or updating the existing one. Arguments are the map, key and value, in that order. The map is mutated; mu is not simply an arithmetic result. The example retrieves 42 afterwards.

```slug
m:=[:];mu[m,'key',42];co[mg[m,'key']];
```

### `mg` — Map read

Retrieve a value from a map by key. Arguments are the map and key. Check key membership with in[key,map] if the entry may be missing. The example retrieves 42.

```slug
m:=['key':42];co[mg[m,'key']];
```

### `in` — Membership test

Return a Boolean for membership in a supported collection. For a list this tests whether an element is present; for a map it tests key membership. The order is item first, collection second. The example prints true.

```slug
co[in[2,[1,2,3]]];
```

### `iv` — Map value membership

Test whether a value occurs among the entries of a map (not whether the map contains that key). Return a Boolean. The second argument must be a map. The example prints true because 2 is a stored value.

```slug
m:=['a':2,'b':3];co[iv[2,m]];
```

### `sl` — Sort a list

Sort a supported list in ascending order. This operation mutates the supplied list and returns the sorted list; use a separate copy if the original order matters. The integer example prints [1,2,3].

```slug
a:=[3,1,2];co[sl[a]];
```

### `nn` — Null value

Represent an absent or null value. Unlike a numeric zero, Boolean false, empty string or empty list, nn has its own runtime kind. Use it when an operation intentionally has no value.

```slug
co[nn];
```

### `@b1` — Boolean true

The Boolean literal true. It is distinct from an integer or text containing the word true. Use Boolean values in conditions and expressions requiring a Boolean.

```slug
co[@b1];
```

### `@b0` — Boolean false

The Boolean literal false. It is distinct from numeric zero or the text false. It represents the negative outcome of a condition or Boolean operation.

```slug
co[@b0];
```

### `$` — Explicit integer delimiter

Separate explicit integer operands where adjacent digits would otherwise form a compact run. The examples print 242, -51 and -12. Ordinary whitespace never separates integer digits; the nearest-operator rule handles compact expressions. Use $ before unary minus to negate the entire preceding multi-digit integer.

```slug
co2475-;co24$75-;co12$-;
```

### `:=` — Binding declaration

Declare and initialize a binding with a value. SLUG can infer its runtime kind; annotate a name when a typed declaration is appropriate. Use = for reassignment of an existing binding.

```slug
a:=42;co[a];
```

### `::=` — Immutable binding declaration

Declare and initialize a binding that cannot be reassigned. It is useful for constants. This describes the binding, not a blanket claim that every referenced collection is deeply immutable.

```slug
a::=42;co[a];
```

### `=` — Reassignment

Assign a new value to an existing mutable binding. This is different from := which declares a binding, and == which compares values in a condition. Indexed assignment such as a[0]=42 updates an existing indexed element.

```slug
a:=1;a=42;co[a];
```

### `~` — Named function declaration

Declare a named callable. A two-letter function name follows ~, then the parameters and the function body. Invoke it with name[arguments]; rv sends a result to the caller. Parameter lists may be compact, according to the compiler’s syntax rules.

```slug
~ab a{rv a;}co[ab[42]];
```

### `+` — Postfix addition

Apply addition to the two preceding operands. SLUG uses postfix arithmetic: operands come before the operator. The integer delimiter $ separates adjacent integer operands; whitespace does not. The example prints 42. Supported addition may also operate on text and other compatible kinds.

```slug
co[20$22+];
```

### `-` — Postfix subtraction / negation

Subtract the right operand from the left operand, or explicitly negate one integer with $-. The two examples print -51 and -12. Use explicit delimiters whenever you need to disambiguate multi-digit operands.

```slug
co24$75-;co12$-;
```

### `*` — Postfix multiplication

Multiply the preceding two numeric operands. In compact form, use $ to separate two integer values if needed. The example prints 42.

```slug
co[6$7*];
```

### `/` — Postfix division

Divide the first numeric operand by the second, producing a quotient that can be fractional. The example is approximately 2.3333333333333335. Use // for integer quotient; division by zero is a runtime error.

```slug
co[7$3/];
```

### `//` — Integer quotient

Divide two integer operands and return the integer quotient rather than a fractional value. The positive-integer example prints 2. Use % for the remainder.

```slug
co[7$3//];
```

### `%` — Postfix remainder

Return the remainder after dividing the first integer operand by the second. For these positive integers, 7 divided by 3 leaves 1. Zero divisors cause an error.

```slug
co[7$3%];
```

### `^` — Postfix exponentiation

Raise the left numeric operand to the power of the right operand. In postfix order 2$3^ means two cubed, so the example prints 8.

```slug
co[2$3^];
```

### `?` — Conditional marker

Introduce a condition for a compact conditional or after if, ei or wl. Execute a conditional block when its condition holds. Comparisons use infix syntax inside conditions; arithmetic elsewhere uses postfix operators.

```slug
a:=42;?a==42{co[a];}
```

### `==` — Equality comparison

Test whether two values compare equal. Use this inside conditions rather than =, which changes a binding. The example selects the true branch.

```slug
if ?2==2{co42}
```

### `!=` — Inequality comparison

Test whether two values compare unequal. If the comparison is true, the conditional branch runs.

```slug
if ?1!=2{co42}
```

### `<` — Less-than comparison

Compare two orderable values and test whether the left value is smaller. Frequently used in loop boundaries, such as i<ln[list].

```slug
if ?1<2{co42}
```

### `<=` — Less-than-or-equal comparison

Test whether the left value is smaller than or equal to the right value. Equality is included, unlike the strict < comparison.

```slug
if ?2<=2{co42}
```

### `>` — Greater-than comparison

Test whether the left value is larger than the right value. In other contexts > also introduces an import, so its meaning depends on the grammar.

```slug
if ?2>1{co42}
```

### `>=` — Greater-than-or-equal comparison

Test whether the left value is larger than or equal to the right value. Equality is included, unlike the strict > comparison.

```slug
if ?2>=2{co42}
```

### `!` — Invoke a callable binding

Invoke a callable stored in a binding. This is distinct from declaring the lambda itself; arguments follow the callable name in brackets. Here the lambda is applied to 42. Other exclamation-mark forms, such as !=, have different meanings.

```slug
f:=lb z{rv z};co[!f[42]];
```

### `[` — Square brackets

Depending on context, brackets delimit a list literal, an indexed access, a call argument list or an explicitly grouped operand. This example creates a list and accesses index 0. Some brackets are optional in terse syntax, but any explicit opening delimiter must match its closing delimiter.

```slug
a:=[1,2,3];co[a[0]];
```

### `]` — Closing square bracket

Close a previously opened square-bracket group. Nested brackets close the innermost open group first. Many compact expressions omit optional pairs entirely; a partially written pair is a structural error.

```slug
a:=[1,2,3];co[a[0]];
```

### `{` — Block opener

Start a body or grouped block, such as a conditional, loop, function or try statement. The matching } ends the block.

```slug
if ?1==1{co42}
```

### `}` — Block closer

End the innermost explicitly opened block. A following ei or ee may continue an if chain; a following ca or fn may continue a try sequence.

```slug
if ?1==1{co42}
```

### `;` — Explicit context delimiter

End the current statement or parsing context explicitly. It is optional in many unambiguous compact forms, but useful when nearby expressions might otherwise be interpreted together. Whitespace alone does not delimit adjacent operands.

```slug
co42;co7;
```

### `@i` — Integer type annotation / cast

Specify an integer kind for a typed binding, or use the type marker in a supported conversion context. An annotation places a type contract on the declaration; conversion acts on a value.

```slug
a@i:=42;co[a];
```

### `@s` — Text type annotation / cast

Specify the text kind in a declaration or supported conversion. SLUG text literals are single-quoted and preserve meaningful whitespace within the quotes.

```slug
a@s:='hello';co[a];
```

### `@f64` — 64-bit floating-point type

Specify a 64-bit floating-point numeric kind in a typed declaration or supported conversion. Floating-point values can represent fractional quantities, but rounding is inherent to finite-precision floating-point arithmetic.

```slug
a@f64:=2.5;co[a];
```

## Standard-library examples

### @std/sys

#### `av` — Process arguments

Access the current program’s argument list, useful for command-line tools. The alias SY is chosen by the import; use your own declared alias.

```slug
SY.av[]
```

#### `pf` — Platform information

Query the platform information exposed by the native system module. Useful for platform-dependent behavior without inferring the platform from a file extension.

```slug
SY.pf[]
```

#### `cw` — Working directory

Read the current process working directory. Relative file paths are normally interpreted relative to this directory; it may differ from the executable directory.

```slug
SY.cw[]
```

#### `ev` — Environment value

Read a named environment-variable value from the current process environment. This is a query, not an assignment. Account for a variable potentially being absent.

```slug
SY.ev['NAME']
```

#### `pc` — Run process with argv

Request execution of a process using the supplied argument list. Each argument is separate rather than a single shell command line. Use only when intentionally launching a program.

```slug
SY.pc[argv]
```

### @std/fs

#### `ft` — Read text

Read file content as text from the supplied path. Use fr for binary bytes; account for filesystem errors such as a missing file.

```slug
FS.ft[path]
```

#### `fw` — Write file

Write the supplied value to the indicated file. This changes the filesystem and may replace existing content. Use an appropriate path and confirm you intend to write it.

```slug
FS.fw[path,value]
```

#### `fr` — Read bytes

Read file content as binary bytes. Unlike text reads, this is intended for binary formats and exact byte data.

```slug
FS.fr[path]
```

#### `fa` — Append file

Append the supplied data to the indicated file rather than treating it as a text read. This changes the file; use an explicit intended destination.

```slug
FS.fa[path,value]
```

#### `fm` — File metadata

Query the filesystem metadata available for the supplied path rather than loading its contents. Missing or inaccessible paths may fail.

```slug
FS.fm[path]
```

#### `md` — Create directory

Create a directory at the specified path. This changes the filesystem; handle an existing name or inaccessible parent as appropriate.

```slug
FS.md[path]
```

#### `rm` — Remove file

Remove the specified filesystem entry. This is a destructive operation; confirm the exact path and use only when deletion is intended.

```slug
FS.rm[path]
```

### @std/list

#### `ap` — Append item

Append one value to the end of the list, mutating that list. The first argument is the destination list and the second is the new element.

```slug
LI.ap[list,value]
```

### @std/time

#### `mt` — Monotonic time

Query a monotonic clock for measuring elapsed time. Compare two readings rather than interpreting one as a wall-clock date.

```slug
TI.mt[]
```

#### `tm` — Wall-clock time

Query the current wall-clock time. Unlike a monotonic timer, it may be affected by adjustments to the system clock.

```slug
TI.tm[]
```

#### `wt` — Wait

Suspend the calling program for the specified duration in seconds. A fractional value specifies a shorter wait.

```slug
TI.wt[.01]
```

### @std/rand

#### `en` — Entropy bytes

Request the indicated number of entropy bytes from the platform source. The result is byte data; the example requests 32 bytes. This is not a reproducible seeded random sequence.

```slug
RA.en[32$]
```

### @std/net

#### `so` — Create socket

Create a socket handle for further networking operations. A created socket is not automatically connected or listening; close the handle when finished.

```slug
NE.so[]
```

#### `bn` — Bind socket

Bind the socket handle to a local address and port. Here loopback restricts the address to this machine and port 0 requests an available port.

```slug
NE.bn[s,'127.0.0.1',0]
```

#### `ls` — Listen

Put the bound socket into listening mode with a requested connection backlog. This prepares a server socket for incoming connection operations.

```slug
NE.ls[s,4]
```

#### `gp` — Bound port

Query the local port assigned to the socket. Especially useful after binding to port 0, when the operating system chooses the port.

```slug
NE.gp[s]
```

#### `sc` — Close socket

Close the supplied socket handle and release its associated resources. Do not continue using the closed handle.

```slug
NE.sc[s]
```
