def solve(data):
     a,b=data['a'],data['b']; norm=sum(x*x for x in b)
     scale=sum(x*y for x,y in zip(a,b))/norm if norm else 0
     return [scale*x for x in b]
