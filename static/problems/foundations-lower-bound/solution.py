def solve(data):
     a=data['values']; lo=0; hi=len(a)
     while lo<hi:
         mid=(lo+hi)//2
         if a[mid]<data['target']: lo=mid+1
         else: hi=mid
     return lo
