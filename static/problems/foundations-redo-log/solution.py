def solve(data):
     committed={r[1] for r in data if r[0]=='commit'}; state={}
     for record in data:
         if record[0]=='write' and record[1] in committed: state[record[2]]=record[3]
     return state
