def solve(data):
     cache={}; misses=0
     for block in data['blocks']:
         slot=block%data['slots']
         if cache.get(slot)!=block: misses+=1; cache[slot]=block
     return misses
