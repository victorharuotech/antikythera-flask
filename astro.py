"""Astronomy and calendar model behind the Antikythera Mechanism dials.

Everything here is pure Python with no Flask imports, so it can be tested on its own.
Positions use simplified modern formulas (mean elements plus first-order corrections):
good to a degree or two for ancient dates, not to the arcminute.
"""
from __future__ import annotations

import math
import time

TAU = math.tau
SYN = 29.530588861        # mean synodic month, days
YEAR = 365.2422           # tropical year, days
J2000 = 2451545.0

NM0 = 2451550.09766       # a mean new moon, 6 Jan 2000
EPOCH_K = round((1646665 - NM0) / SYN)
EPOCH = NM0 + SYN * EPOCH_K   # mean new moon of late April 205 BC (Carman and Evans' proposed epoch)
NABONASSAR = 1448638      # 1 Thoth, year 1 of the Egyptian era (747 BC)

SOLAR_LIMIT = 15.4        # degrees from a node at new moon for a solar eclipse
LUNAR_LIMIT = 11.3        # degrees from a node at full moon for a lunar eclipse

MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
          "agosto", "setembro", "outubro", "novembro", "dezembro"]
# Signos em português com o nome grego gravado no mostrador
ZODIAC = [("Áries", "ΚΡΙΟΣ"), ("Touro", "ΤΑΥΡΟΣ"), ("Gêmeos", "ΔΙΔΥΜΟΙ"), ("Câncer", "ΚΑΡΚΙΝΟΣ"),
          ("Leão", "ΛΕΩΝ"), ("Virgem", "ΠΑΡΘΕΝΟΣ"), ("Libra", "ΧΗΛΑΙ"), ("Escorpião", "ΣΚΟΡΠΙΟΣ"),
          ("Sagitário", "ΤΟΞΟΤΗΣ"), ("Capricórnio", "ΑΙΓΟΚΕΡΩΣ"), ("Aquário", "ΥΔΡΟΧΟΟΣ"), ("Peixes", "ΙΧΘΥΕΣ")]
EGYPTIAN = [("Tote", "ΘΩΘ"), ("Faofi", "ΦΑΩΦΙ"), ("Atir", "ΑΘΥΡ"), ("Coiaque", "ΧΟΙΑΚ"), ("Tibi", "ΤΥΒΙ"),
            ("Mequir", "ΜΕΧΕΙΡ"), ("Famenote", "ΦΑΜΕΝΩΘ"), ("Farmuti", "ΦΑΡΜΟΥΘΙ"), ("Pacom", "ΠΑΧΩΝ"),
            ("Paini", "ΠΑΥΝΙ"), ("Epifi", "ΕΠΙΦΙ"), ("Mesori", "ΜΕΣΟΡΗ"), ("Epagômenos", "ΕΠΑΓΟΜΕΝΑΙ")]
GAMES = [[("Ístmicos", "ΙΣΘΜΙΑ"), ("Olímpicos", "ΟΛΥΜΠΙΑ")], [("Nemeus", "ΝΕΜΕΑ"), ("de Naa", "ΝΑΑ")],
         [("Ístmicos", "ΙΣΘΜΙΑ"), ("Píticos", "ΠΥΘΙΑ")], [("Nemeus", "ΝΕΜΕΑ"), ("Halieia", "ΑΛΙΕΙΑ")]]
GREEK_NUM = ["Α", "Β", "Γ", "Δ"]

# Orbital elements at J2000: mean longitude L, daily motion n, longitude of perihelion w,
# eccentricity e, semi-major axis a (AU).
PLANETS = [
    {"key": "mercury", "name": "Mercúrio", "gr": "Στίλβων",  "L": 252.251, "n": 4.09233445, "w": 77.456,  "e": 0.20563, "a": 0.38710},
    {"key": "venus",   "name": "Vênus",    "gr": "Φωσφόρος", "L": 181.980, "n": 1.60213034, "w": 131.533, "e": 0.00677, "a": 0.72333},
    {"key": "mars",    "name": "Marte",    "gr": "Πυρόεις",  "L": 355.453, "n": 0.52403840, "w": 336.041, "e": 0.09340, "a": 1.52368},
    {"key": "jupiter", "name": "Júpiter",  "gr": "Φαέθων",   "L": 34.351,  "n": 0.08308529, "w": 14.331,  "e": 0.04849, "a": 5.20260},
    {"key": "saturn",  "name": "Saturno",  "gr": "Φαίνων",   "L": 50.077,  "n": 0.03344414, "w": 93.057,  "e": 0.05551, "a": 9.55491},
]
EARTH = {"L": 100.464, "n": 0.98560910, "w": 102.947, "e": 0.01671, "a": 1.0}


def mod(a: float, n: float) -> float:
    return ((a % n) + n) % n


# ---------- Calendar ----------

def cal_to_jd(y: int, m: int, d: float) -> float:
    """Julian Day for a calendar date. Julian calendar before 15 Oct 1582, Gregorian after.
    Years are astronomical: 1 BC is year 0, 2 BC is year -1."""
    gregorian = y > 1582 or (y == 1582 and (m > 10 or (m == 10 and d >= 15)))
    if m <= 2:
        y -= 1
        m += 12
    b = 0
    if gregorian:
        a = math.floor(y / 100)
        b = 2 - a + math.floor(a / 4)
    return math.floor(365.25 * (y + 4716)) + math.floor(30.6001 * (m + 1)) + d + b - 1524.5


def jd_to_cal(jd: float) -> tuple[int, int, int]:
    z = math.floor(jd + 0.5)
    f = jd + 0.5 - z
    a = z
    if z >= 2299161:
        alpha = math.floor((z - 1867216.25) / 36524.25)
        a = z + 1 + alpha - math.floor(alpha / 4)
    b = a + 1524
    c = math.floor((b - 122.1) / 365.25)
    d = math.floor(365.25 * c)
    e = math.floor((b - d) / 30.6001)
    day = b - d - math.floor(30.6001 * e) + f
    month = e - 1 if e < 14 else e - 13
    year = c - 4716 if month > 2 else c - 4715
    return int(year), int(month), int(math.floor(day))


def year_label(y: int) -> str:
    return f"{y} d.C." if y > 0 else f"{1 - y} a.C."


def format_date(jd: float) -> str:
    y, m, d = jd_to_cal(jd)
    return f"{d} de {MONTHS[m - 1]} de {year_label(y)}"


def days_in_month(m: int) -> int:
    return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]


def today_jd() -> float:
    return time.time() / 86400 + 2440587.5


OLYMPIAD = cal_to_jd(-775, 7, 1)   # midsummer 776 BC, the first Olympiad


# ---------- Sky ----------

def _helio(p: dict, d: float) -> tuple[float, float]:
    mean_anomaly = math.radians(p["L"] + p["n"] * d - p["w"])
    e = p["e"]
    ecc = mean_anomaly
    for _ in range(6):  # Newton's method on Kepler's equation
        ecc -= (ecc - e * math.sin(ecc) - mean_anomaly) / (1 - e * math.cos(ecc))
    x = p["a"] * (math.cos(ecc) - e)
    y = p["a"] * math.sqrt(1 - e * e) * math.sin(ecc)
    lon = math.atan2(y, x) + math.radians(p["w"])
    r = math.hypot(x, y)
    return r * math.cos(lon), r * math.sin(lon)


def geo_longitude(p: dict, d: float) -> float:
    """Geocentric ecliptic longitude, measured from the equinox of date (the Greeks' zodiac)."""
    px, py = _helio(p, d)
    ex, ey = _helio(EARTH, d)
    precession = 1.3969713 * d / 36525
    return mod(math.degrees(math.atan2(py - ey, px - ex)) + precession, 360)


def sky(jd: float, anomaly: bool = True) -> dict:
    """Pointer angles on the front dial, all in degrees of ecliptic longitude."""
    d = jd - J2000
    g = 357.529 + 0.98560028 * d
    mean_sun = mod(280.459 + 0.98564736 * d, 360)
    sun = mod(mean_sun + 1.915 * math.sin(math.radians(g)) + 0.020 * math.sin(math.radians(2 * g)), 360)
    moon_mean = mod(218.316 + 13.176396 * d, 360)
    moon_anom = mod(134.963 + 13.064993 * d, 360)
    moon_true = mod(moon_mean + 6.289 * math.sin(math.radians(moon_anom)), 360)
    return {
        "d": d,
        "sun": sun,
        "meanSun": mean_sun,
        "moon": moon_true if anomaly else moon_mean,
        "moonTrue": moon_true,
        "M": moon_anom,
        "node": mod(125.045 - 0.0529538 * d, 360),
        "elong": mod(moon_true - sun, 360),
        "planets": {p["key"]: geo_longitude(p, d) for p in PLANETS},
    }


def is_retrograde(p: dict, d: float) -> bool:
    v = geo_longitude(p, d + 1) - geo_longitude(p, d)
    v = (v + 180) % 360 - 180
    return v < 0


def phase_name(e: float) -> str:
    for limit, name in [(6, "Lua nova"), (84, "Crescente"), (96, "Quarto crescente"), (174, "Crescente gibosa"),
                        (186, "Lua cheia"), (264, "Minguante gibosa"), (276, "Quarto minguante"), (354, "Minguante")]:
        if e < limit:
            return name
    return "Lua nova"


def sign(lon: float) -> dict:
    i = int(lon // 30)
    return {"name": ZODIAC[i][0], "gr": ZODIAC[i][1], "deg": int(lon - i * 30), "text": f"{ZODIAC[i][0]} {int(lon - i * 30)}°"}


# ---------- Back dials ----------

def cycles(jd: float) -> dict:
    """Positions on the back dials. Values are continuous so the client can interpolate them."""
    u = (jd - EPOCH) / SYN   # lunations since the epoch
    return {
        "u": u,
        "met": mod(u, 235),   # Metonic: 235 months = 19 years
        "cal": mod(u, 940),   # Callippic: 4 Metonic cycles
        "sar": mod(u, 223),   # Saros: 223 months
        "exe": mod(u, 669),   # Exeligmos: 3 Saros
        "eday": mod(jd + 0.5 - NABONASSAR, 365),
        "games": mod((jd - OLYMPIAD) / 365.25, 4),
    }


def _from_node(jd: float) -> float:
    f = mod(93.272 + 13.229350 * (jd - J2000), 180)
    return min(f, 180 - f)


def eclipse_at(k: int) -> dict:
    """Eclipse possibilities for lunation k: solar at its new moon, lunar at its full moon."""
    nm = NM0 + SYN * k
    fm = nm + SYN / 2
    return {"solar": _from_node(nm) < SOLAR_LIMIT, "lunar": _from_node(fm) < LUNAR_LIMIT, "nm": nm, "fm": fm}


def saros_glyphs(cycle: int) -> list[dict]:
    start = EPOCH_K + cycle * 223
    return [{k: v for k, v in eclipse_at(start + i).items() if k in ("solar", "lunar")} for i in range(223)]


def next_eclipse(jd: float) -> dict | None:
    k = math.floor((jd - NM0) / SYN)
    for _ in range(40):
        e = eclipse_at(k)
        if e["solar"] and e["nm"] > jd + 0.01:
            return {"type": "solar", "jd": e["nm"], "k": k}
        if e["lunar"] and e["fm"] > jd + 0.01:
            return {"type": "lunar", "jd": e["fm"], "k": k}
        k += 1
    return None


# ---------- Bundles for the API ----------

def sample(jd: float, anomaly: bool = True) -> dict:
    """One frame of pointer positions: what the canvas needs to draw both faces."""
    out = sky(jd, anomaly)
    out.update(cycles(jd))
    out["jd"] = jd
    return out


def readouts(jd: float, anomaly: bool = True) -> dict:
    """Human-readable panel contents for one moment."""
    s = sky(jd, anomaly)
    c = cycles(jd)
    y, m, d = jd_to_cal(jd)
    eday = int(c["eday"])
    egy = EGYPTIAN[eday // 30]
    games_year = int(c["games"])
    callippic = int(c["cal"] // 235)
    nxt = next_eclipse(jd)
    return {
        "jd": jd,
        "date": format_date(jd),
        "cal": {"d": d, "m": m, "y": y if y > 0 else 1 - y, "era": "AD" if y > 0 else "BC"},
        "calendar": "juliano" if jd < 2299160.5 else "gregoriano",
        "sun": sign(s["sun"]),
        "moon": {"sign": sign(s["moon"]), "phase": phase_name(s["elong"]),
                 "illum": round((1 - math.cos(math.radians(s["elong"]))) / 2 * 100),
                 "elong": round(s["elong"], 2), "age": round(s["elong"] / 360 * SYN, 1)},
        "planets": [{"key": p["key"], "name": p["name"], "gr": p["gr"], "sign": sign(s["planets"][p["key"]]),
                     "retro": is_retrograde(p, s["d"])} for p in PLANETS],
        "egyptian": {"text": f"{eday % 30 + 1} de {egy[0]}", "gr": egy[1], "month": eday // 30, "day": eday % 30 + 1},
        # Each cycle: position (1-based), length, fraction done — the panel draws progress bars from these.
        "cycles": [
            {"key": "metonic", "name": "Metônico", "gr": "ΜΕΤΩΝ", "value": int(c["met"]) + 1, "of": 235, "frac": c["met"] / 235,
             "detail": f"mês {int(c['met']) + 1} de 235 · ano {int(c['met'] / (235 / 19)) + 1} de 19"},
            {"key": "callippic", "name": "Calípico", "gr": "ΚΑΛΛΙΠΠΟΣ", "value": callippic + 1, "of": 4, "frac": c["cal"] / 940,
             "detail": f"período {GREEK_NUM[callippic]} · {callippic + 1} de 4 (76 anos)"},
            {"key": "games", "name": "Jogos", "gr": "ΑΓΩΝΕΣ", "value": games_year + 1, "of": 4, "frac": c["games"] / 4,
             "detail": f"ano {GREEK_NUM[games_year]} · " + " e ".join(f"{n} ({g})" for n, g in GAMES[games_year])},
            {"key": "saros", "name": "Saros", "gr": "ΣΑΡΟΣ", "value": int(c["sar"]) + 1, "of": 223, "frac": c["sar"] / 223,
             "detail": f"mês {int(c['sar']) + 1} de 223"},
            {"key": "exeligmos", "name": "Exeligmo", "gr": "ΕΞΕΛΙΓΜΟΣ", "value": int(c["exe"] // 223) + 1, "of": 3, "frac": c["exe"] / 669,
             "detail": f"somar {[0, 8, 16][int(c['exe'] // 223)]} h aos horários dos eclipses"},
        ],
        "nextEclipse": None if nxt is None else {
            "type": nxt["type"], "jd": nxt["jd"], "date": format_date(nxt["jd"]),
            "days": nxt["jd"] - jd, "sarosCell": int(mod(nxt["k"] - EPOCH_K, 223)) + 1,
        },
    }
