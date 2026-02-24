const fs = require('fs');

async function inspectWasm(wasmPath) {
    if (!fs.existsSync(wasmPath)) {
        console.error(`Error: File not found at ${wasmPath}`);
        process.exit(1);
    }

    const buffer = fs.readFileSync(wasmPath);
    let module;
    try {
        module = await WebAssembly.compile(buffer);
    } catch (e) {
        console.error("Failed to compile WebAssembly module:", e.message);
        process.exit(1);
    }

    const exports = WebAssembly.Module.exports(module);
    const imports = WebAssembly.Module.imports(module);

    const exportNames = exports.map(e => e.name);
    const importNames = imports.map(i => i.name);

    let failed = false;

    console.log("All Found Exports:", exportNames);
    console.log("Checking required exports...");
    const requiredExports = ['_obr_init', '_obr_process', '_malloc', '_free'];
    for (const req of requiredExports) {
        const withoutUnderscore = req.startsWith('_') ? req.substring(1) : req;
        if (!exportNames.includes(req) && !exportNames.includes(withoutUnderscore)) {
            console.error(`❌ Missing required export: ${req} (also checked ${withoutUnderscore})`);
            failed = true;
        } else {
            console.log(`✅ Found required export: ${req}`);
        }
    }

    console.log("\nChecking forbidden imports...");
    const forbiddenImports = ['absl::log_internal', 'saveSetjmp', 'pthread'];
    for (const imp of importNames) {
        for (const forbidden of forbiddenImports) {
            if (imp.includes(forbidden)) {
                console.error(`❌ Found forbidden import: ${imp}`);
                failed = true;
            }
        }
    }

    console.log("\nChecking for stripped strings...");
    const testString = "This string should be stripped by dead code elimination";
    if (buffer.includes(Buffer.from(testString))) {
        console.error(`❌ Found forbidden string in binary: "${testString}"`);
        failed = true;
    } else {
        console.log(`✅ Forbidden string successfully stripped.`);
    }

    if (!failed) {
        console.log("✅ No forbidden imports found.");
        console.log("\nInspection PASS");
        process.exit(0);
    } else {
        console.error("\nInspection FAIL");
        process.exit(1);
    }
}

const wasmPath = process.argv[2];
if (!wasmPath) {
    console.error("Usage: node inspect.js <path-to-wasm>");
    process.exit(1);
}

inspectWasm(wasmPath);
