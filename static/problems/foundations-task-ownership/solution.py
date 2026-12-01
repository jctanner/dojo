def solve(data):
     owned=set()
     for kind,task in data:
         if kind=='spawn': owned.add(task)
         elif kind=='join': owned.discard(task)
     return sorted(owned)
