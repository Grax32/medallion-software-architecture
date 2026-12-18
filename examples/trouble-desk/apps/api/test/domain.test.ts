import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultPolicy } from '@desk/contracts';
import {
  checkVersion,
  deadlines,
  nextStatus,
  overdue,
  percentile,
} from '../src/domain';
import { contentType } from '../src/files.service';
const now = new Date('2026-12-10T12:00:00Z');
test('deadline boundary is inclusive and completed targets retain breach evidence', () => {
  const due = deadlines(now, 'Critical', defaultPolicy);
  assert.equal(due.responseDue.toISOString(), '2026-12-10T13:00:00.000Z');
  assert.equal(
    overdue(due.responseDue, due.responseDue, new Date(+due.responseDue + 1)),
    false,
  );
  assert.equal(
    overdue(
      due.responseDue,
      new Date(+due.responseDue + 1),
      new Date(+due.responseDue + 1),
    ),
    true,
  );
  assert.equal(overdue(due.responseDue, null, due.responseDue), false);
});
test('closed reopening window includes boundary and rejects later requests', () => {
  const boundary = new Date(+now + 30 * 86400000);
  assert.equal(
    nextStatus('Closed', 'reopen', now, defaultPolicy, boundary),
    'Assigned',
  );
  assert.throws(() =>
    nextStatus('Closed', 'reopen', now, defaultPolicy, new Date(+boundary + 1)),
  );
  assert.throws(() => nextStatus('New', 'resolve', null, defaultPolicy, now));
  assert.equal(
    nextStatus('Resolved', 'reopen', null, defaultPolicy, now),
    'In Progress',
  );
});
test('version preconditions distinguish absent, stale and current', () => {
  assert.throws(
    () => checkVersion(2),
    (e) => (e as any).getStatus() === 428,
  );
  assert.throws(
    () => checkVersion(2, '1'),
    (e) => (e as any).getStatus() === 412,
  );
  checkVersion(2, '"2"');
});
test('timing statistics exclude missing samples and use nearest-rank percentile', () => {
  assert.equal(percentile([], 0.5), null);
  assert.equal(percentile([100, 20, 10, 30], 0.5), 20);
  assert.equal(percentile([100, 20, 10, 30], 0.9), 100);
});
test('file signatures reject binary and invalid text before scanner submission', () => {
  assert.equal(contentType(Buffer.from('hello')), 'text/plain');
  assert.equal(contentType(Buffer.from('%PDF-1.7')), 'application/pdf');
  assert.throws(() => contentType(Buffer.from([0, 1, 2])));
  assert.throws(() => contentType(Buffer.from([255, 254])));
});
