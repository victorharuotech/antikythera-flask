// Client-side cache of server samples. The server computes positions at evenly spaced
// moments; this module keeps a window of them just ahead of the crank and blends
// neighbouring samples so the canvas can redraw every frame without a request.

// Each field and the length of its cycle. null means it never wraps (it only grows).
const FIELDS = {
  sun: 360, meanSun: 360, moon: 360, moonTrue: 360, M: 360, node: 360, elong: 360,
  met: 235, cal: 940, sar: 223, exe: 669, eday: 365, games: 4,
  d: null, u: null,
};

/**
 * Blend two readings of a quantity that wraps around: a dial angle, or a position on a cycle.
 * a, b: readings at two neighbouring samples; t: 0 at a, 1 at b; period: cycle length (360 for degrees).
 * Must return a value in [0, period).
 */
export function lerpWrap(a, b, t, period) {
  // Menor caminho no ciclo: 359° → 1° anda +2°, não −358°. Sem isso o ponteiro dá uma volta
  // inteira para trás toda vez que cruza o zero (Áries, o fim da espiral de Saros etc.).
  const half = period / 2;
  const delta = ((b - a + half) % period + period) % period - half;
  const v = a + delta * t;
  return ((v % period) + period) % period;
}

function blend(a, b, t, jd) {
  const out = { jd, planets: {} };
  for (const [key, period] of Object.entries(FIELDS)) {
    out[key] = period === null ? a[key] + (b[key] - a[key]) * t : lerpWrap(a[key], b[key], t, period);
  }
  for (const key of Object.keys(a.planets)) out.planets[key] = lerpWrap(a.planets[key], b.planets[key], t, 360);
  return out;
}

export class Ephemeris {
  constructor() {
    this.buf = null;        // { start, step, count, samples, anomaly }
    this.inflight = null;   // { controller, start, end }
    this.anomaly = true;
    this.onError = () => {};
  }

  setAnomaly(on) {
    if (on === this.anomaly) return;
    this.anomaly = on;
    this.buf = null;
    this.abort();
  }

  /** Interpolated sample at jd, or null when the window doesn't cover it yet. */
  at(jd) {
    const b = this.buf;
    if (!b || b.anomaly !== this.anomaly) return null;
    const x = (jd - b.start) / b.step;
    if (x < 0 || x > b.count - 1) return null;
    const i = Math.min(Math.floor(x), b.count - 2);
    return blend(b.samples[i], b.samples[i + 1], x - i, jd);
  }

  /**
   * Make sure a window covering jd is loaded or on its way.
   * rate: signed days per second of playback (0 when paused or dragging).
   */
  ensure(jd, rate) {
    const speed = Math.abs(rate);
    const span = Math.max(speed * 3, 40);                       // about 3 s of playback, at least 40 days
    const step = Math.min(0.5, Math.max(0.02, span / 240));
    const count = Math.min(600, Math.ceil(span / step) + 1);
    const b = this.buf;
    if (b && b.anomaly === this.anomaly && step >= b.step / 2 && step <= b.step * 2) {
      const end = b.start + b.step * (b.count - 1), len = end - b.start;
      const ahead = rate >= 0 ? (end - jd) / len : (jd - b.start) / len;
      if (jd >= b.start && jd <= end && ahead > 0.3) return;    // covered with room to spare
    }
    if (this.inflight && jd >= this.inflight.start && jd <= this.inflight.end) return;
    this.abort();
    const realSpan = step * (count - 1);
    const start = rate > 0 ? jd - realSpan * 0.1 : rate < 0 ? jd - realSpan * 0.9 : jd - realSpan / 2;
    this.fetch(start, step, count);
  }

  abort() {
    if (this.inflight) this.inflight.controller.abort();
    this.inflight = null;
  }

  async fetch(start, step, count) {
    const controller = new AbortController(), anomaly = this.anomaly;
    this.inflight = { controller, start, end: start + step * (count - 1) };
    const url = `/api/ephemeris?start=${start}&step=${step}&count=${count}&anomaly=${anomaly ? 1 : 0}`;
    try {
      const res = await fetch(url, { signal: controller.signal });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || `Servidor respondeu ${res.status}`);
      if (anomaly === this.anomaly) this.buf = { ...body, anomaly };
    } catch (err) {
      if (err.name !== 'AbortError') this.onError(err);
    } finally {
      if (this.inflight && this.inflight.controller === controller) this.inflight = null;
    }
  }
}
