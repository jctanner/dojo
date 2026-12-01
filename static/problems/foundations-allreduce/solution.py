def solve(data):
     p=data['workers']
     return 2*(p-1)*data['latency']+2*(p-1)/p*data['tensor_bytes']/data['bandwidth']
