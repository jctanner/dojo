def solve(data):
    # data has configured, predicate_valid, cancelled, authorized, resolved booleans, and evaluation in true/false/unknown/limit/malformed/error. Model these branches in order: missing configuration or invalid predicate -> denied; cancelled -> deferred; unauthorized -> denied; unresolved entity -> deferred; then true -> eligible, false -> non-match, unknown/limit/malformed -> deferred, error -> denied. Assume callbacks exist and event validation already passed; real source checks more conditions.
    raise NotImplementedError("Trace the contract, then implement it")
