def solve(data):
     mean=sum(x*p for x,p in data)
     return {'mean':mean,'variance':sum(p*(x-mean)**2 for x,p in data)}
