import asyncio
import websockets


async def test_connection():
    url = "wss://unfeeling-outcome-unclog.ngrok-free.dev"

    async with websockets.connect(url) as ws:
        await ws.send("Hello from my local test client!")
        print("WebSocket connection successful!")
        print("Message sent successfully!")


asyncio.run(test_connection())