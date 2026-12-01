def solve(client, ids, score, record):
    rows=[]
    for user_id in ids:
        row=client.lookup(user_id=user_id)
        rows.append({"id":row["user_id"],"name":row["display_name"]})
    ranked=sorted(rows,key=score)
    record(len(ranked))
    return ranked
