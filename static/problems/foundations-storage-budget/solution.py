def solve(data):
     return data['requests_per_second']*data['bytes_per_request']*86400*data['retention_days']*data['replicas']
