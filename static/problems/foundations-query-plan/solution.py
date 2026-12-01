def solve(data):
     return 'scan' if data['scan_pages']<=data['height']+data['matches']*data['fetch_cost'] else 'index'
