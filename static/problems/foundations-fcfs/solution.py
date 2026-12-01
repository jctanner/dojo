def solve(data):
     clock=0; waits=[]
     for arrival,duration in data:
         start=max(clock,arrival); waits.append(start-arrival); clock=start+duration
     return waits
