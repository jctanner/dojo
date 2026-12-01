def solve(fetch, allowed):
    def get(key):
        if not allowed(key): raise PermissionError("denied")
        return fetch(key)
    return get
