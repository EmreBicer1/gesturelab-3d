"""Standard-library checks: python -m unittest discover -s tests."""
import unittest
from control_link import ControlLink
from gestures import detect_grip

def points():
    p = [(100, 100)] * 21
    p[9] = (100, 200)
    p[4] = (50, 50)
    return p

class GestureTests(unittest.TestCase):
    def test_hysteresis(self):
        p = points()
        p[8] = (70, 50)
        self.assertTrue(detect_grip(p)[0])
        p[8] = (85, 50)
        self.assertFalse(detect_grip(p, False)[0])
        self.assertTrue(detect_grip(p, True)[0])
        p[8] = (100, 50)
        self.assertFalse(detect_grip(p, True)[0])

    def test_normalization_and_calibration(self):
        p = points()
        c = ControlLink(udp=False)
        a = c.publish(p, True, 200, 300)
        self.assertTrue(a["active"])
        self.assertTrue(a["grip"])
        self.assertEqual(a["z"], 0)
        p[9] = (100, 250)
        self.assertEqual(c.publish(p, False, 200, 300)["z"], 1)
        c.reset_depth()
        self.assertEqual(c.publish(p, False, 200, 300)["z"], 0)
        self.assertFalse(c.publish(None)["active"])

if __name__ == "__main__":
    unittest.main()
