def solve(data):
     result=[]; t=0; delay=data['base']
     for i in range(data['attempts']):
         if t>=data['deadline']: break
         result.append(t)
         t+=delay; delay=min(data['cap'],delay*2)
     return result
