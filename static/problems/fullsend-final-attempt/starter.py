def solve(data):
    # data is captured attempt records {case,attempt,available,passed}. attempt is a positive integer unique within each case. available means the runner record/output was captured, not that the agent succeeded. Return a dict mapping each case to its greatest available attempt number. Omit cases without available attempts. passed must not influence selection. This models final-attempt selection, not eligibility for a retry.
    raise NotImplementedError("Trace the contract, then implement it")
