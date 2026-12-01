async def solve(work, cleanup):
    try:
        return await work()
    finally:
        await cleanup()
