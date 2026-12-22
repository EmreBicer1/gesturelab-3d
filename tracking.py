"""Single webcam worker. The browser receives annotated JPEG frames and control values."""
import threading
import time
from pathlib import Path
from control_link import ControlLink
from gestures import detect_grip

def choose_hand(candidates, previous):
    """Keep the active hand as long as it is visible; otherwise prefer right."""
    return candidates.get(previous) or candidates.get("Right") or candidates.get("Left") or next(iter(candidates.values()), None)


MODEL_PATH = Path(__file__).resolve().parent / "models" / "hand_landmarker.task"

class CameraController:
    def __init__(self):
        self.lock = threading.Lock()
        self.stop_event = threading.Event()
        self.calibrate_event = threading.Event()
        self.thread = None
        self.frame = None
        self.state = "off"
        self.error = ""
        self.data = {}
        self.updated = 0.0
        self.camera_index = 0

    def start(self, index=0):
        with self.lock:
            if self.thread and self.thread.is_alive():
                return self.state != "stopping"
            self.camera_index = index
            self.stop_event.clear()
            self.calibrate_event.clear()
            self.state, self.error = "starting", ""
            self.frame, self.data = None, {}
            self.updated = 0
            self.thread = threading.Thread(target=self._run, daemon=True)
            self.thread.start()
            return True

    def stop(self):
        self.stop_event.set()
        with self.lock:
            if self.state in ("starting", "running"):
                self.state = "stopping"
            self.frame, self.data = None, {}

    def calibrate(self):
        with self.lock:
            if self.state != "running":
                return False
            self.calibrate_event.set()
            return True

    def snapshot(self):
        with self.lock:
            data = self.data.copy()
            data.update(camera_state=self.state, camera_error=self.error, camera_index=self.camera_index)
            if self.state != "running" or time.monotonic() - self.updated > .5:
                data["active"] = False
            return data

    def jpeg(self):
        with self.lock:
            return self.frame

    def _run(self):
        cap = None
        error = ""
        try:
            import cv2
            import mediapipe as mp
            from main import draw_hand
            if not MODEL_PATH.is_file():
                raise RuntimeError("El modeli bulunamadı: models/hand_landmarker.task")
            options = mp.tasks.vision.HandLandmarkerOptions(
                base_options=mp.tasks.BaseOptions(model_asset_path=str(MODEL_PATH)),
                running_mode=mp.tasks.vision.RunningMode.VIDEO,
                num_hands=2, min_hand_detection_confidence=.5,
                min_hand_presence_confidence=.5, min_tracking_confidence=.5,
            )
            cap = cv2.VideoCapture(self.camera_index)
            if not cap.isOpened():
                raise RuntimeError("Kamera açılamadı. Kamera kullanan diğer uygulamaları kapatın.")
            link = ControlLink(udp=False)
            last_timestamp = -1
            last_frame = time.monotonic()
            last_jpeg = 0
            fps = 0
            grip_states = {}
            active_hand = None
            with mp.tasks.vision.HandLandmarker.create_from_options(options) as detector:
                with self.lock:
                    if not self.stop_event.is_set():
                        self.state = "running"
                while not self.stop_event.is_set():
                    ok, frame = cap.read()
                    if not ok:
                        raise RuntimeError("Kameradan görüntü alınamadı.")
                    frame = cv2.flip(frame, 1)
                    h, w = frame.shape[:2]
                    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    timestamp = max(time.monotonic_ns() // 1000000, last_timestamp + 1)
                    last_timestamp = timestamp
                    result = detector.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), timestamp)
                    candidates = {}
                    next_states = {}
                    for index, hand in enumerate(result.hand_landmarks):
                        points = draw_hand(frame, hand)
                        label = result.handedness[index][0].category_name
                        # Preserve the tested mirror correction.
                        label = {"Left": "Right", "Right": "Left"}.get(label, label)
                        closed, ratio = detect_grip(points, grip_states.get(label, False))
                        if ratio is None:
                            continue
                        next_states[label] = closed
                        candidates[label] = (points, closed, label, ratio)
                        color = (40, 220, 100) if closed else (240, 180, 30)
                        cv2.line(frame, points[4], points[8], color, 3)
                        # The browser telemetry already shows hand, grip and ratio.
                        # Keep the live preview clean: draw landmarks and pinch line only.
                    grip_states = next_states
                    candidate = choose_hand(candidates, active_hand)
                    if candidate:
                        points, closed, label, ratio = candidate
                        if label != active_hand:
                            link.reset_depth()
                        active_hand = label
                        if self.calibrate_event.is_set():
                            link.reset_depth()
                            self.calibrate_event.clear()
                        data = link.publish(points, closed, w, h)
                        data.update(hand=label, ratio=round(ratio, 3))
                    else:
                        data = link.publish(None)
                        data.update(hand=None, ratio=None)
                    now = time.monotonic()
                    instant_fps = 1 / max(now-last_frame, .001)
                    fps = instant_fps if fps == 0 else .9 * fps + .1 * instant_fps
                    last_frame = now
                    data.update(fps=round(fps, 1), hands=len(result.hand_landmarks),
                                calibrating=self.calibrate_event.is_set())
                    jpg = None
                    if now - last_jpeg >= .065:
                        if w > 640:
                            frame = cv2.resize(frame, (640, round(h * 640 / w)))
                        success, encoded = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 76])
                        if success:
                            jpg = encoded.tobytes()
                        last_jpeg = now
                    with self.lock:
                        if self.stop_event.is_set():
                            break
                        self.data, self.updated = data, now
                        if jpg is not None:
                            self.frame = jpg
        except Exception as exc:
            error = str(exc)
        finally:
            if cap is not None:
                cap.release()
            with self.lock:
                self.error = error if not self.stop_event.is_set() else ""
                self.state = "error" if self.error else "off"
                self.frame, self.data = None, {}
