
import socket
import json
import math


class ControlLink:

    def __init__(self, udp=True):
        self.address = ("127.0.0.1", 8765)
        self.socket = socket.socket(
            socket.AF_INET,
            socket.SOCK_DGRAM
        ) if udp else None

        self.reference_size = None

        self.last_data = {
            "x": 0.0,
            "y": 0.0,
            "z": 0.0,
            "grip": False,
            "active": False,
            "source": "EL BEKLENIYOR"
        }

    @staticmethod
    def clamp(value):
        return max(-1.0, min(1.0, value))

    def reset_depth(self):
        self.reference_size = None

    def publish(self, points, closed=False, width=1, height=1, hand=None):

        if points is None:
            self.last_data["active"] = False
            self.last_data["hand"] = None
            self.last_data["source"] = "EL BEKLENIYOR"
        else:

            # Avuç merkezini hesapla
            palm_indices = [0, 5, 9, 13, 17]

            center_x = sum(
                points[i][0] for i in palm_indices
            ) / len(palm_indices)

            center_y = sum(
                points[i][1] for i in palm_indices
            ) / len(palm_indices)

            # Kamera koordinatlarini -1 / +1 araligina donustur
            x = self.clamp(2 * center_x / width - 1)
            y = self.clamp(1 - 2 * center_y / height)

            # Elin goruntu boyutundan yaklasik derinlik
            hand_size = math.dist(points[0], points[9])

            if self.reference_size is None and hand_size > 1:
                self.reference_size = hand_size

            z = 0.0

            if self.reference_size:
                z = self.clamp(
                    (hand_size / self.reference_size - 1) * 2
                )

            self.last_data = {
                "x": round(x, 3),
                "y": round(y, 3),
                "z": round(z, 3),
                "grip": bool(closed),
                "active": True,
                "source": "KAMERA",
                "hand": hand if hand in ("Left", "Right") else None
            }

        message = json.dumps(self.last_data).encode("utf-8")
        if self.socket is not None:
            self.socket.sendto(message, self.address)
        return self.last_data.copy()

    def close(self):
        try:
            self.publish(None)
        finally:
            if self.socket is not None:
                self.socket.close()
