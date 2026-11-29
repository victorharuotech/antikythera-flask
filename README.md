# Antikythera Mechanism · Flask

An interactive model of the ancient Greek geared calculator. Python (Flask) computes the sky
and the calendar cycles; JavaScript draws the dials on a canvas.

## Run

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python app.py
```

Open http://localhost:5050.

## Test

```bash
.venv/bin/python -m unittest discover -s tests -v
```

## How it fits together

| File | Role |
|---|---|
| `astro.py` | Calendars, Sun/Moon/planet longitudes, Metonic/Saros cycles, eclipse prediction. No Flask. |
| `app.py` | JSON API over `astro.py`, plus the page. |
| `static/js/ephemeris.js` | Fetches a window of samples ahead of the crank and interpolates between them. |
| `static/js/dials.js` | Canvas drawing of the front, back and gear-train views. |
| `static/js/app.js` | Crank, playback, controls, readouts. |

### API

- `GET /api/ephemeris?start=JD&step=0.25&count=200&anomaly=1`: evenly spaced pointer positions (step ≤ 0.5 day, count ≤ 600).
- `GET /api/state?jd=JD`: panel readouts, including the next predicted eclipse.
- `GET /api/saros/<cycle>`: eclipse glyphs for the 223 cells of one Saros cycle.
- `GET /api/date?y=205&m=4&d=28&era=BC`: calendar date to Julian Day (Julian calendar before 1582).
- `GET /api/presets`: Julian Days for today, the 205 BC epoch and the shipwreck.

Bad input returns `400` with `{"error": "..."}` saying what to change.
