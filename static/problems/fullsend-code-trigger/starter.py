def solve(data):
    # data has source, entity_kind, linked (boolean), actor_kind, and transition. transition has kind and optionally command, label, action. Return whether the code trigger matches: source in github/gitlab/jira; entity_kind work_item; not linked; and either comment_added with command /fs-code and human actor, or label_changed with label ready-to-code and action added. This models selection only, not authorization.
    raise NotImplementedError("Trace the contract, then implement it")
