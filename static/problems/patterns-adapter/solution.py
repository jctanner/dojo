def solve(client):
    def fetch(user_id):
        row=client.lookup(user_id=user_id)
        return {"id":row["user_id"],"name":row["display_name"]}
    return fetch
