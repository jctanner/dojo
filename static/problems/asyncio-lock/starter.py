import asyncio
async def solve(count, increment):
    await asyncio.gather(*(increment() for _ in range(count)))
