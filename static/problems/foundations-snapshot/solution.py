def solve(data):
     visible=[v for v in data['versions'] if v['commit']<=data['snapshot']]
     return max(visible,key=lambda v:v['commit'])['value'] if visible else None
