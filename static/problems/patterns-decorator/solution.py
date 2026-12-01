def solve(send, record):
    def wrapped(message):
        record("start")
        try:
            result=send(message)
        except Exception:
            record("error")
            raise
        record("success")
        return result
    return wrapped
