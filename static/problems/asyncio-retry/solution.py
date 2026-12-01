import asyncio
async def solve(call, attempts):
    for attempt in range(attempts):
        try:
            return await call()
        except TimeoutError:
            if attempt + 1 == attempts:
                raise
            await asyncio.sleep(0)
