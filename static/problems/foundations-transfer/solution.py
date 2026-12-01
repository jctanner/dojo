def solve(data):
     return data['round_trips']*data['rtt_ms']+1000*data['bytes']/data['bytes_per_second']
