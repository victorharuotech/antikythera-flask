import math
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import astro  # noqa: E402
from app import app  # noqa: E402


class CalendarTests(unittest.TestCase):
    def test_j2000(self):
        self.assertEqual(astro.cal_to_jd(2000, 1, 1.5), 2451545.0)

    def test_round_trip_across_reform_and_bc(self):
        for y, m, d in [(2026, 11, 23), (1582, 10, 15), (1582, 10, 4), (-204, 4, 28), (-775, 7, 1)]:
            self.assertEqual(astro.jd_to_cal(astro.cal_to_jd(y, m, d + 0.5)), (y, m, d))

    def test_year_labels(self):
        self.assertEqual(astro.year_label(0), "1 a.C.")
        self.assertEqual(astro.year_label(-204), "205 a.C.")

    def test_epoch_is_spring_205_bc(self):
        y, m, _ = astro.jd_to_cal(astro.EPOCH)
        self.assertEqual((y, m), (-204, 4))


class SkyTests(unittest.TestCase):
    def test_sun_at_march_equinox_2024(self):
        s = astro.sky(astro.cal_to_jd(2024, 3, 20.13))
        self.assertLess(min(s["sun"], 360 - s["sun"]), 1.0)

    def test_full_moon_elongation(self):
        # Full moon on 25 Jan 2024 at about 17:54 UT
        s = astro.sky(astro.cal_to_jd(2024, 1, 25.75))
        self.assertAlmostEqual(s["elong"], 180, delta=6)

    def test_next_eclipse_after_new_year_2025_is_march_lunar(self):
        nxt = astro.next_eclipse(astro.cal_to_jd(2025, 1, 1.5))
        y, m, d = astro.jd_to_cal(nxt["jd"])
        self.assertEqual(nxt["type"], "lunar")
        self.assertEqual((y, m), (2025, 3))
        self.assertIn(d, (13, 14, 15))

    def test_saros_has_plausible_eclipse_counts(self):
        glyphs = astro.saros_glyphs(0)
        self.assertEqual(len(glyphs), 223)
        self.assertTrue(25 <= sum(g["lunar"] for g in glyphs) <= 45)
        self.assertTrue(25 <= sum(g["solar"] for g in glyphs) <= 45)


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_ephemeris_shape(self):
        r = self.client.get("/api/ephemeris?start=2451545&step=0.5&count=4")
        self.assertEqual(r.status_code, 200)
        body = r.get_json()
        self.assertEqual(len(body["samples"]), 4)
        self.assertEqual(body["samples"][1]["jd"], 2451545.5)
        self.assertEqual(set(body["samples"][0]["planets"]), {"mercury", "venus", "mars", "jupiter", "saturn"})

    def test_ephemeris_rejects_bad_step(self):
        r = self.client.get("/api/ephemeris?start=2451545&step=5")
        self.assertEqual(r.status_code, 400)
        self.assertIn("step", r.get_json()["error"])

    def test_date_validation(self):
        self.assertEqual(self.client.get("/api/date?y=2026&m=2&d=30").status_code, 400)
        jd = self.client.get("/api/date?y=205&m=4&d=28&era=BC").get_json()["jd"]
        self.assertEqual(astro.jd_to_cal(jd), (-204, 4, 28))

    def test_state_and_saros(self):
        st = self.client.get("/api/state?jd=2461000").get_json()
        self.assertIn("nextEclipse", st)
        self.assertEqual(len(self.client.get("/api/saros/-3").get_json()["glyphs"]), 223)


if __name__ == "__main__":
    unittest.main()
