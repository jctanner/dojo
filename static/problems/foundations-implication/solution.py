def solve(data):
     return next((i for i,(p,q) in enumerate(data) if p and not q), None)
