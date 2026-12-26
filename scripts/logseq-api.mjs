import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function parseEnv(text) {
  const result = {};
  for (const rawLine of text.replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

export function loadEnvFromFile(envPath) {
  if (!fs.existsSync(envPath)) {
    throw new Error(
      `Missing .env file at ${envPath}. Copy .env.example to .env and set LOGSEQ_API_TOKEN.`
    );
  }
  return parseEnv(fs.readFileSync(envPath, 'utf8'));
}

function indentDepth(prefix) {
  if (!prefix) return 0;
  let depth = 0;
  let spaces = 0;
  for (const ch of prefix) {
    if (ch === '\t') {
      depth += 1;
    } else if (ch === ' ') {
      spaces += 1;
    }
  }
  return depth + Math.floor(spaces / 2);
}

export function parseOutlinerMarkdown(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const properties = {};
  const blocks = [];
  const stack = [];
  let inHeader = true;
  let lastNode = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (Object.keys(properties).length > 0 && blocks.length === 0) {
        inHeader = false;
      }
      continue;
    }

    if (inHeader) {
      const propMatch = rawLine.match(/^([A-Za-z0-9_/-]+)::\s*(.*)$/);
      if (propMatch && !rawLine.startsWith('-')) {
        properties[propMatch[1]] = propMatch[2].trim();
        continue;
      }
      inHeader = false;
    }

    const bulletMatch = rawLine.match(/^([ \t]*)-(?: (.*)|)$/);
    if (bulletMatch) {
      const depth = indentDepth(bulletMatch[1]);
      const content = (bulletMatch[2] ?? '').trimEnd();
      const node = { content, children: [] };

      while (stack.length > 0 && stack[stack.length - 1].depth >= depth) {
        stack.pop();
      }
      if (stack.length === 0) {
        blocks.push(node);
      } else {
        stack[stack.length - 1].node.children.push(node);
      }
      stack.push({ depth, node });
      lastNode = node;
    } else if (lastNode) {
      lastNode.content = `${lastNode.content}\n${trimmed}`;
    } else {
      const node = { content: trimmed, children: [] };
      blocks.push(node);
      stack.push({ depth: 0, node });
      lastNode = node;
    }
  }

  return { properties, blocks };
}

function formatPropertiesBlock(properties) {
  return Object.entries(properties)
    .map(([key, value]) => `${key}:: ${value}`)
    .join('\n');
}

function normalizeEndpoint(apiUrl) {
  const trimmed = (apiUrl || 'http://127.0.0.1:12315').trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export function createLogseqClient({
  apiUrl = 'http://127.0.0.1:12315',
  token,
  expectedGraph = 'KTTC',
  fetchImpl = fetch,
}) {
  if (!token) {
    throw new Error('Missing LOGSEQ_API_TOKEN. Set it in .env before calling Logseq API.');
  }

  const endpoint = normalizeEndpoint(apiUrl);

  async function call(method, args = []) {
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ method, args }),
      });
    } catch (err) {
      const code = err?.cause?.code || err?.code || '';
      if (code === 'ECONNREFUSED' || /fetch failed/i.test(err?.message || '')) {
        throw new Error(
          `Cannot reach Logseq Local API at ${endpoint}. Make sure Logseq Desktop is open and HTTP APIs server is started.`
        );
      }
      throw new Error(`Logseq API network error (${code || 'unknown'}) while calling ${method}.`);
    }

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error(
          `Logseq API returned HTTP ${response.status} (Unauthorized). Verify LOGSEQ_API_TOKEN in .env matches Logseq API Authorization tokens.`
        );
      }
      throw new Error(`Logseq API returned HTTP ${response.status} while calling ${method}.`);
    }

    return response.json();
  }

  async function ping() {
    return call('logseq.App.getCurrentGraph', []);
  }

  async function assertExpectedGraph() {
    const graph = await ping();
    if (!graph || graph.name !== expectedGraph) {
      const actual = graph?.name ?? 'none';
      throw new Error(
        `Graph Guard blocked write: Expected Logseq graph "${expectedGraph}", but current open graph is "${actual}".`
      );
    }
    return graph;
  }

  async function getPage(pageName) {
    const page = await call('logseq.Editor.getPage', [pageName]);
    if (!page) return null;
    const blocks = await call('logseq.Editor.getPageBlocksTree', [pageName]);
    return { page, blocks: blocks ?? [] };
  }

  async function insertBlocksToPage(pageName, blocks) {
    for (const block of blocks) {
      const created = await call('logseq.Editor.appendBlockInPage', [
        pageName,
        block.content,
      ]);
      if (block.children && block.children.length > 0 && created?.uuid) {
        await call('logseq.Editor.insertBatchBlock', [
          created.uuid,
          block.children,
          { sibling: false },
        ]);
      }
    }
  }

  async function ensurePage(pageName, markdown, { replace = false } = {}) {
    await assertExpectedGraph();
    const { properties, blocks } = parseOutlinerMarkdown(markdown);
    const existing = await call('logseq.Editor.getPage', [pageName]);

    if (!existing) {
      await call('logseq.Editor.createPage', [
        pageName,
        properties,
        { createFirstBlock: false, redirect: false },
      ]);
      await insertBlocksToPage(pageName, blocks);
      return { action: 'created', pageName, blockCount: blocks.length };
    }

    const oldBlocks = (await call('logseq.Editor.getPageBlocksTree', [pageName])) ?? [];
    const hasContent = oldBlocks.some((b) => (b?.content || '').trim().length > 0);

    if (hasContent && !replace) {
      return { action: 'skipped', pageName };
    }

    for (const oldBlock of oldBlocks) {
      if (oldBlock?.uuid) {
        await call('logseq.Editor.removeBlock', [oldBlock.uuid]);
      }
    }

    if (Object.keys(properties).length > 0) {
      await call('logseq.Editor.appendBlockInPage', [
        pageName,
        formatPropertiesBlock(properties),
      ]);
    }
    await insertBlocksToPage(pageName, blocks);
    return {
      action: hasContent ? 'replaced' : 'created',
      pageName,
      blockCount: blocks.length,
    };
  }

  async function appendBlocks(pageName, markdownOrContent) {
    await assertExpectedGraph();
    const { blocks } = parseOutlinerMarkdown(markdownOrContent);
    await insertBlocksToPage(pageName, blocks);
    return { action: 'appended', pageName, blockCount: blocks.length };
  }

  async function query(datalog) {
    return call('logseq.DB.datascriptQuery', [datalog]);
  }

  return {
    call,
    ping,
    assertExpectedGraph,
    getPage,
    ensurePage,
    appendBlocks,
    query,
  };
}

function getFlagValue(args, flag) {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

async function runCli(argv) {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === '-h') {
    console.log(
      [
        'Usage: node scripts/logseq-api.mjs <command> [args]',
        '  ping',
        '  get-page "<Page Name>"',
        '  ensure-page "<Page Name>" --file <markdown-file> [--replace]',
        '  append-block "<Page Name>" (--file <markdown-file> | --content "<text>")',
        '  query "<Datalog query>"',
      ].join('\n')
    );
    return;
  }

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const env = loadEnvFromFile(path.join(repoRoot, '.env'));
  const client = createLogseqClient({
    apiUrl: env.LOGSEQ_API_URL || 'http://127.0.0.1:12315',
    token: env.LOGSEQ_API_TOKEN || env.LOGSEQ_TOKEN,
    expectedGraph: env.LOGSEQ_EXPECTED_GRAPH || 'KTTC',
  });

  if (command === 'ping') {
    const graph = await client.assertExpectedGraph();
    console.log(JSON.stringify(graph, null, 2));
    return;
  }

  if (command === 'get-page') {
    const pageName = rest[0];
    if (!pageName) throw new Error('Missing page name: get-page "<Page Name>"');
    const data = await client.getPage(pageName);
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (command === 'ensure-page') {
    const pageName = rest[0];
    const filePath = getFlagValue(rest, '--file');
    const replace = rest.includes('--replace');
    if (!pageName || !filePath) {
      throw new Error('Usage: ensure-page "<Page Name>" --file <path> [--replace]');
    }
    const markdown = fs.readFileSync(filePath, 'utf8');
    const result = await client.ensurePage(pageName, markdown, { replace });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (command === 'append-block') {
    const pageName = rest[0];
    const filePath = getFlagValue(rest, '--file');
    const content = getFlagValue(rest, '--content');
    if (!pageName || (!filePath && !content)) {
      throw new Error('Usage: append-block "<Page Name>" (--file <path> | --content "<text>")');
    }
    const payload = filePath ? fs.readFileSync(filePath, 'utf8') : content;
    const result = await client.appendBlocks(pageName, payload);
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (command === 'query') {
    const datalog = rest[0];
    if (!datalog) throw new Error('Usage: query "<Datalog query>"');
    const result = await client.query(datalog);
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  runCli(process.argv.slice(2)).catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  });
}
