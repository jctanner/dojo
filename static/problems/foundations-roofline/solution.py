def solve(data):
     compute=data['operations']/data['ops_per_second']; memory=data['bytes']/data['bytes_per_second']
     return {'seconds':max(compute,memory),'bottleneck':'compute' if compute>memory else 'memory' if memory>compute else 'balanced'}
