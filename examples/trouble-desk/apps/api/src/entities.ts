import { randomUUID } from 'node:crypto';
import {
  Entity,
  PrimaryKey,
  Property,
  Unique,
  Index,
  type Opt,
} from '@mikro-orm/core';
import type {
  Policy,
  Priority,
  TicketStatus,
  Visibility,
} from '@desk/contracts';

abstract class Base {
  @PrimaryKey({ type: 'uuid' }) id: string = randomUUID();
  @Property({ type: 'timestamptz' }) createdAt: Opt<Date> = new Date();
}
@Entity()
export class User extends Base {
  @Property({ type: 'string', nullable: true, unique: true }) identitySubject:
    string | null = null;
  @Property({ type: 'string', unique: true }) email!: string;
  @Property({ type: 'string' }) name!: string;
  @Property({ type: 'string', hidden: true }) passwordHash!: string;
  @Property({ type: 'boolean' }) active: Opt<boolean> = true;
  @Property({ type: 'boolean' }) admin: Opt<boolean> = false;
}
@Entity()
export class Session extends Base {
  @Property({ type: 'string', unique: true, hidden: true }) tokenHash!: string;
  @Property({ type: 'uuid' }) userId!: string;
  @Property({ type: 'string' }) csrf!: string;
  @Property({ type: 'timestamptz' }) expiresAt!: Date;
}
@Entity()
export class Team extends Base {
  @Property({ type: 'string', unique: true }) name!: string;
  @Property({ type: 'boolean' }) active: Opt<boolean> = true;
  @Property({ type: 'boolean' }) intake: Opt<boolean> = false;
}
@Entity()
@Unique({ properties: ['teamId', 'userId'] })
export class Membership extends Base {
  @Property({ type: 'uuid' }) teamId!: string;
  @Property({ type: 'uuid' }) userId!: string;
  @Property({ type: 'string' }) role!: 'agent' | 'lead';
}
@Entity()
export class Category extends Base {
  @Property({ type: 'string', unique: true }) name!: string;
  @Property({ type: 'boolean' }) active: Opt<boolean> = true;
}
@Entity()
export class PolicyVersion extends Base {
  @Property({ type: 'json' }) policy!: Policy;
  @Property({ type: 'boolean' }) current: Opt<boolean> = true;
}
@Entity()
@Index({ properties: ['teamId', 'status', 'createdAt'] })
@Index({ properties: ['requesterId', 'createdAt'] })
export class Ticket extends Base {
  @Property({ type: 'string', unique: true }) reference!: string;
  @Property({ type: 'string', length: 200 }) subject!: string;
  @Property({ type: 'text' }) description!: string;
  @Property({ type: 'uuid' }) requesterId!: string;
  @Property({ type: 'uuid' }) categoryId!: string;
  @Property({ type: 'uuid' }) teamId!: string;
  @Property({ type: 'uuid', nullable: true }) ownerId: string | null = null;
  @Property({ type: 'string' }) priority: Opt<Priority> = 'Normal';
  @Property({ type: 'integer' }) priorityRank: Opt<number> = 2;
  @Property({ type: 'string' }) status: Opt<TicketStatus> = 'New';
  @Property({ type: 'integer' }) version: Opt<number> = 1;
  @Property({ type: 'integer' }) cycleNumber: Opt<number> = 1;
  @Property({ type: 'timestamptz' }) updatedAt: Opt<Date> = new Date();
  @Property({ type: 'timestamptz', nullable: true }) resolvedAt: Date | null =
    null;
  @Property({ type: 'timestamptz', nullable: true }) closedAt: Date | null =
    null;
}
@Entity()
@Unique({ properties: ['ticketId', 'number'] })
export class WorkCycle extends Base {
  @Property({ type: 'uuid' }) ticketId!: string;
  @Property({ type: 'integer' }) number: Opt<number> = 1;
  @Property({ type: 'json' }) policy!: Policy;
  @Property({ type: 'string' }) priority!: Priority;
  @Property({ type: 'timestamptz', index: true }) responseDue!: Date;
  @Property({ type: 'timestamptz', index: true }) resolutionDue!: Date;
  @Property({ type: 'timestamptz', nullable: true }) respondedAt: Date | null =
    null;
  @Property({ type: 'timestamptz', nullable: true }) resolvedAt: Date | null =
    null;
  @Property({ type: 'text', nullable: true }) summary: string | null = null;
  @Property({ type: 'string', nullable: true }) resolutionCode: string | null =
    null;
  @Property({ type: 'uuid', nullable: true }) duplicateId: string | null = null;
}
@Entity()
@Index({ properties: ['ticketId', 'createdAt', 'id'] })
export class TicketEvent extends Base {
  @Property({ type: 'uuid' }) ticketId!: string;
  @Property({ type: 'uuid', nullable: true }) actorId: string | null = null;
  @Property({ type: 'string' }) author!: string;
  @Property({ type: 'string' }) kind!: string;
  @Property({ type: 'text' }) body!: string;
  @Property({ type: 'string' }) visibility: Opt<Visibility> = 'public';
  @Property({ type: 'json' }) data: Opt<Record<string, unknown>> = {};
}
@Entity()
export class Attachment extends Base {
  @Property({ type: 'uuid' }) ticketId!: string;
  @Property({ type: 'uuid' }) uploaderId!: string;
  @Property({ type: 'string' }) filename!: string;
  @Property({ type: 'string' }) objectKey!: string;
  @Property({ type: 'string' }) contentType!: string;
  @Property({ type: 'integer' }) size!: number;
  @Property({ type: 'string' }) visibility: Opt<Visibility> = 'public';
  @Property({ type: 'string' }) state: Opt<'pending' | 'clean' | 'rejected'> =
    'pending';
}
@Entity()
@Unique({ properties: ['cycleId', 'target'] })
export class TargetBreach extends Base {
  @Property({ type: 'uuid' }) cycleId!: string;
  @Property({ type: 'string' }) target!: string;
  @Property({ type: 'timestamptz' }) deadline!: Date;
}
@Entity()
@Unique({ properties: ['recipientId', 'eventKey'] })
export class Notification extends Base {
  @Property({ type: 'uuid' }) recipientId!: string;
  @Property({ type: 'uuid' }) ticketId!: string;
  @Property({ type: 'string' }) eventKey!: string;
  @Property({ type: 'string' }) kind!: string;
  @Property({ type: 'timestamptz', nullable: true }) readAt: Date | null = null;
}
@Entity()
export class Job extends Base {
  @Property({ type: 'string', nullable: true, unique: true }) dedupeKey:
    string | null = null;
  @Property({ type: 'string' }) kind!: string;
  @Property({ type: 'json' }) payload!: Record<string, string>;
  @Property({ type: 'integer' }) attempts: Opt<number> = 0;
  @Property({ type: 'timestamptz', index: true }) availableAt: Opt<Date> =
    new Date();
  @Property({ type: 'timestamptz', nullable: true }) completedAt: Date | null =
    null;
  @Property({ type: 'text', nullable: true }) error: string | null = null;
}
@Entity()
@Unique({ properties: ['actorId', 'route', 'key'] })
export class Idempotency extends Base {
  @Property({ type: 'uuid' }) actorId!: string;
  @Property({ type: 'string' }) route!: string;
  @Property({ type: 'string' }) key!: string;
  @Property({ type: 'string' }) hash!: string;
  @Property({ type: 'json' }) result!: Record<string, unknown>;
}
@Entity()
export class ConfigEvent extends Base {
  @Property({ type: 'uuid' }) actorId!: string;
  @Property({ type: 'string' }) kind!: string;
  @Property({ type: 'json' }) data!: Record<string, unknown>;
}
@Entity()
export class LoginFlow extends Base {
  @Property({ type: 'string', unique: true }) tokenHash!: string;
  @Property({ type: 'string' }) state!: string;
  @Property({ type: 'string' }) nonce!: string;
  @Property({ type: 'string' }) verifier!: string;
  @Property({ type: 'timestamptz' }) expiresAt!: Date;
}
export const entities = [
  LoginFlow,
  User,
  Session,
  Team,
  Membership,
  Category,
  PolicyVersion,
  Ticket,
  WorkCycle,
  TicketEvent,
  Attachment,
  TargetBreach,
  Notification,
  Job,
  Idempotency,
  ConfigEvent,
];
