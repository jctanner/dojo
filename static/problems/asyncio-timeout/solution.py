import asyncio
async def solve(tool, timeout):
    try:
        return await asyncio.wait_for(tool(), timeout)
    except TimeoutError:
        return "timed out"
