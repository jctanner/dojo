def solve(data):
     return [sum(a*b for a,b in zip(row,data['vector'])) for row in data['matrix']]
