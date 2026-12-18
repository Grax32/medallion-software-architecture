import { Migration } from '@mikro-orm/migrations';
export class Migration20261210000300 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      'alter table "user" add column identity_subject varchar(255) null unique;',
    );
    this.addSql(
      'create table login_flow (id uuid primary key, created_at timestamptz not null, token_hash varchar(255) not null unique, state varchar(255) not null, nonce varchar(255) not null, verifier varchar(255) not null, expires_at timestamptz not null);',
    );
  }
}
