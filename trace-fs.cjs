// Preload with NODE_OPTIONS="--require ./trace-fs.cjs".
// Logs every fs.promises.readFile under .next/cache/fetch-cache that fails
// with ENOENT. With isrFlushToDisk: false nothing is written there, so every
// such read is wasted work on the libuv thread pool.
const fs = require("node:fs");
const path = require("node:path");

const marker = `${path.sep}cache${path.sep}fetch-cache${path.sep}`;
const readFile = fs.promises.readFile;
let count = 0;

fs.promises.readFile = async function (file, ...rest) {
  try {
    return await readFile.call(this, file, ...rest);
  } catch (err) {
    if (err && err.code === "ENOENT" && String(file).includes(marker)) {
      count += 1;
      console.log(`[trace-fs] fetch-cache read failed (ENOENT) #${count}: ${file}`);
    }
    throw err;
  }
};
