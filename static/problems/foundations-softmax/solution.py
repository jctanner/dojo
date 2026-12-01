def solve(data):
     import math
     largest=max(data); weights=[math.exp(x-largest) for x in data]
     total=sum(weights)
     return [x/total for x in weights]
