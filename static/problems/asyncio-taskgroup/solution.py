import asyncio
async def solve(left, right):
    async with asyncio.TaskGroup() as group:
        first = group.create_task(left())
        second = group.create_task(right())
    return [first.result(), second.result()]
