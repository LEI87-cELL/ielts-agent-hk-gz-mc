/**
 * Web 仪表盘 - Express 服务
 * 实时展示 Agent 运行状态、线索数据、匹配结果
 */

const express = require("express");

function createDashboard(orchestrator) {
  const app = express();
  app.use(express.json());

  // API路由
  app.get("/api/status", (req, res) => {
    res.json(orchestrator.getStatus());
  });

  app.get("/api/crm", (req, res) => {
    const { status, limit = 50 } = req.query;
    let data = orchestrator.crm;
    if (status) {
      data = data.filter(c => c.status === status);
    }
    res.json(data.slice(-parseInt(limit)));
  });

  app.get("/api/crm/stats", (req, res) => {
    const crm = orchestrator.crm;
    const byStatus = {
      new: crm.filter(c => c.status === "new").length,
      matched: crm.filter(c => c.status === "matched").length,
      contacted: crm.filter(c => c.status === "contacted").length,
      converted: crm.filter(c => c.status === "converted").length,
    };
    const byRegion = {};
    crm.forEach(c => {
      const r = c.profile?.region || "unknown";
      byRegion[r] = (byRegion[r] || 0) + 1;
    });
    const byPlatform = {};
    crm.forEach(c => {
      const p = c.source || "unknown";
      byPlatform[p] = (byPlatform[p] || 0) + 1;
    });
    res.json({ total: crm.length, byStatus, byRegion, byPlatform });
  });

  // 仪表盘前端
  app.get("/", (req, res) => {
    res.send(getDashboardHTML());
  });

  return app;
}

function getDashboardHTML() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>港珠澳雅思获客 Agent - 控制台</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: #0C0C0C;
    color: #CCCCCC;
    font-family: 'Cascadia Code', 'Consolas', 'Courier New', monospace;
    min-height: 100vh;
  }
  .header {
    background: #1A1A2E;
    padding: 16px 24px;
    border-bottom: 1px solid #2A2A4A;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .header h1 {
    font-size: 18px;
    color: #9D4EDD;
    font-weight: 600;
  }
  .header .status-badge {
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 12px;
    background: #1B4332;
    color: #52B788;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .header .status-badge .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #52B788;
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  .container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    padding: 20px;
    max-width: 1400px;
    margin: 0 auto;
  }
  .card {
    background: #16162A;
    border: 1px solid #2A2A4A;
    border-radius: 8px;
    padding: 20px;
  }
  .card.full { grid-column: 1 / -1; }
  .card h2 {
    font-size: 14px;
    color: #9D4EDD;
    margin-bottom: 16px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .metric-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }
  .metric {
    background: #1A1A2E;
    border-radius: 6px;
    padding: 16px;
    text-align: center;
  }
  .metric .value {
    font-size: 28px;
    font-weight: 700;
    color: #52B788;
    margin-bottom: 4px;
  }
  .metric .label {
    font-size: 11px;
    color: #666;
    text-transform: uppercase;
  }
  .metric.purple .value { color: #9D4EDD; }
  .metric.blue .value { color: #4FC1FF; }
  .metric.orange .value { color: #FF9F43; }
  .log-container {
    background: #0C0C0C;
    border-radius: 6px;
    padding: 12px;
    max-height: 400px;
    overflow-y: auto;
    font-size: 12px;
    line-height: 1.8;
  }
  .log-container::-webkit-scrollbar { width: 6px; }
  .log-container::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
  .log-line { white-space: pre-wrap; word-break: break-all; }
  .log-line .ts { color: #569CD6; }
  .log-line .success { color: #6A9955; }
  .log-line .warn { color: #CE9178; }
  .log-line .highlight { color: #4EC9B0; }
  .log-line .info { color: #9CDCFE; }
  .crm-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .crm-table th {
    background: #1A1A2E;
    color: #9D4EDD;
    padding: 8px 12px;
    text-align: left;
    font-weight: 600;
    border-bottom: 1px solid #2A2A4A;
  }
  .crm-table td {
    padding: 8px 12px;
    border-bottom: 1px solid #1A1A2E;
  }
  .crm-table tr:hover td { background: #1A1A2E; }
  .status-tag {
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
  }
  .status-tag.new { background: #1B4332; color: #52B788; }
  .status-tag.matched { background: #1A2744; color: #4FC1FF; }
  .status-tag.contacted { background: #2A1A44; color: #9D4EDD; }
  .status-tag.converted { background: #4A1A1A; color: #FF6B6B; }
  .agent-list {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }
  .agent-card {
    background: #1A1A2E;
    border-radius: 6px;
    padding: 16px;
    border-left: 3px solid;
  }
  .agent-card.sniff { border-color: #4FC1FF; }
  .agent-card.match { border-color: #9D4EDD; }
  .agent-card.outreach { border-color: #52B788; }
  .agent-card h3 {
    font-size: 13px;
    margin-bottom: 8px;
    color: #CCC;
  }
  .agent-card .stat {
    font-size: 11px;
    color: #888;
    margin: 4px 0;
  }
  .agent-card .stat span { color: #CCC; float: right; }
</style>
</head>
<body>

<div class="header">
  <h1>港珠澳雅思获客 Agent v2.3</h1>
  <div class="status-badge">
    <span class="dot"></span>
    系统运行中
  </div>
</div>

<div class="container">
  <!-- 核心指标 -->
  <div class="card full">
    <h2>核心指标</h2>
    <div class="metric-grid">
      <div class="metric">
        <div class="value" id="m-today">-</div>
        <div class="label">今日线索</div>
      </div>
      <div class="metric purple">
        <div class="value" id="m-converted">-</div>
        <div class="label">有效客资</div>
      </div>
      <div class="metric blue">
        <div class="value" id="m-rate">-</div>
        <div class="label">转化率</div>
      </div>
      <div class="metric orange">
        <div class="value" id="m-tokens">-</div>
        <div class="label">Token消耗</div>
      </div>
    </div>
  </div>

  <!-- Agent状态 -->
  <div class="card full">
    <h2>Agent 状态</h2>
    <div class="agent-list">
      <div class="agent-card sniff">
        <h3>流量嗅探 Agent</h3>
        <div class="stat">运行状态 <span id="sniff-status">-</span></div>
        <div class="stat">今日线索 <span id="sniff-today">-</span></div>
        <div class="stat">关键词 <span id="sniff-keywords">-</span></div>
      </div>
      <div class="agent-card match">
        <h3>匹配 Agent (长链推理)</h3>
        <div class="stat">匹配模式 <span id="match-model">-</span></div>
        <div class="stat">匹配次数 <span id="match-count">-</span></div>
        <div class="stat">Token消耗 <span id="match-tokens">-</span></div>
      </div>
      <div class="agent-card outreach">
        <h3>私信/评论 Agent</h3>
        <div class="stat">已发送 <span id="outreach-sent">-</span></div>
        <div class="stat">已转化 <span id="outreach-converted">-</span></div>
        <div class="stat">转化率 <span id="outreach-rate">-</span></div>
      </div>
    </div>
  </div>

  <!-- 实时日志 -->
  <div class="card full">
    <h2>实时日志</h2>
    <div class="log-container" id="log-container"></div>
  </div>

  <!-- CRM线索列表 -->
  <div class="card full">
    <h2>CRM 线索列表</h2>
    <div style="overflow-x: auto;">
      <table class="crm-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>来源</th>
            <th>城市</th>
            <th>雅思</th>
            <th>GPA</th>
            <th>目标地区</th>
            <th>冲刺</th>
            <th>核心</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody id="crm-body"></tbody>
      </table>
    </div>
  </div>
</div>

<script>
  function formatNum(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return String(n);
  }

  async function refresh() {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      
      document.getElementById('m-today').textContent = data.sniff.todayLeads;
      document.getElementById('m-converted').textContent = data.crmConverted;
      document.getElementById('m-rate').textContent = data.outreach.conversionRate;
      document.getElementById('m-tokens').textContent = formatNum(data.match.tokenUsage);

      document.getElementById('sniff-status').textContent = data.sniff.isRunning ? '运行中' : '已停止';
      document.getElementById('sniff-today').textContent = data.sniff.todayLeads;
      document.getElementById('sniff-keywords').textContent = data.sniff.keywords.slice(0,3).join(', ');
      document.getElementById('match-model').textContent = data.match.model;
      document.getElementById('match-count').textContent = data.match.matchCount;
      document.getElementById('match-tokens').textContent = formatNum(data.match.tokenUsage);
      document.getElementById('outreach-sent').textContent = data.outreach.messageCount;
      document.getElementById('outreach-converted').textContent = data.outreach.convertedCount;
      document.getElementById('outreach-rate').textContent = data.outreach.conversionRate;

      // 日志
      const logEl = document.getElementById('log-container');
      const wasAtBottom = logEl.scrollTop + logEl.clientHeight >= logEl.scrollHeight - 20;
      logEl.innerHTML = data.recentLogs.map(l => {
        if (typeof l === 'string') return '<div class="log-line">' + escapeHtml(l) + '</div>';
        return '<div class="log-line"><span class="ts">[' + l.timestamp + ']</span> ' + escapeHtml(l.message) + '</div>';
      }).join('');
      if (wasAtBottom) logEl.scrollTop = logEl.scrollHeight;
    } catch (e) {}

    try {
      const crmRes = await fetch('/api/crm?limit=20');
      const crmData = await crmRes.json();
      const tbody = document.getElementById('crm-body');
      tbody.innerHTML = crmData.reverse().map(c => '<tr>' +
        '<td>' + c.id + '</td>' +
        '<td>' + (c.source === 'xiaohongshu' ? '小红书' : '知乎') + '</td>' +
        '<td>' + (c.profile?.city || '-') + '</td>' +
        '<td>' + (c.profile?.ieltsScore || '-') + '</td>' +
        '<td>' + (c.profile?.gpa || '-') + '</td>' +
        '<td>' + (c.profile?.region || '-') + '</td>' +
        '<td>' + (c.matchResult?.reach?.map(r => r.university).join(', ') || '-') + '</td>' +
        '<td>' + (c.matchResult?.core?.map(r => r.university).join(', ') || '-') + '</td>' +
        '<td><span class="status-tag ' + c.status + '">' + c.status + '</span></td>' +
        '</tr>').join('');
    } catch (e) {}
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  refresh();
  setInterval(refresh, 5000);
</script>
</body>
</html>`;
}

module.exports = createDashboard;
