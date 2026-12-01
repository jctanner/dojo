def solve():
    class Bus:
        def __init__(self): self.callbacks=[]
        def subscribe(self,callback):
            self.callbacks.append(callback)
            return lambda: None
        def emit(self,event):
            for callback in self.callbacks: callback(event)
    return Bus
