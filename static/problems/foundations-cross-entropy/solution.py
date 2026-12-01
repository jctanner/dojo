def solve(data):
     import math
     return -sum(y*math.log(p)+(1-y)*math.log1p(-p) for y,p in data)/len(data)
