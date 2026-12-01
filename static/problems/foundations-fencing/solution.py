def solve(data):
     highest=-1; value=None; accepted=[]
     for epoch,new in data:
         ok=epoch>=highest; accepted.append(ok)
         if ok: highest=epoch; value=new
     return {'accepted':accepted,'value':value}
