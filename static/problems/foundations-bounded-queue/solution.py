def solve(data):
     queue=0; dropped=0
     for incoming in data['arrivals']:
         accepted=min(incoming,data['capacity']-queue)
         dropped+=incoming-accepted; queue=max(0,queue+accepted-data['service'])
     return {'remaining':queue,'dropped':dropped}
