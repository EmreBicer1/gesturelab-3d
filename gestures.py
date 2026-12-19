
import math


def detect_grip(points, was_closed=False):
    # Baş ve işaret parmağı arasındaki mesafe
    finger_distance = math.dist(points[4], points[8])

    # El büyüklüğü için referans mesafe
    hand_size = math.dist(points[0], points[9])

    if hand_size < 1:
        return False, None

    # Mesafeyi normalize et
    ratio = finger_distance / hand_size

    # İki ayrı eşik kullanarak titremeyi azalt
    close_threshold = 0.28
    open_threshold = 0.42

    if was_closed:
        is_closed = ratio < open_threshold
    else:
        is_closed = ratio < close_threshold

    return is_closed, ratio
