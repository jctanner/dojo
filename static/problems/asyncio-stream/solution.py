async def solve(events):
    parts = []
    async for event in events:
        if event["type"] == "token":
            parts.append(event["text"])
    return "".join(parts)
