import asyncio
async def solve(work, ready):
    await ready.wait()
    task = asyncio.create_task(work())
    return await task
