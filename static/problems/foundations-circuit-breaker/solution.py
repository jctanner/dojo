def solve(data):
     failures=0
     for i,ok in enumerate(data['outcomes']):
         failures=0 if ok else failures+1
         if failures>=data['threshold']: return i
     return None
