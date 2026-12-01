def solve(data):
     t=data['transition']
     return data['source'] in ['github','gitlab','jira'] and data['entity_kind']=='work_item' and not data['linked'] and ((t['kind']=='comment_added' and t.get('command')=='/fs-code' and data['actor_kind']=='human') or (t['kind']=='label_changed' and t.get('label')=='ready-to-code' and t.get('action')=='added'))
