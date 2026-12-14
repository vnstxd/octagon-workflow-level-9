export const visible = "(($1 = 'Client' AND r.owner_id = $2) OR ($1 = 'Agent' AND r.assignee_id = $2) OR $1 IN ('Operator','Admin'))"
