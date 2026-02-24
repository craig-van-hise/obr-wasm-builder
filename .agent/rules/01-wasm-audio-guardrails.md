# Wasm Audio Guardrails

## The Law of the Audio Thread
When writing the `src/obr_wrapper.cpp` implementation, the agent must adhere to strict real-time DSP principles. 
- The `_obr_process` function operates on the audio thread equivalent.
- Strictly forbidden from using `malloc`, `new`, `std::vector::push_back`, string concatenation, or any form of dynamic memory allocation inside this processing loop.
- The use of locking primitives such as mutexes, spinlocks, or any blocking system calls inside `_obr_process` is absolutely forbidden.

## Toolchain Hygiene
- Must always use `emcmake cmake` and `emmake make` to execute builds.
- Direct invocation of standard `cmake` or `make` binaries is strictly forbidden.
- All C-API functions exposed to JavaScript must be prefixed with an underscore and annotated with `extern "C" EMSCRIPTEN_KEEPALIVE`.
- Modification of `CMakeLists.txt` must assume strict `C++17` standard compliance.

## Abseil Defusing Protocol
- Whenever configuring the Abseil dependency, inject `-DABSL_MIN_LOG_LEVEL=100` into the compilation flags to eliminate the `absl::log_internal` undefined symbol errors.

| Rule Category | Enforced Constraint | Rationale |
|---|---|---|
| Real-Time DSP | Zero dynamic allocation in `_obr_process` | Prevents garbage collection or heap expansion pauses in the audio thread. |
| Thread Locking | No mutexes or spinlocks in `_obr_process` | Prevents audio dropouts caused by thread contention in the Worklet. |
| Toolchain Invocation | Mandatory use of `emcmake` and `emmake` | Ensures the CMake generation targets the `wasm32-unknown-emscripten` architecture. |
| FFI Exporting | Use `EMSCRIPTEN_KEEPALIVE` and `extern "C"` | Prevents Emscripten's dead-code elimination from stripping the wrapper API. |
| Abseil Patching | Mandate `-DABSL_MIN_LOG_LEVEL=100` | Silences OS-level logging functions that lack WebAssembly implementations. |
