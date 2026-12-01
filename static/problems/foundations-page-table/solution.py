def solve(data):
     page,offset=divmod(data['address'],data['page_size'])
     frame=data['table'].get(str(page))
     return None if frame is None else frame*data['page_size']+offset
