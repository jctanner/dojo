def solve(data):
     capacity=1; copies=0
     for size in range(data):
         if size==capacity:
             copies+=size; capacity*=2
     return copies
