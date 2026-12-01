async def solve(events):
    text = ""
    for event in events:
        text += event.get("text", "")
    return text
