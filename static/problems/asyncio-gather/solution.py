import asyncio
async def solve(tool, items):
    return list(await asyncio.gather(*(tool(item) for item in items)))
