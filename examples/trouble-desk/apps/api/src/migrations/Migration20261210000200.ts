import { Migration } from '@mikro-orm/migrations';
export class Migration20261210000200 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table ticket add column priority_rank integer not null default 2; update ticket set priority_rank=case priority when 'Critical' then 0 when 'High' then 1 when 'Normal' then 2 else 3 end; create index ticket_priority_queue_idx on ticket(team_id, priority_rank, created_at, id);`,
    );
    const links: Record<string, Record<string, string>> = {
      session: { user_id: '"user"' },
      membership: { user_id: '"user"', team_id: 'team' },
      ticket: {
        requester_id: '"user"',
        owner_id: '"user"',
        category_id: 'category',
        team_id: 'team',
      },
      work_cycle: { ticket_id: 'ticket' },
      ticket_event: { ticket_id: 'ticket', actor_id: '"user"' },
      attachment: { ticket_id: 'ticket', uploader_id: '"user"' },
      target_breach: { cycle_id: 'work_cycle' },
      notification: { recipient_id: '"user"', ticket_id: 'ticket' },
      idempotency: { actor_id: '"user"' },
      config_event: { actor_id: '"user"' },
    };
    for (const [table, columns] of Object.entries(links))
      for (const [column, target] of Object.entries(columns))
        this.addSql(
          `alter table "${table}" add constraint "${table}_${column}_fk" foreign key ("${column}") references ${target} (id) on delete restrict deferrable initially deferred;`,
        );
    this.addSql(
      `alter table ticket add constraint ticket_status_valid check (status in ('New','Assigned','In Progress','Resolved','Closed'));`,
    );
    this.addSql(
      `alter table ticket add constraint ticket_priority_valid check (priority in ('Critical','High','Normal','Low'));`,
    );
    this.addSql(
      `alter table ticket add constraint ticket_priority_rank_valid check (priority_rank = case priority when 'Critical' then 0 when 'High' then 1 when 'Normal' then 2 when 'Low' then 3 else -1 end);`,
    );
    this.addSql(
      `alter table membership add constraint membership_role_valid check (role in ('agent','lead'));`,
    );
    this.addSql(
      `alter table attachment add constraint attachment_size_valid check (size > 0 and size <= 10485760);`,
    );
    this.addSql(
      `alter table attachment add constraint attachment_state_valid check (state in ('pending','clean','rejected'));`,
    );
    this.addSql(
      `alter table attachment add constraint attachment_visibility_valid check (visibility in ('public','internal'));`,
    );
    this.addSql(
      `alter table ticket_event add constraint event_visibility_valid check (visibility in ('public','internal'));`,
    );
  }
}
