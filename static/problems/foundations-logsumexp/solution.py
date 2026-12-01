def solve(data):
     import math
     maximum=max(data)
     return maximum+math.log(sum(math.exp(x-maximum) for x in data))
