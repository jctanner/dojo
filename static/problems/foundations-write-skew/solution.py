def solve(data):
     remaining=sorted(set(data['on_call'])-set(data['removals']))
     return {'remaining':remaining,'valid':bool(remaining)}
