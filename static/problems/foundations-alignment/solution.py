def solve(data):
     pos=0; offsets=[]; maximum=1
     for size,align in data:
         pos=((pos+align-1)//align)*align; offsets.append(pos)
         pos+=size; maximum=max(maximum,align)
     return {'offsets':offsets,'size':((pos+maximum-1)//maximum)*maximum}
