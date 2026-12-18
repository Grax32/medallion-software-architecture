import assert from 'node:assert/strict';
import { createServer, request as proxy } from 'node:http';
import { readFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { chromium, expect } from '@playwright/test';
import { localPostgres } from './local-postgres';
import { connect } from '../apps/api/src/database';
import { createApp } from '../apps/api/src/app';
import { seed } from '../apps/api/src/seed';
async function main() {
  process.env.NODE_ENV = 'test';
  process.env.DEMO_MODE = 'true';
  process.env.DEMO_PASSWORD = 'local-development-only';
  process.env.UPLOAD_DIR = await mkdtemp(
    join(tmpdir(), 'signal-browser-files-'),
  );
  const pg = await localPostgres();
  const orm = await connect();
  let app: Awaited<ReturnType<typeof createApp>> | undefined;
  let web: ReturnType<typeof createServer> | undefined;
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
  try {
    await orm.migrator.up();
    await seed(orm);
    app = await createApp(orm);
    await app.listen(0, '127.0.0.1');
    const api = new URL(await app.getUrl());
    const root = resolve('apps/web/dist/browser');
    web = createServer(async (req, res) => {
      if (req.url?.startsWith('/api/')) {
        const upstream = proxy(
          {
            hostname: api.hostname,
            port: api.port,
            path: req.url,
            method: req.method,
            headers: req.headers,
          },
          (reply) => {
            res.writeHead(reply.statusCode ?? 502, reply.headers);
            reply.pipe(res);
          },
        );
        upstream.on('error', () => res.writeHead(502).end());
        req.pipe(upstream);
        return;
      }
      try {
        const path = decodeURIComponent(
          new URL(req.url ?? '/', 'http://localhost').pathname,
        );
        const file = path === '/' ? 'index.html' : path.slice(1);
        if (file.includes('..')) {
          res.writeHead(404).end();
          return;
        }
        const data = await readFile(join(root, file));
        res.setHeader(
          'Content-Type',
          (
            {
              '.html': 'text/html',
              '.js': 'text/javascript',
              '.css': 'text/css',
            } as Record<string, string>
          )[extname(file)] ?? 'application/octet-stream',
        );
        res.end(data);
      } catch {
        res.writeHead(404).end();
      }
    });
    await new Promise<void>((r) => web!.listen(0, '127.0.0.1', r));
    const address = web.address();
    if (!address || typeof address === 'string') throw new Error('No port');
    const url = `http://127.0.0.1:${address.port}`;
    process.env.APP_ORIGIN = url;
    browser = await chromium.launch({ headless: true });
    const errors: string[] = [];
    async function login(email: string) {
      const page = await browser!.newPage({
        viewport: { width: 1440, height: 1000 },
      });
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(url);
      await page.getByLabel('Email', { exact: true }).fill(email);
      await page
        .getByLabel('Password', { exact: true })
        .fill('local-development-only');
      await page.getByRole('button', { name: 'Open workspace' }).click();
      await expect(
        page.getByRole('button', { name: 'New ticket' }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'New ticket' }),
      ).toBeEnabled();
      return page;
    }
    const requester = await login('requester@demo.local');
    await requester.getByRole('button', { name: 'New ticket' }).click();
    await requester
      .getByLabel('Subject', { exact: true })
      .fill('Laptop cannot reach the network');
    await requester
      .getByLabel('Description', { exact: true })
      .fill('Wi-Fi connects but no pages load.');
    await requester.getByRole('button', { name: 'Submit ticket' }).click();
    await expect(
      requester.getByRole('heading', {
        name: 'Laptop cannot reach the network',
      }),
    ).toBeVisible();
    await requester
      .getByLabel('Public comment', { exact: true })
      .fill('This started this morning.');
    await requester.getByRole('button', { name: 'Post update' }).click();
    await expect(
      requester.getByText('This started this morning.', { exact: true }),
    ).toBeVisible();
    const lead = await login('lead@demo.local');
    await lead.getByRole('button', { name: 'Team queue', exact: true }).click();
    await lead
      .getByRole('button', { name: /TKT-.*Laptop cannot reach/ })
      .click();
    await lead.getByRole('button', { name: 'Claim this ticket' }).click();
    await expect(
      lead.getByRole('button', { name: 'Start investigation' }),
    ).toBeVisible();
    await lead.getByRole('button', { name: 'Start investigation' }).click();
    await lead
      .getByLabel('Comment visibility', { exact: true })
      .selectOption('internal');
    await lead
      .getByLabel('Internal note', { exact: true })
      .fill('Private infrastructure diagnostic.');
    await lead.getByRole('button', { name: 'Post note' }).click();
    await expect(
      lead.getByText('Private infrastructure diagnostic.', { exact: true }),
    ).toBeVisible();
    await requester.getByRole('button', { name: /Refresh/ }).click();
    await expect(
      requester.getByText('Private infrastructure diagnostic.', {
        exact: true,
      }),
    ).toHaveCount(0);
    await lead
      .getByLabel('Resolution summary')
      .fill('Renewed the network lease.');
    await lead.getByRole('button', { name: 'Mark resolved' }).click();
    await expect(lead.locator('.ticket-ref .badge')).toHaveText('Resolved');
    await requester.getByRole('button', { name: /Refresh/ }).click();
    await requester
      .getByLabel('Reason', { exact: true })
      .fill('Network access restored.');
    await requester.getByRole('button', { name: 'Confirm closure' }).click();
    await expect(requester.locator('.ticket-ref .badge')).toHaveText('Closed');
    await lead.getByRole('button', { name: 'Reports', exact: true }).click();
    await expect(
      lead.getByRole('heading', { name: 'Team performance.' }),
    ).toBeVisible();
    await expect(
      lead.getByRole('heading', { name: 'Resolution time' }),
    ).toBeVisible();
    const admin = await login('admin@demo.local');
    await admin
      .getByRole('button', { name: 'Administration', exact: true })
      .click();
    await admin.getByLabel('New category').fill('Browser-tested category');
    await admin
      .getByRole('button', { name: 'Add', exact: true })
      .last()
      .click();
    await expect(
      admin
        .locator('.setting-row')
        .filter({ hasText: 'Browser-tested category' }),
    ).toBeVisible();
    await requester.getByRole('button', { name: 'Back to workspace' }).click();
    await mkdir('.data/screenshots', { recursive: true });
    await requester.screenshot({
      path: '.data/screenshots/queue.png',
      fullPage: true,
    });
    await requester.setViewportSize({ width: 390, height: 844 });
    await requester.screenshot({
      path: '.data/screenshots/mobile.png',
      fullPage: true,
    });
    assert.equal(
      await requester.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
      false,
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS browser: requester submission/comment/closure; lead claim/start/internal note/resolve/reports; admin category; mobile layout; no browser exceptions.',
    );
  } finally {
    if (browser) await browser.close();
    if (web) await new Promise<void>((r) => web!.close(() => r()));
    if (app) await app.close();
    await orm.close();
    await pg.stop();
    await rm(process.env.UPLOAD_DIR!, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
