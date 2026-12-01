def solve(data):
     if data['no_post'] or (data['has_loop'] and not data['validated']): return False
     if data['error']=='agent': return data['result_object']
     if data['error']=='other': return False
     return not data['transcript_error']
