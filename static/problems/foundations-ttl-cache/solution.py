def solve(data):
     return {e['key']:e['value'] for e in data['entries'] if e['expires']>data['now']}
