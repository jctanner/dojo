def solve():
    class Bus:
        def __init__(self):
            self.callbacks={}
            self.next_id=0
        def subscribe(self,callback):
            token=self.next_id
            self.next_id+=1
            self.callbacks[token]=callback
            def unsubscribe():
                self.callbacks.pop(token,None)
            return unsubscribe
        def emit(self,event):
            for callback in tuple(self.callbacks.values()):
                callback(event)
    return Bus
