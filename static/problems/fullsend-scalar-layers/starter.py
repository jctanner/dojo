def solve(data):
    # data is a list of layers from oldest base to final child. Each layer has top (dict of string scalar values) and matching (ordered list of already-matched conditional dicts). Within each layer apply nonempty values from top then matching in order. Overlay that resolved layer onto inherited state. Empty strings inherit rather than clear. Return the effective dict. This excludes list/map/pointer fields and does not evaluate CEL.
    raise NotImplementedError("Trace the contract, then implement it")
