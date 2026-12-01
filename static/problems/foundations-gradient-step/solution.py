def solve(data):
     grad=sum(2*x*(data['w']*x-y) for x,y in data['samples'])/len(data['samples'])
     return data['w']-data['lr']*grad
