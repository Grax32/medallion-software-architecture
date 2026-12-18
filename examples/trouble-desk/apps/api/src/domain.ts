import { HttpException } from '@nestjs/common';
import type { Action, Policy, Priority, TicketStatus } from '@desk/contracts';
export function fail(status: number, code: string, message: string): never {
  throw new HttpException({ code, message }, status);
}
export function checkVersion(current: number, header?: string) {
  if (!header)
    fail(428, 'version_required', 'Refresh the ticket and supply If-Match.');
  if (header !== `"${current}"` && header !== String(current))
    fail(
      412,
      'stale_version',
      'The ticket changed. Refresh before retrying; your draft is preserved.',
    );
}
export function nextStatus(
  status: TicketStatus,
  action: Action,
  closedAt: Date | null,
  policy: Policy,
  now: Date,
): TicketStatus {
  if (action === 'start' && status === 'Assigned') return 'In Progress';
  if (action === 'resolve' && status === 'In Progress') return 'Resolved';
  if (action === 'close' && status === 'Resolved') return 'Closed';
  if (action === 'reopen' && status === 'Resolved') return 'In Progress';
  if (
    action === 'reopen' &&
    status === 'Closed' &&
    closedAt &&
    now.getTime() <= closedAt.getTime() + policy.reopenDays * 86400000
  )
    return 'Assigned';
  return fail(
    409,
    'invalid_transition',
    'This action is not available in the current ticket state.',
  );
}
export function deadlines(start: Date, priority: Priority, policy: Policy) {
  const target = policy.targets[priority];
  return {
    responseDue: new Date(+start + target.response * 1000),
    resolutionDue: new Date(+start + target.resolution * 1000),
  };
}
export const overdue = (deadline: Date, event: Date | null, now: Date) =>
  event ? event > deadline : now > deadline;
export function percentile(values: number[], p: number) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)];
}
