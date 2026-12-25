// Works out the shapes away from the page's own thread, so scrolling and typing never wait for them.
import { makeShape } from './world-shapes'

self.onmessage = async ({ data: { key, n, base } }) => {
  try {
    const s = await makeShape(key, n, base)
    self.postMessage({ key, shape: s }, [s.pos.buffer, s.col.buffer])
  } catch (e) {
    self.postMessage({ key, error: String(e?.message ?? e) })
  }
}
