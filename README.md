# Obr Wasm Builder

A high-performance WebAssembly compilation of the [Google Open Binaural Renderer (OBR)](https://github.com/google/obr). This project provides a C++ wrapper and a Wasm binary optimized for real-time spatial audio processing in a Web Audio API `AudioWorklet`.

## Project Structure
```text
/Users/vv2024/Documents/AI Projects/Spatial Audio/obr-wasm-builder
├── CMakeLists.txt
├── PRPs
|  └── # 0.md
├── llms.txt
├── src
|  ├── abseil_test.cpp
|  ├── main.cpp
|  └── obr_wrapper.cpp
└── test
   ├── package.json
   └── worklet_harness.js
```

## Features
- **SIMD Optimized**: Compiled with `-msimd128` for vector-accelerated DSP.
- **Lock-Free Architecture**: The C++ wrapper is designed for the AudioWorklet thread, with zero dynamic allocations or mutexes in the hot loop.
- **Ambisonics Support**: Supports up to 4th-order Ambisonics (25 channels).
- **Abseil & Eigen Integrated**: Seamlessly handles dependencies via CMake FetchContent.

## Setup & Compilation

### Prerequisites
- [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html)
- [CMake](https://cmake.org/download/)

### Build Instructions
1. Initialize the build directory:
   ```bash
   mkdir build && cd build
   ```
2. Configure with Emscripten:
   ```bash
   emcmake cmake ..
   ```
3. Compile:
   ```bash
   emmake make -j4
   ```
The output will be `obr.js` and `obr.wasm` in the `build/` directory.

## Testing
Run the Node.js test harness to verify the Wasm module:
```bash
node test/worklet_harness.js
```
This script instantiates the module, performs an Ambisonic-to-Binaural render on a synthetic Dirac impulse, and verifies the output energy.

## License
This project inherits licenses from [Google OBR](https://github.com/google/obr/blob/main/LICENSE) (BSD 3-Clause Clear).
