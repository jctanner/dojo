def solve(send, recipient, message):
    def execute():
        return send(recipient,message)
    return execute
