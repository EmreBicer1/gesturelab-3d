
import cv2
import mediapipe as mp
import time
from pathlib import Path
from gestures import detect_grip
from control_link import ControlLink
from tracking import choose_hand


MODEL_PATH = Path(__file__).resolve().parent / "models" / "hand_landmarker.task"

# El iskeletindeki noktaların bağlantıları
HAND_CONNECTIONS = [
    (0, 1), (1, 2), (2, 3), (3, 4),
    (0, 5), (5, 6), (6, 7), (7, 8),
    (5, 9), (9, 10), (10, 11), (11, 12),
    (9, 13), (13, 14), (14, 15), (15, 16),
    (13, 17), (17, 18), (18, 19), (19, 20),
    (0, 17)
]


def draw_hand(frame, landmarks):
    height, width = frame.shape[:2]

    # Normalize edilmiş koordinatları piksele dönüştür
    points = [
        (int(point.x * width), int(point.y * height))
        for point in landmarks
    ]

    # El iskeletinin bağlantı çizgileri
    for start, end in HAND_CONNECTIONS:
        cv2.line(
            frame, points[start], points[end],
            (0, 255, 0), 2
        )

    # Eklem ve referans noktaları
    for point in points:
        cv2.circle(frame, point, 4, (255, 255, 255), -1)
    
    return points

def main():
    if not MODEL_PATH.exists():
        print("HATA: El algilama modeli bulunamadi!")
        return

    options = mp.tasks.vision.HandLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(
            model_asset_path=str(MODEL_PATH)
        ),
        running_mode=mp.tasks.vision.RunningMode.VIDEO,
        num_hands=2,
        min_hand_detection_confidence=0.5,
        min_hand_presence_confidence=0.5,
        min_tracking_confidence=0.5
    )

    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("HATA: Kamera acilamadi!")
        cap.release()
        return

    last_timestamp = -1
    grip_states = {}
    active_hand = None
    link = ControlLink()

    try:
        with mp.tasks.vision.HandLandmarker.create_from_options(options) as detector:

            while True:
                success, frame = cap.read()

                if not success:
                    break

                frame = cv2.flip(frame, 1)

                # OpenCV BGR -> MediaPipe RGB
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

                mp_image = mp.Image(
                    image_format=mp.ImageFormat.SRGB,
                    data=rgb_frame
                )

                timestamp = max(
                    time.monotonic_ns() // 1_000_000,
                    last_timestamp + 1
                )
                last_timestamp = timestamp

                result = detector.detect_for_video(
                    mp_image, timestamp
                )

                # Algılanan elleri çiz
                
                active_states = {}
                candidates = {}

                for index, hand in enumerate(result.hand_landmarks):
                    points = draw_hand(frame, hand)

                    label = result.handedness[index][0].category_name
                    
                    # Ayna görüntüsü nedeniyle el etiketlerini düzelttiğim kod
                    label = {"Left": "Right", "Right": "Left"}.get(label, label)

                    is_closed, ratio = detect_grip(
                        points,
                        grip_states.get(label, False)
                    )

                    if ratio is None:
                        continue
                    
                    active_states[label] = is_closed
                    candidates[label] = (points, is_closed, label)

                    if is_closed:
                        command = "KAVRA"
                        color = (0, 255, 0)
                    else:
                        command = "BIRAK"
                        color = (255, 180, 0)

                    # Parmaklar arasındaki mesafeyi görselleştir
                    cv2.line(frame, points[4], points[8], color, 3)

                    cv2.putText(
                        frame,
                        f"{label}: {command} ({ratio:.2f})",
                        (20, 90 + index * 30),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.6, color, 2
                    )

                grip_states = active_states
                control_candidate = choose_hand(candidates, active_hand)
                if control_candidate is not None:
                    control_points, control_grip, label = control_candidate
                    if label != active_hand:
                        link.reset_depth()
                    active_hand = label

                    height, width = frame.shape[:2]

                    link.publish(
                        control_points,
                        control_grip,
                        width,
                        height,
                        hand=label
                    )
                else:
                    link.publish(None)

                if not result.hand_landmarks:
                    cv2.putText(
                        frame,
                        "KONTROL: DUR",
                        (20, 90),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.6, (0, 0, 255), 2
                    )



                hand_count = len(result.hand_landmarks)

                cv2.putText(
                    frame,
                    "GestureLab 3D - Hand Tracking",
                    (20, 30),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.65, (0, 255, 0), 2
                )

                cv2.putText(
                    frame,
                    f"Hands: {hand_count}",
                    (20, 60),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7, (255, 255, 255), 2
                )

                cv2.imshow("GestureLab 3D", frame)

                key = cv2.waitKey(1) & 0xFF
                if key == ord("r"):
                    link.reset_depth()
                if key == ord("q") or key == 27:
                    break

    finally:
        cap.release()
        cv2.destroyAllWindows()
        link.close()


if __name__ == "__main__":
    main()
