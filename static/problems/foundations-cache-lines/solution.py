def solve(data):
     return len({address//data['line_bytes'] for address in data['addresses']})
