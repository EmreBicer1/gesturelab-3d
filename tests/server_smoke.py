"""Optional integration check (server stopped; httpx installed in test environment).
Run from repository root: python -m tests.server_smoke
"""
import json
import socket
from fastapi.testclient import TestClient
from server import app

def main():
    with TestClient(app) as client:
        assert client.get("/").status_code == 200
        for asset in ("app.js", "security.js", "virtual-hand.js", "puzzles.js",
                      "records.js", "lecture.js", "styles.css", "vendor/three/module/three.module.js"):
            assert client.get("/static/" + asset).status_code == 200, asset
        assert client.get("/api/camera/frame").status_code == 204
        assert client.post("/api/camera/start?index=99").status_code == 400
        assert client.post("/api/camera/calibrate").status_code == 409
        with client.websocket_connect("/ws") as ws:
            assert not ws.receive_json()["active"]
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
                packet = dict(x=.1, y=.3, z=0, active=True, grip=True, hand="Left")
                sock.sendto(json.dumps(packet).encode(), ("127.0.0.1", 8765))
            for _ in range(10):
                data = ws.receive_json()
                if data["active"]:
                    break
            assert data["active"] and data["hand"] == "Left" and data["grip"]
    print("PASS HTTP, static assets, camera validation, WebSocket and UDP handedness")

if __name__ == "__main__":
    main()
