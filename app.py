"""Servidor Flask do Mecanismo de Anticítera (Flask server for the Antikythera Mechanism).

Python owns the astronomy (astro.py); the browser only draws. Because the dials animate at
60 frames a second, the client asks for a window of samples ahead of the current date
(/api/ephemeris) and interpolates between them, instead of calling the server every frame.
"""
from __future__ import annotations

import math

from flask import Flask, jsonify, render_template, request, send_from_directory

import astro

app = Flask(__name__)

MAX_SAMPLES = 600
MAX_STEP = 0.5   # days. The Moon moves about 6.6° in half a day, so interpolation stays on the short arc.
JD_MIN, JD_MAX = 0.0, 5_373_484.0   # 4713 BC to 9999 AD


class BadRequest(Exception):
    pass


@app.errorhandler(BadRequest)
def bad_request(err):
    return jsonify(error=str(err)), 400


def arg_float(name: str, default: float | None = None, lo: float = -math.inf, hi: float = math.inf) -> float:
    raw = request.args.get(name)
    if raw is None:
        if default is None:
            raise BadRequest(f"Falta o parâmetro '{name}'. Inclua ?{name}=<número> na requisição.")
        return default
    try:
        value = float(raw)
    except ValueError:
        raise BadRequest(f"'{name}' precisa ser um número; recebi '{raw}'.") from None
    if not math.isfinite(value) or not lo <= value <= hi:
        raise BadRequest(f"'{name}' precisa estar entre {lo} e {hi}; recebi {value}.")
    return value


def arg_anomaly() -> bool:
    return request.args.get("anomaly", "1") not in ("0", "false", "off")


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/favicon.ico")
def favicon():
    return send_from_directory(app.static_folder, "icons/favicon.ico", mimetype="image/x-icon")


@app.get("/api/ephemeris")
def ephemeris():
    """A run of evenly spaced samples: ?start=JD&step=days&count=N&anomaly=1."""
    start = arg_float("start", lo=JD_MIN, hi=JD_MAX)
    step = arg_float("step", 0.25, lo=0.001, hi=MAX_STEP)
    count = int(arg_float("count", 200, lo=2, hi=MAX_SAMPLES))
    anomaly = arg_anomaly()
    samples = [astro.sample(start + i * step, anomaly) for i in range(count)]
    return jsonify(start=start, step=step, count=count, samples=samples)


@app.get("/api/state")
def state():
    """Panel readouts for one moment: ?jd=JD&anomaly=1."""
    jd = arg_float("jd", lo=JD_MIN, hi=JD_MAX)
    return jsonify(astro.readouts(jd, arg_anomaly()))


@app.get("/api/saros/<int(signed=True):cycle>")
def saros(cycle: int):
    """Eclipse glyphs for all 223 cells of one Saros cycle (cycle 0 starts at the epoch)."""
    if abs(cycle) > 400:
        raise BadRequest("O ciclo de Saros precisa estar entre -400 e 400.")
    return jsonify(cycle=cycle, glyphs=astro.saros_glyphs(cycle))


@app.get("/api/date")
def date_to_jd():
    """Convert a calendar date to a Julian Day: ?y=205&m=4&d=28&era=BC."""
    era = request.args.get("era", "AD").upper()
    if era not in ("AD", "BC"):
        raise BadRequest("A era precisa ser AD (d.C.) ou BC (a.C.).")
    y = int(arg_float("y", lo=1, hi=9999))
    m = int(arg_float("m", lo=1, hi=12))
    dim = astro.days_in_month(m)
    d = arg_float("d", lo=1, hi=31)
    if d != int(d) or d > dim:
        raise BadRequest(f"{astro.MONTHS[m - 1].capitalize()} tem no máximo {dim} dias. Escolha um dia de 1 a {dim}.")
    astro_year = 1 - y if era == "BC" else y
    return jsonify(jd=astro.cal_to_jd(astro_year, m, int(d) + 0.5))


@app.get("/api/presets")
def presets():
    return jsonify(
        today=astro.today_jd(),
        epoch=astro.EPOCH,
        wreck=astro.cal_to_jd(-64, 7, 1.5),
    )


if __name__ == "__main__":
    app.run(port=5050, debug=True)
