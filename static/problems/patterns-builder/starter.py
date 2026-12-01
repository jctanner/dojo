def solve():
    class Builder:
        sections=[]
        def title(self,text):
            self._title=text
            return self
        def add(self,section):
            self.sections.append(section)
            return self
        def build(self):
            return {"title":getattr(self,"_title",""),"sections":self.sections}
    return Builder
