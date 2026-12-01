def solve(data):
     if not data['configured'] or not data['predicate_valid']: return 'denied'
     if data['cancelled']: return 'deferred'
     if not data['authorized']: return 'denied'
     if not data['resolved']: return 'deferred'
     return {'true':'eligible','false':'non-match','unknown':'deferred','limit':'deferred','malformed':'deferred','error':'denied'}[data['evaluation']]
