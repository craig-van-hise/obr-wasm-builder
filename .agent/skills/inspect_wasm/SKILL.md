---
name: inspect_wasm_symbols
description: Analyze the compiled WebAssembly binary header to ensure required functions are correctly exported and forbidden OS-level symbols have been stripped.
---

# Inspect WASM Symbols

**Goal**: Analyze `obr.wasm` binary payload.
**Requirements**:
1. Programmatically assert that `_obr_init` and `_obr_process` function signatures are present in the export list.
2. Assert that no undefined external symbols related to `absl::log_internal`, `saveSetjmp`, or POSIX pthread implementations are present in the imports list.

**Execution**:
Run the `inspect.js` script in this directory using Node.js:
`node .agent/skills/inspect_wasm/inspect.js path/to/obr.wasm`
