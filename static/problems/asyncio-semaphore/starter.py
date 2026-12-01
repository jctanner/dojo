import asyncio
async def solve(tool, items, limit):
    return list(await asyncio.gather(*(tool(item) for item in items)))
