def solve(data):
    # data has attempts>=0 (including initial attempt), base>0, cap>=base, deadline>=0, in one time unit. Attempt 0 starts at t=0 if 0<deadline. Before retry k>=1 wait min(cap,base*2^(k-1)). Attempts take zero time in this model. Return start times strictly less than deadline, up to attempts.
    raise NotImplementedError("Implement the model described above")
