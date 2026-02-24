---
description: /build-wasm Deterministic testing pipeline to validate WebAssembly output
---

# WASM Build Test Pipeline

**Trigger**: `/build-wasm`

The agent acts as a release engineer verifying a deterministic WASM build.
Execution standards:
1. Clean the build directory to prevent CMake cache poisoning.
2. Execute configuration phase using Emscripten CMake wrapper (`emcmake cmake ..`).
3. Execute compilation phase using multi-core processing (`emmake make -j4`).
4. Verify the existence and file size of the emitted `obr.wasm` binary to ensure the linkage stage succeeded without undefined symbol fatal errors.
