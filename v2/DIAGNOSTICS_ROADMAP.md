# Compiler diagnostics roadmap

First preserve exact qualified source and binaries. Implement fixes on a separate development branch; no silent changes to certified artifacts.

1. Trace error sites in lexer, parser, name resolution, type checking, import loading, code generation, and runtime. Find all paths that emit the ci prompt error and distinguish real ci failures from internal errors.
2. Replace generic fallback text with stage-specific codes and messages. Report actual failure and what was expected, alongside filename, byte offset, line/column and source range. Preserve meaningful whitespace inside literals; location information must not alter semantics or generated binary bytes.
3. Keep the default human-readable stderr compact. Add an opt-in structured format (e.g. JSON Lines with severity, code, phase, message, file, start/end). No JSON library required if simple escaping is implemented reliably. Keep developer crash trace optional, keep stdout reserved for existing compiler output.
4. Add negative tests: unclosed delimiter/string, unexpected token, undefined name, arity mismatch, invalid operand, missing module, true ci type failure, internal failure. Validate correct code, span, stderr and nonzero exit; test both Windows and Linux. Preserve positive core, whitespace and binary-output gates; re-certify self-hosting when compiler bytes change.
5. VS Code extension: run the compiler in check/diagnostic mode, map source spans to squiggles and Problems, and navigate to sources. Keep syntax coloring, editor hints and completions in extension.
