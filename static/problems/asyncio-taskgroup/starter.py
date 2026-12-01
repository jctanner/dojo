import asyncio
async def solve(left, right):
    return list(await asyncio.gather(left(), right()))
