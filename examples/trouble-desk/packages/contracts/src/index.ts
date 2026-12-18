export const priorities = ['Critical', 'High', 'Normal', 'Low'] as const;
export type Priority = (typeof priorities)[number];
export const statuses = [
  'New',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
] as const;
export type TicketStatus = (typeof statuses)[number];
export const resolutionCodes = [
  'Fixed',
  'Fulfilled',
  'Duplicate',
  'Cancelled',
  'No Action Required',
] as const;
export type ResolutionCode = (typeof resolutionCodes)[number];
export type Visibility = 'public' | 'internal';
export type Action = 'start' | 'resolve' | 'close' | 'reopen';
export interface Policy {
  targets: Record<Priority, { response: number; resolution: number }>;
  closeDays: number;
  reopenDays: number;
}
export const defaultPolicy: Policy = {
  targets: {
    Critical: { response: 3600, resolution: 28800 },
    High: { response: 14400, resolution: 86400 },
    Normal: { response: 86400, resolution: 259200 },
    Low: { response: 172800, resolution: 604800 },
  },
  closeDays: 7,
  reopenDays: 30,
};
export interface Profile {
  id: string;
  name: string;
  email: string;
  admin: boolean;
  memberships: { teamId: string; role: 'agent' | 'lead' }[];
  csrf: string;
}
export interface TicketView {
  id: string;
  reference: string;
  subject: string;
  description: string;
  categoryId: string;
  priority: Priority;
  status: TicketStatus;
  teamId: string;
  ownerId: string | null;
  requesterId: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  actions: string[];
  cycle: {
    number: number;
    responseDue: string;
    resolutionDue: string;
    respondedAt: string | null;
    resolvedAt: string | null;
    summary: string | null;
  };
}
export interface TimelineEntry {
  id: string;
  kind: string;
  body: string;
  author: string;
  visibility: Visibility;
  createdAt: string;
}
export interface Directory {
  teams: { id: string; name: string }[];
  users: { id: string; name: string; teamIds: string[] }[];
  categories: { id: string; name: string }[];
}
export interface AttachmentView {
  id: string;
  filename: string;
  visibility: Visibility;
  state: string;
  size: number;
}
export interface ApiError {
  code: string;
  message: string;
  correlationId: string;
  fields?: unknown;
}
