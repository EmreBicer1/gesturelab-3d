
import asyncio
import json
import time

from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse


WEB_DIR = Path(__file__).resolve().parent / "web"

latest_data = {
    "x": 0.0,
    "y": 0.0,
    "z": 0.0,
    "grip": False,
    "active": False,
    "source": "KAMERA BEKLENIYOR"
}

last_update = 0.0


class GestureReceiver(asyncio.DatagramProtocol):

    def datagram_received(self, data, addr):
        global latest_data, last_update

        try:
            latest_data = json.loads(data.decode("utf-8"))
            last_update = time.monotonic()

        except (ValueError, UnicodeDecodeError):
            pass


@asynccontextmanager
async def lifespan(app):

    loop = asyncio.get_running_loop()

    transport, protocol = await loop.create_datagram_endpoint(
        GestureReceiver,
        local_addr=("127.0.0.1", 8765)
    )

    print("El hareketi alicisi hazir.")

    try:
        yield
    finally:
        transport.close()


app = FastAPI(
    title="GestureLab 3D",
    lifespan=lifespan
)


@app.get("/")
async def index():
    return FileResponse(WEB_DIR / "index.html")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):

    await websocket.accept()

    try:
        while True:

            data = latest_data.copy()

            # Kamera baglantisi kesilirse robotu duraklat
            if time.monotonic() - last_update > 0.5:
                data["active"] = False
                data["source"] = "KAMERA BEKLENIYOR"

            await websocket.send_json(data)
            await asyncio.sleep(0.05)

    except WebSocketDisconnect:
        print("Tarayici baglantisi kapatildi.")
