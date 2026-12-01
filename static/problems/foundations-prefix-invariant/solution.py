def solve(data):
     balance=0
     for char in data:
         balance += 1 if char=='(' else -1
         if balance<0: return False
     return balance==0
