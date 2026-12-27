// Developer-only: builds denoise.wasm and masknet.wasm from the C files here. Needs clang and wasm-ld (apt-get install clang lld).
import{execFileSync}from'node:child_process';import path from'node:path';import{fileURLToPath}from'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
for(const n of['denoise','masknet'])execFileSync('clang',['--target=wasm32','-O3','-msimd128','-mbulk-memory','-ffast-math','-fno-builtin','-nostdlib','-Wl,--no-entry','-Wl,--strip-all','-Wl,-z,stack-size=65536','-o',path.join(here,'../../'+n+'.wasm'),path.join(here,n+'.c')],{stdio:'inherit'});
