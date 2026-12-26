// Developer-only: builds denoise.wasm from denoise.c. Needs clang and wasm-ld (apt-get install clang lld).
import{execFileSync}from'node:child_process';import path from'node:path';import{fileURLToPath}from'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
execFileSync('clang',['--target=wasm32','-O3','-msimd128','-mbulk-memory','-ffast-math','-fno-builtin','-nostdlib','-Wl,--no-entry','-Wl,--strip-all','-Wl,-z,stack-size=65536','-o',path.join(here,'../../denoise.wasm'),path.join(here,'denoise.c')],{stdio:'inherit'});
