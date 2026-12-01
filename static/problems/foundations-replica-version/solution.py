def solve(data):
     return max(data,key=lambda r:r['version'])['value']
