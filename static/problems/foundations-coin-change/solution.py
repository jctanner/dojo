def solve(data):
     amount=data['amount']; dp=[0]+[float('inf')]*amount
     for x in range(1,amount+1):
         dp[x]=min((dp[x-coin]+1 for coin in data['coins'] if coin<=x),default=float('inf'))
     return -1 if dp[amount]==float('inf') else dp[amount]
