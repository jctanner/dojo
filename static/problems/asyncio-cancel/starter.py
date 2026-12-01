import asyncio
async def solve(work, cleanup):
    try:
        return await work()
    except asyncio.CancelledError:
        return "cancelled"
