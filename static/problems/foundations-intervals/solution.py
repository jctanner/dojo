def solve(data):
     end=float('-inf'); count=0
     for a,b in sorted(data,key=lambda x:x[1]):
         if a>=end: count+=1; end=b
     return count
