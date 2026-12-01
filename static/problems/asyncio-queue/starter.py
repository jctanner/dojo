async def solve(queue, process):
    results = []
    while True:
        item = await queue.get()
        if item is None:
            return results
        results.append(await process(item))
