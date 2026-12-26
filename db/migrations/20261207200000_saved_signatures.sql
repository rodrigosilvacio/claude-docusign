-- One saved signature PNG per account; deleted with the account.

create table if not exists saved_signatures (
  user_id text primary key references "user"(id) on delete cascade,
  image bytea not null,
  updated_at bigint not null
);
