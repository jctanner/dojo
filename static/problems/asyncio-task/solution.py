import asyncio
async def solve(work, ready):
    task = asyncio.create_task(work())
    await ready.wait()
    return await task
