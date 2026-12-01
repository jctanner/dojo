def solve(data):
     return [w-data['lr']*(g+2*data['lambda']*w) for w,g in zip(data['weights'],data['data_gradient'])]
