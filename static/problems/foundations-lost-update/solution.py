def solve(data):
     shared=data['initial']; registers={}
     for worker,op in data['events']:
         if op=='read': registers[worker]=shared
         elif op=='inc': registers[worker]+=1
         else: shared=registers[worker]
     return shared
