import asyncio
async def solve(tool, items, limit):
    slots = asyncio.Semaphore(limit)
    async def bounded(item):
        async with slots:
            return await tool(item)
    return list(await asyncio.gather(*(bounded(item) for item in items)))
