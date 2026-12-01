async def solve(queue, process):
    results = []
    while True:
        item = await queue.get()
        try:
            if item is None:
                return results
            results.append(await process(item))
        finally:
            queue.task_done()
