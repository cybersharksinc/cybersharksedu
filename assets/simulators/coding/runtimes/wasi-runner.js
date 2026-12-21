/* Minimal WASI Preview 1 runner for stdin/stdout C teaching exercises.
 * This is not a general-purpose WASI filesystem implementation.
 */
export async function runWasi(binary, stdinText = '') {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const input = encoder.encode(stdinText);
  let position = 0;
  let memory;
  let stdout = '';
  let stderr = '';
  let exitCode = 0;
  const EXIT = Symbol('wasi-exit');

  function view() {
    return new DataView(memory.buffer);
  }

  function bytes() {
    return new Uint8Array(memory.buffer);
  }

  function readIovecs(iovs, count, callback) {
    const data = view();
    let total = 0;
    for (let i = 0; i < count; i += 1) {
      const pointer = data.getUint32(iovs + i * 8, true);
      const length = data.getUint32(iovs + i * 8 + 4, true);
      total += callback(pointer, length);
    }
    return total;
  }

  const wasi = {
    fd_read(fd, iovs, count, resultPointer) {
      if (fd !== 0) return 8;
      const total = readIovecs(iovs, count, (pointer, length) => {
        const available = Math.min(length, input.length - position);
        bytes().set(input.subarray(position, position + available), pointer);
        position += available;
        return available;
      });
      view().setUint32(resultPointer, total, true);
      return 0;
    },
    fd_write(fd, iovs, count, resultPointer) {
      if (fd !== 1 && fd !== 2) return 8;
      const total = readIovecs(iovs, count, (pointer, length) => {
        const text = decoder.decode(bytes().slice(pointer, pointer + length));
        if (fd === 1) stdout += text;
        else stderr += text;
        return length;
      });
      view().setUint32(resultPointer, total, true);
      return 0;
    },
    fd_fdstat_get(fd, pointer) {
      if (fd < 0 || fd > 2) return 8;
      const data = bytes();
      data.fill(0, pointer, pointer + 24);
      data[pointer] = 2; // character device
      return 0;
    },
    fd_seek() {
      return 29; // ESPIPE: standard streams cannot seek
    },
    fd_close(fd) {
      return fd >= 0 && fd <= 2 ? 0 : 8;
    },
    proc_exit(code) {
      exitCode = code;
      throw EXIT;
    }
  };

  const module = await WebAssembly.compile(binary);
  const instance = await WebAssembly.instantiate(module, {
    wasi_snapshot_preview1: wasi
  });
  memory = instance.exports.memory;
  if (!memory || typeof instance.exports._start !== 'function') {
    throw new Error('Compiled module is not a WASI command executable.');
  }

  try {
    instance.exports._start();
  } catch (error) {
    if (error !== EXIT) throw error;
  }

  return { stdout, stderr, exitCode };
}
