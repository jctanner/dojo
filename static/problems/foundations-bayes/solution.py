def solve(data):
     tp=data['prior']*data['sensitivity']
     fp=(1-data['prior'])*data['false_positive']
     return tp/(tp+fp) if tp+fp else None
