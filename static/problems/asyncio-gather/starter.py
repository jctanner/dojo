async def solve(tool, items):
    return [await tool(item) for item in items]
