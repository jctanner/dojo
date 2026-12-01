import asyncio
async def solve(count, increment):
    lock = asyncio.Lock()
    async def update():
        async with lock:
            await increment()
    await asyncio.gather(*(update() for _ in range(count)))
