def solve(data):
     import math
     a,b=data['a'],data['b']; denom=math.sqrt(sum(x*x for x in a))*math.sqrt(sum(x*x for x in b))
     return sum(x*y for x,y in zip(a,b))/denom if denom else 0
