def solve():
    class Builder:
        def __init__(self):
            self._title=""
            self._sections=[]
        def title(self,text):
            self._title=text
            return self
        def add(self,section):
            self._sections.append(section)
            return self
        def build(self):
            if not self._title: raise ValueError("title required")
            return {"title":self._title,"sections":list(self._sections)}
    return Builder
