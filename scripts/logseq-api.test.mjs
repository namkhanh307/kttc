import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  parseEnv,
  parseOutlinerMarkdown,
  createLogseqClient,
  summarizeProgress,
  formatProgressSummary,
} from './logseq-api.mjs';

test('parseEnv parses key-value pairs, strips quotes, and ignores comments', () => {
  const raw = [
    '# Comment line',
    '',
    'LOGSEQ_API_URL="http://127.0.0.1:12315"',
    "LOGSEQ_API_TOKEN='secret-token-123'",
    'EXTRA_KEY = plain_value',
  ].join('\r\n');

  assert.deepEqual(parseEnv(raw), {
    LOGSEQ_API_URL: 'http://127.0.0.1:12315',
    LOGSEQ_API_TOKEN: 'secret-token-123',
    EXTRA_KEY: 'plain_value',
  });
});

test('parseOutlinerMarkdown extracts top page properties and nested blocks with tabs', () => {
  const md = [
    'type:: concept',
    'phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
    'alias:: Inflation, CPI',
    '',
    '- ## Định nghĩa 1 câu',
    '\t- Mức giá chung tăng lên theo thời gian.',
    '- ## Ôn tập (#card)',
    '\t- Khi lãi suất tăng, lạm phát thay đổi thế nào? #card',
    '\t\t- Có xu hướng hạ nhiệt do chi phí vay tăng.',
  ].join('\n');

  const parsed = parseOutlinerMarkdown(md);
  assert.deepEqual(parsed.properties, {
    type: 'concept',
    phase: '[[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
    alias: 'Inflation, CPI',
  });
  assert.deepEqual(parsed.blocks, [
    {
      content: '## Định nghĩa 1 câu',
      children: [
        { content: 'Mức giá chung tăng lên theo thời gian.', children: [] },
      ],
    },
    {
      content: '## Ôn tập (#card)',
      children: [
        {
          content: 'Khi lãi suất tăng, lạm phát thay đổi thế nào? #card',
          children: [
            {
              content: 'Có xu hướng hạ nhiệt do chi phí vay tăng.',
              children: [],
            },
          ],
        },
      ],
    },
  ]);
});

test('parseOutlinerMarkdown keeps multiline continuation lines and block properties attached to parent block', () => {
  const md = [
    'type:: guide',
    '',
    '- KTTC - Khái niệm',
    '  template:: KTTC - Khái niệm',
    '  template-including-parent:: false',
    '\t- ## Định nghĩa',
    '\t\t- Ý chính',
  ].join('\n');

  const parsed = parseOutlinerMarkdown(md);
  assert.deepEqual(parsed.properties, { type: 'guide' });
  assert.deepEqual(parsed.blocks, [
    {
      content:
        'KTTC - Khái niệm\ntemplate:: KTTC - Khái niệm\ntemplate-including-parent:: false',
      children: [
        {
          content: '## Định nghĩa',
          children: [{ content: 'Ý chính', children: [] }],
        },
      ],
    },
  ]);
});

test('createLogseqClient sends Bearer token and validates KTTC graph guard', async () => {
  const calls = [];
  const fakeFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, headers: init.headers, body });
    if (body.method === 'logseq.App.getCurrentGraph') {
      return {
        ok: true,
        status: 200,
        json: async () => ({ name: 'KTTC', path: 'C:/Users/nakyu/Documents/GitHub/KTTC' }),
      };
    }
    throw new Error(`Unexpected method: ${body.method}`);
  };

  const client = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: 'top-secret-token',
    expectedGraph: 'KTTC',
    fetchImpl: fakeFetch,
  });

  const graph = await client.assertExpectedGraph();
  assert.equal(graph.name, 'KTTC');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://127.0.0.1:12315/api');
  assert.equal(calls[0].headers.Authorization, 'Bearer top-secret-token');
});

test('assertExpectedGraph rejects writes when a different Logseq graph is open', async () => {
  const fakeFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ name: 'PersonalNotes', path: 'C:/Notes' }),
  });

  const client = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: 'top-secret-token',
    expectedGraph: 'KTTC',
    fetchImpl: fakeFetch,
  });

  await assert.rejects(
    () => client.assertExpectedGraph(),
    /Expected Logseq graph "KTTC".*PersonalNotes/
  );
});

test('ensurePage creates new page with properties and nested blocks via API', async () => {
  const methods = [];
  let uuidCounter = 0;
  const fakeFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    methods.push(body);
    switch (body.method) {
      case 'logseq.App.getCurrentGraph':
        return { ok: true, status: 200, json: async () => ({ name: 'KTTC' }) };
      case 'logseq.Editor.getPage':
        return { ok: true, status: 200, json: async () => null };
      case 'logseq.Editor.createPage':
        return {
          ok: true,
          status: 200,
          json: async () => ({ name: body.args[0].toLowerCase(), originalName: body.args[0] }),
        };
      case 'logseq.Editor.appendBlockInPage':
        uuidCounter += 1;
        return {
          ok: true,
          status: 200,
          json: async () => ({ uuid: `uuid-${uuidCounter}`, content: body.args[1] }),
        };
      case 'logseq.Editor.insertBatchBlock':
        return { ok: true, status: 200, json: async () => [] };
      default:
        throw new Error(`Unexpected method: ${body.method}`);
    }
  };

  const client = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: 'top-secret-token',
    fetchImpl: fakeFetch,
  });

  const result = await client.ensurePage(
    'Lạm phát',
    'type:: concept\nalias:: Inflation\n\n- ## Định nghĩa\n\t- Giá chung tăng.'
  );

  assert.equal(result.action, 'created');
  assert.deepEqual(
    methods.map((m) => m.method),
    [
      'logseq.App.getCurrentGraph',
      'logseq.Editor.getPage',
      'logseq.Editor.createPage',
      'logseq.Editor.appendBlockInPage',
      'logseq.Editor.insertBatchBlock',
    ]
  );
  assert.deepEqual(methods[2].args, [
    'Lạm phát',
    { type: 'concept', alias: 'Inflation' },
    { createFirstBlock: false, redirect: false },
  ]);
  assert.deepEqual(methods[4].args, [
    'uuid-1',
    [{ content: 'Giá chung tăng.', children: [] }],
    { sibling: false },
  ]);
});

test('ensurePage skips existing page unless replace is true, and replaces blocks when replace is true', async () => {
  const methods = [];
  const fakeFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    methods.push(body);
    switch (body.method) {
      case 'logseq.App.getCurrentGraph':
        return { ok: true, status: 200, json: async () => ({ name: 'KTTC' }) };
      case 'logseq.Editor.getPage':
        return { ok: true, status: 200, json: async () => ({ originalName: 'Lạm phát' }) };
      case 'logseq.Editor.getPageBlocksTree':
        return {
          ok: true,
          status: 200,
          json: async () => [{ uuid: 'old-1', content: 'old content' }],
        };
      case 'logseq.Editor.removeBlock':
        return { ok: true, status: 200, json: async () => null };
      case 'logseq.Editor.appendBlockInPage':
        return { ok: true, status: 200, json: async () => ({ uuid: 'new-1' }) };
      default:
        throw new Error(`Unexpected method: ${body.method}`);
    }
  };

  const client = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: 'top-secret-token',
    fetchImpl: fakeFetch,
  });

  const skipped = await client.ensurePage('Lạm phát', '- Mới');
  assert.equal(skipped.action, 'skipped');

  methods.length = 0;
  const replaced = await client.ensurePage('Lạm phát', 'type:: concept\n\n- Mới', {
    replace: true,
  });
  assert.equal(replaced.action, 'replaced');
  assert.deepEqual(
    methods.map((m) => m.method),
    [
      'logseq.App.getCurrentGraph',
      'logseq.Editor.getPage',
      'logseq.Editor.getPageBlocksTree',
      'logseq.Editor.removeBlock',
      'logseq.Editor.appendBlockInPage',
      'logseq.Editor.appendBlockInPage',
    ]
  );
  assert.equal(methods[4].args[1], 'type:: concept');
  assert.equal(methods[5].args[1], 'Mới');
});

test('ensurePage populates virtual stub page (linked elsewhere, no file/blocks) without requiring replace', async () => {
  const methods = [];
  const fakeFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    methods.push(body);
    switch (body.method) {
      case 'logseq.App.getCurrentGraph':
        return { ok: true, status: 200, json: async () => ({ name: 'KTTC' }) };
      case 'logseq.Editor.getPage':
        return { ok: true, status: 200, json: async () => ({ originalName: 'Lạm phát' }) };
      case 'logseq.Editor.getPageBlocksTree':
        return { ok: true, status: 200, json: async () => [] };
      case 'logseq.Editor.appendBlockInPage':
        return { ok: true, status: 200, json: async () => ({ uuid: 'new-1' }) };
      default:
        throw new Error(`Unexpected method: ${body.method}`);
    }
  };

  const client = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: 'top-secret-token',
    fetchImpl: fakeFetch,
  });

  const res = await client.ensurePage('Lạm phát', 'type:: concept\n\n- Nội dung mới');
  assert.equal(res.action, 'created');
  assert.equal(methods[3].args[1], 'type:: concept');
  assert.equal(methods[4].args[1], 'Nội dung mới');
});

test('API error messages for 401 and connection refused never leak the token', async () => {
  const secret = 'super-secret-do-not-leak-999';

  const unauthorizedClient = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: secret,
    fetchImpl: async () => ({
      ok: false,
      status: 401,
      text: async () => `Unauthorized for ${secret}`,
    }),
  });

  await assert.rejects(
    () => unauthorizedClient.ping(),
    (err) => {
      assert.match(err.message, /401/);
      assert.ok(!err.message.includes(secret), 'Token must not appear in error message');
      return true;
    }
  );

  const offlineClient = createLogseqClient({
    apiUrl: 'http://127.0.0.1:12315',
    token: secret,
    fetchImpl: async () => {
      const err = new TypeError('fetch failed');
      err.cause = { code: 'ECONNREFUSED' };
      throw err;
    },
  });

  await assert.rejects(
    () => offlineClient.ping(),
    (err) => {
      assert.match(err.message, /Cannot reach Logseq Local API/);
      assert.ok(!err.message.includes(secret), 'Token must not appear in error message');
      return true;
    }
  );
});

function createTempPagesDir(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kttc-progress-'));
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content, 'utf8');
  }
  return dir;
}

test('summarizeProgress counts concepts by status/phase, pending hub concepts, sources, and practice logs', () => {
  const dir = createTempPagesDir({
    'Tiền tệ và Hệ thống Tiền tệ.md': [
      'type:: hub',
      'phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
      '',
      '- ## 🧩 Danh sách khái niệm chờ học *(bọc thành liên kết khi bắt đầu học)*',
      '\t- [[Tiền tệ]] *(Money)*',
      '\t- Lịch sử Tiền tệ *(History of Money)*',
      '\t- Bản vị Vàng *(Gold Standard)*',
    ].join('\n'),
    'Tiền tệ.md': [
      'type:: concept',
      'phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
      'domain:: [[Tiền tệ và Hệ thống Tiền tệ]]',
      'status:: learning',
      '',
      '- ## Định nghĩa 1 câu',
    ].join('\n'),
    'Lạm phát.md': [
      'type:: concept',
      'phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
      'domain:: [[Kinh tế Vĩ mô]]',
      'status:: mastered',
      '',
      '- ## Định nghĩa 1 câu',
    ].join('\n'),
    'Thư viện Tài liệu KTTC.md': [
      'type:: moc',
      '',
      '- ## GĐ1 — [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
      '\t- 🎬 *How The Economic Machine Works* — Ray Dalio · `to-read`',
      '\t- 📕 [[Tiền tệ lên ngôi]] — Niall Ferguson · `reading`',
    ].join('\n'),
    'Tiền tệ lên ngôi.md': [
      'type:: source',
      'phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
      'status:: reading',
      '',
      '- Ghi chú',
    ].join('\n'),
    'Tin tức - 2026-12-26 - Fed giữ lãi suất.md': [
      'type:: news-case',
      'date:: 2026-12-26',
      '',
      '- Sự kiện',
    ].join('\n'),
    'Thực hành - 2026-12-26 - Thu chi.md': [
      'type:: practice-log',
      'date:: 2026-12-26',
      '',
      '- Hành động',
    ].join('\n'),
  });

  try {
    const summary = summarizeProgress(dir);
    assert.deepEqual(summary.concepts, {
      total: 2,
      seed: 0,
      learning: 1,
      mastered: 1,
      inProgress: ['Tiền tệ'],
      masteredList: ['Lạm phát'],
    });
    assert.equal(summary.pendingTotal, 2);
    assert.equal(summary.phases['GĐ1 - Tiền tệ và Kinh tế cơ bản'].pending.length, 2);
    assert.deepEqual(
      summary.phases['GĐ1 - Tiền tệ và Kinh tế cơ bản'].pending.map((item) => item.name),
      ['Lịch sử Tiền tệ', 'Bản vị Vàng']
    );
    assert.deepEqual(summary.sources, { toRead: 1, reading: 1, done: 0 });
    assert.equal(summary.newsCases, 1);
    assert.equal(summary.practiceLogs, 1);
    assert.deepEqual(summary.nextRecommended, {
      action: 'continue',
      concept: 'Tiền tệ',
      phase: 'GĐ1 - Tiền tệ và Kinh tế cơ bản',
      domain: 'Tiền tệ và Hệ thống Tiền tệ',
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('summarizeProgress recommends first pending concept in phase order when nothing is in learning', () => {
  const dir = createTempPagesDir({
    'Kinh tế Vi mô.md': [
      'type:: hub',
      'phase:: [[GĐ1 - Tiền tệ và Kinh tế cơ bản]]',
      '',
      '- ## 🧩 Danh sách khái niệm chờ học',
      '\t- Cung và Cầu *(Supply and Demand)*',
    ].join('\n'),
    'Tài chính Cá nhân.md': [
      'type:: hub',
      'phase:: [[GĐ2 - Tài chính cá nhân và Kế toán cơ bản]]',
      '',
      '- ## 🧩 Danh sách khái niệm chờ học',
      '\t- Quản lý Thu chi *(Budgeting)*',
    ].join('\n'),
  });

  try {
    const summary = summarizeProgress(dir);
    assert.deepEqual(summary.nextRecommended, {
      action: 'start',
      concept: 'Cung và Cầu',
      phase: 'GĐ1 - Tiền tệ và Kinh tế cơ bản',
      domain: 'Kinh tế Vi mô',
    });
    const text = formatProgressSummary(summary);
    assert.match(text, /KTTC Progress/);
    assert.match(text, /Cung và Cầu/);
    assert.match(text, /GĐ1/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
