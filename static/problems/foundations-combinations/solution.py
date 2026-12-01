def solve(data):
     import math
     return math.comb(data['n'],data['k']) if data['k']<=data['n'] else 0
