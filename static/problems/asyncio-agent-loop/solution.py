async def solve(model, tools, max_steps):
    observations = []
    for step in range(1, max_steps + 1):
        action = await model(observations)
        if action["type"] == "final":
            return {"status": "done", "answer": action["content"], "steps": step}
        if action["type"] != "tool" or action["name"] not in tools:
            raise ValueError("unsupported action or tool")
        result = await tools[action["name"]](action["input"])
        observations.append({"tool": action["name"], "result": result})
    return {"status": "limit", "steps": max_steps}
