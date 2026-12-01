def solve(client, ids, score, record):
    rows=[client.lookup(user_id=user_id) for user_id in ids]
    record(len(rows))
    return rows
