def solve(data):
     from collections import OrderedDict
     cache=OrderedDict(); misses=0
     for key in data['requests']:
         if key in cache: cache.move_to_end(key)
         else:
             misses+=1; cache[key]=True
             if len(cache)>data['capacity']: cache.popitem(last=False)
     return misses
