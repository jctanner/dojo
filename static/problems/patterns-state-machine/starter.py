def solve():
    class Job:
        def __init__(self): self.state="pending"
        def handle(self,event):
            self.state={"start":"running","finish":"succeeded","fail":"failed","cancel":"cancelled"}[event]
            return self.state
    return Job
