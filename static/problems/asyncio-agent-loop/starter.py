async def solve(model, tools, max_steps):
    action = await model([])
    return {"status": "done", "answer": action.get("content"), "steps": 1}
