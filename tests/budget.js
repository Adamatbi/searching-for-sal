// Per-page GPU allocations. Install via evaluateOnNewDocument in a test browser.
// Count immutable texture storage, mip levels, buffers and MSAA renderbuffers.
// Shader binaries and browser/driver internals are outside of these counters.
{
  const gl = WebGL2RenderingContext.prototype,
    allocated = new WeakMap(),
    bound = {},
    group = {};
  const size = new Map([
    [gl.R8, 1],
    [gl.DEPTH_COMPONENT16, 2],
    [gl.RG8, 2],
    [gl.R16F, 2],
    [gl.RGBA16F, 8],
    [gl.RGBA32F, 16],
  ]);
  function track(name, handle) {
    const f = gl[name];
    gl[name] = function (...args) {
      handle(...args);
      return f.apply(this, args);
    };
  }
  function record(tag, target, n) {
    const key = bound[target];
    if (!key) return;
    group[tag] = (group[tag] || 0) + n - (allocated.get(key)?.n || 0);
    allocated.set(key, { tag, n });
  }
  for (const k of ['Texture', 'Renderbuffer', 'Buffer']) {
    track('bind' + k, (t, v) => (bound[t] = v));
    track('delete' + k, (v) => {
      let info = allocated.get(v);
      if (info) {
        group[info.tag] -= info.n;
        allocated.delete(v);
      }
    });
  }
  track('bufferData', (t, d) => record('buffers', t, d.byteLength || d));
  track('texStorage2D', (t, l, f, w, h) =>
    record(
      'textures',
      t,
      (w * h * (size.get(f) || 4) * (t === gl.TEXTURE_CUBE_MAP ? 6 : 1) * (1 - 4 ** -l) * 4) / 3,
    ),
  );
  track('renderbufferStorage', (t, f, w, h) => record('targets', t, w * h * 4));
  track('renderbufferStorageMultisample', (t, s, f, w, h) => record('targets', t, s * w * h * 4));
  window.budget = () => ({ ...group, heap: performance.memory?.usedJSHeapSize });
}
