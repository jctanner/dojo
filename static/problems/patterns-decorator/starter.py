def solve(send, record):
    def wrapped(message):
        record("start")
        result=send(message)
        record("success")
        return result
    return wrapped
