def solve(load, render, save):
    def publish(key):
        return save(render(load(key)))
    return publish
