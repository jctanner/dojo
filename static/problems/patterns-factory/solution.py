def solve(kind, builders):
    if kind not in builders:
        raise ValueError("unknown kind")
    return builders[kind]()
