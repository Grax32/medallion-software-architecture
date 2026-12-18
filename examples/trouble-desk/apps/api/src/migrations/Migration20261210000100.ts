import { Migration } from '@mikro-orm/migrations';
export class Migration20261210000100 extends Migration {
  override async up(): Promise<void> {
    this
      .addSql(`create table "attachment" ("id" uuid not null, "created_at" timestamptz not null, "ticket_id" uuid not null, "uploader_id" uuid not null, "filename" varchar(255) not null, "object_key" varchar(255) not null, "content_type" varchar(255) not null, "size" int not null, "visibility" varchar(255) not null default 'public', "state" varchar(255) not null default 'pending', constraint "attachment_pkey" primary key ("id"));

create table "category" ("id" uuid not null, "created_at" timestamptz not null, "name" varchar(255) not null, "active" boolean not null default true, constraint "category_pkey" primary key ("id"));
alter table "category" add constraint "category_name_unique" unique ("name");

create table "config_event" ("id" uuid not null, "created_at" timestamptz not null, "actor_id" uuid not null, "kind" varchar(255) not null, "data" jsonb not null, constraint "config_event_pkey" primary key ("id"));

create table "idempotency" ("id" uuid not null, "created_at" timestamptz not null, "actor_id" uuid not null, "route" varchar(255) not null, "key" varchar(255) not null, "hash" varchar(255) not null, "result" jsonb not null, constraint "idempotency_pkey" primary key ("id"));
alter table "idempotency" add constraint "idempotency_actor_id_route_key_unique" unique ("actor_id", "route", "key");

create table "job" ("id" uuid not null, "created_at" timestamptz not null, "dedupe_key" varchar(255) null, "kind" varchar(255) not null, "payload" jsonb not null, "attempts" int not null default 0, "available_at" timestamptz not null, "completed_at" timestamptz null, "error" text null, constraint "job_pkey" primary key ("id"));
alter table "job" add constraint "job_dedupe_key_unique" unique ("dedupe_key");
create index "job_available_at_index" on "job" ("available_at");

create table "membership" ("id" uuid not null, "created_at" timestamptz not null, "team_id" uuid not null, "user_id" uuid not null, "role" varchar(255) not null, constraint "membership_pkey" primary key ("id"));
alter table "membership" add constraint "membership_team_id_user_id_unique" unique ("team_id", "user_id");

create table "notification" ("id" uuid not null, "created_at" timestamptz not null, "recipient_id" uuid not null, "ticket_id" uuid not null, "event_key" varchar(255) not null, "kind" varchar(255) not null, "read_at" timestamptz null, constraint "notification_pkey" primary key ("id"));
alter table "notification" add constraint "notification_recipient_id_event_key_unique" unique ("recipient_id", "event_key");

create table "policy_version" ("id" uuid not null, "created_at" timestamptz not null, "policy" jsonb not null, "current" boolean not null default true, constraint "policy_version_pkey" primary key ("id"));

create table "session" ("id" uuid not null, "created_at" timestamptz not null, "token_hash" varchar(255) not null, "user_id" uuid not null, "csrf" varchar(255) not null, "expires_at" timestamptz not null, constraint "session_pkey" primary key ("id"));
alter table "session" add constraint "session_token_hash_unique" unique ("token_hash");

create table "target_breach" ("id" uuid not null, "created_at" timestamptz not null, "cycle_id" uuid not null, "target" varchar(255) not null, "deadline" timestamptz not null, constraint "target_breach_pkey" primary key ("id"));
alter table "target_breach" add constraint "target_breach_cycle_id_target_unique" unique ("cycle_id", "target");

create table "team" ("id" uuid not null, "created_at" timestamptz not null, "name" varchar(255) not null, "active" boolean not null default true, "intake" boolean not null default false, constraint "team_pkey" primary key ("id"));
alter table "team" add constraint "team_name_unique" unique ("name");

create table "ticket" ("id" uuid not null, "created_at" timestamptz not null, "reference" varchar(255) not null, "subject" varchar(200) not null, "description" text not null, "requester_id" uuid not null, "category_id" uuid not null, "team_id" uuid not null, "owner_id" uuid null, "priority" varchar(255) not null default 'Normal', "status" varchar(255) not null default 'New', "version" int not null default 1, "cycle_number" int not null default 1, "updated_at" timestamptz not null, "resolved_at" timestamptz null, "closed_at" timestamptz null, constraint "ticket_pkey" primary key ("id"));
alter table "ticket" add constraint "ticket_reference_unique" unique ("reference");
create index "ticket_requester_id_created_at_index" on "ticket" ("requester_id", "created_at");
create index "ticket_team_id_status_created_at_index" on "ticket" ("team_id", "status", "created_at");

create table "ticket_event" ("id" uuid not null, "created_at" timestamptz not null, "ticket_id" uuid not null, "actor_id" uuid null, "author" varchar(255) not null, "kind" varchar(255) not null, "body" text not null, "visibility" varchar(255) not null default 'public', "data" jsonb not null, constraint "ticket_event_pkey" primary key ("id"));
create index "ticket_event_ticket_id_created_at_id_index" on "ticket_event" ("ticket_id", "created_at", "id");

create table "user" ("id" uuid not null, "created_at" timestamptz not null, "email" varchar(255) not null, "name" varchar(255) not null, "password_hash" varchar(255) not null, "active" boolean not null default true, "admin" boolean not null default false, constraint "user_pkey" primary key ("id"));
alter table "user" add constraint "user_email_unique" unique ("email");

create table "work_cycle" ("id" uuid not null, "created_at" timestamptz not null, "ticket_id" uuid not null, "number" int not null default 1, "policy" jsonb not null, "priority" varchar(255) not null, "response_due" timestamptz not null, "resolution_due" timestamptz not null, "responded_at" timestamptz null, "resolved_at" timestamptz null, "summary" text null, "resolution_code" varchar(255) null, "duplicate_id" uuid null, constraint "work_cycle_pkey" primary key ("id"));
create index "work_cycle_response_due_index" on "work_cycle" ("response_due");
create index "work_cycle_resolution_due_index" on "work_cycle" ("resolution_due");
alter table "work_cycle" add constraint "work_cycle_ticket_id_number_unique" unique ("ticket_id", "number");

`);
    this.addSql(
      "create sequence ticket_reference_seq; alter table ticket add constraint ticket_owner_required check (status = 'New' or owner_id is not null); create unique index one_intake_team on team (intake) where intake; create unique index one_current_policy on policy_version (current) where current;",
    );
  }
}
