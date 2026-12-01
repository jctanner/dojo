def solve(send, recipient, message):
    result=send(recipient,message)
    return lambda: result
