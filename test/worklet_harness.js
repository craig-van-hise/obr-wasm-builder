import ObrModule from '../build/obr.js';

async function testHarness() {
    console.log("Initializing WASM module...");
    const Module = await ObrModule();
    console.log("WASM module loaded successfully.");

    const frames = 128; // Web Audio API quantum
    const numInChannels = 4; // k1OA is 4 channels
    const numOutChannels = 2; // Stereo output

    // Allocate memory
    const inSizeBytes = frames * numInChannels * 4; // 4 bytes per float
    const outSizeBytes = frames * numOutChannels * 4;

    const inPtr = Module._malloc(inSizeBytes);
    const outPtr = Module._malloc(outSizeBytes);

    console.log(`Memory allocated. inPtr: ${inPtr}, outPtr: ${outPtr}`);

    // Init OBR
    console.log("Initializing OBR (order 1, 48000 Hz)...");
    const initResult = Module._obr_init(1, 48000.0);
    if (initResult !== 0) {
        throw new Error(`_obr_init failed with result: ${initResult}`);
    }
    console.log("OBR initialized.");

    // Generate test signal (Dirac impulse on W channel - channel 0)
    const HEAPF32 = Module.HEAPF32;
    const inOffset = inPtr / 4;
    const outOffset = outPtr / 4;

    // Fill with zeros first
    HEAPF32.fill(0.0, inOffset, inOffset + frames * numInChannels);
    HEAPF32.fill(0.0, outOffset, outOffset + frames * numOutChannels);

    // Dirac impulse at index 0 on channel 0 (W), and some other samples
    for (let c = 0; c < numInChannels; c++) {
        HEAPF32[inOffset + c * frames + 0] = 1.0;
    }

    console.log("Processing audio...");
    Module._obr_process(inPtr, outPtr, frames);
    console.log("Processing complete.");

    // Read result
    let hasSignal = false;
    let sum = 0;

    for (let i = 0; i < frames * numOutChannels; i++) {
        const val = HEAPF32[outOffset + i];
        sum += Math.abs(val);
        if (Math.abs(val) > 1e-6) {
            hasSignal = true;
        }
    }

    if (!hasSignal) {
        console.error("❌ Output is completely empty (all zeros). Process failed!");
        process.exit(1);
    } else {
        console.log(`✅ Output contains processed audio (Sum of abs values: ${sum}).`);
    }

    Module._free(inPtr);
    Module._free(outPtr);
    console.log("Memory freed. Test passed!");
}

testHarness().catch(err => {
    console.error("Test failed:", err);
    process.exit(1);
});
