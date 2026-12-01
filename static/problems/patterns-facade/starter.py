def solve(load, render, save):
    def publish(key):
        return save(load(key))
    return publish
