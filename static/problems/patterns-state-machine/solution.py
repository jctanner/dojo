def solve():
    class Job:
        transitions={
            ("pending","start"):"running", ("pending","cancel"):"cancelled",
            ("running","finish"):"succeeded", ("running","fail"):"failed",
            ("running","cancel"):"cancelled",
        }
        def __init__(self): self.state="pending"
        def handle(self,event):
            key=(self.state,event)
            if key not in self.transitions: raise ValueError("invalid transition")
            self.state=self.transitions[key]
            return self.state
    return Job
