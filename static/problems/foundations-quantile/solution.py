def solve(data):
     import math
     return sorted(data['values'])[math.ceil(data['p']*len(data['values']))-1]
