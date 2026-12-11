import asyncio
import websockets


async def handle_connection(websocket):
    print("Exotel WebSocket connected!")

    try:
        async for message in websocket:
            if isinstance(message, bytes):
                print(f"Audio data received: {len(message)} bytes")
            else:
                print("Message received:", message)

    except websockets.exceptions.ConnectionClosed:
        print("WebSocket connection closed.")

    finally:
        print("Connection ended.")


async def main():
    print("Starting local WebSocket server...")
    print("Listening on ws://0.0.0.0:8765")

    async with websockets.serve(
        handle_connection,
        "0.0.0.0",
        8765
    ):
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())