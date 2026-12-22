import asyncio
import json
import time
import math
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, Response, JSONResponse
from fastapi.staticfiles import StaticFiles
from tracking import CameraController

WEB_DIR = Path(__file__).resolve().parent / "web"
camera = CameraController()
idle = {"x": 0.0, "y": 0.0, "z": 0.0, "grip": False, "active": False, "source": "KAMERA BEKLENIYOR"}
latest_data = idle.copy()
last_update = 0.0

class GestureReceiver(asyncio.DatagramProtocol):
    def datagram_received(self, data, addr):
        global latest_data, last_update
        try:
            raw = json.loads(data.decode("utf-8"))
            coords = {k: float(raw[k]) for k in ("x", "y", "z")}
            if not all(math.isfinite(v) for v in coords.values()):
                return
            latest_data = {**idle, **{k: max(-1., min(1., v)) for k, v in coords.items()},
                           "active": raw.get("active") is True, "grip": raw.get("grip") is True,
                           "source": "HARİCİ KAMERA",
                           "hand": raw.get("hand") if raw.get("hand") in ("Left", "Right") else None}
            last_update = time.monotonic()
        except (ValueError, UnicodeDecodeError, TypeError, KeyError):
            pass

@asynccontextmanager
async def lifespan(app):
    loop = asyncio.get_running_loop()
    transport, _ = await loop.create_datagram_endpoint(GestureReceiver, local_addr=("127.0.0.1", 8765))
    try:
        yield
    finally:
        camera.stop()
        if camera.thread:
            await asyncio.to_thread(camera.thread.join, 2)
        transport.close()

app = FastAPI(title="GestureLab 3D", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=WEB_DIR), name="static")

@app.get("/")
async def index():
    return FileResponse(WEB_DIR / "index.html")

@app.post("/api/camera/start")
async def start_camera(index: int = 0):
    if not 0 <= index <= 3:
        return JSONResponse({"error": "Geçersiz kamera numarası."}, 400)
    if time.monotonic() - last_update < .5:
        return JSONResponse({"error": "Harici kamera açık. Önce camera.cmd penceresini kapatın."}, 409)
    if not camera.start(index):
        return JSONResponse({"error": "Kamera kapanıyor, tekrar deneyin."}, 409)
    return {"ok": True}

@app.post("/api/camera/stop")
async def stop_camera():
    camera.stop()
    return {"ok": True}

@app.post("/api/camera/calibrate")
async def calibrate_camera():
    if not camera.calibrate():
        return JSONResponse({"error": "Önce kamerayı başlatın."}, 409)
    return {"ok": True}

@app.get("/api/camera/frame")
async def camera_frame():
    jpg = camera.jpeg()
    if jpg is None:
        return Response(status_code=204, headers={"Cache-Control": "no-store"})
    return Response(jpg, media_type="image/jpeg", headers={"Cache-Control": "no-store"})

def control_snapshot():
    local = camera.snapshot()
    state = local["camera_state"]
    if state in ("starting", "running", "stopping"):
        return {**idle, **local}
    if time.monotonic() - last_update <= .5:
        return {**local, **latest_data}
    return {**idle, **local}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            await websocket.send_json(control_snapshot())
            await asyncio.sleep(.05)
    except (WebSocketDisconnect, RuntimeError):
        pass
