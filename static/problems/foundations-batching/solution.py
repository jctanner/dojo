def solve(data):
     batches=(data['items']+data['batch_size']-1)//data['batch_size']
     return {'batches':batches,'total_ms':batches*data['overhead_ms']+data['items']*data['item_ms']}
