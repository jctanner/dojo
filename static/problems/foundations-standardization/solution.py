def solve(data):
     return sum(s['weight']*(s['b_success']/s['b_total']-s['a_success']/s['a_total']) for s in data)
