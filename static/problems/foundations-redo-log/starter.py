def solve(data):
    # data is log records: [write,tx,key,value] or [commit,tx]. Each transaction has at most one commit and no writes after it. Starting from an empty dict, replay writes belonging to committed transactions in original log order. Ignore all uncommitted writes. Return the dict.
    raise NotImplementedError("Implement the model described above")
