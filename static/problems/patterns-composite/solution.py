def solve():
    class File:
        def __init__(self,size): self.size=size
        def total(self): return self.size
    class Folder:
        def __init__(self,children): self.children=tuple(children)
        def total(self): return sum(child.total() for child in self.children)
    return File, Folder
