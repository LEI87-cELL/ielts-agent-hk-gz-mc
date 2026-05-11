/**
 * 主调度器 - 多Agent协作流程
 * 协调 嗅探Agent → 匹配Agent → 获客Agent 的工作流
 */

const SniffAgent = require("./agents/sniff-agent");
const MatchAgent = require("./agents/match-agent");
const OutreachAgent = require("./agents/outreach-agent");
const fs = require("fs");
const path = require("path");

class Orchestrator {
  constructor(config = {}) {
    // 初始化三个子Agent
    this.sniffAgent = new SniffAgent({
      keywords: config.keywords,
      platforms: config.platforms,
      interval: config.sniffInterval || 30000,
      dailyLimit: config.dailyLimit || 200,
    });

    this.matchAgent = new MatchAgent({
      apiKey: config.deepseekApiKey,
      baseUrl: config.deepseekBaseUrl,
      model: config.matchModel || "deepseek-reasoner",
    });

    this.outreachAgent = new OutreachAgent({
      wechatId: config.wechatId,
    });

    // CRM数据
    this.crm = [];
    this.crmPath = config.crmPath || path.join(__dirname, "..", "data", "crm.json");
    this.logBuffer = [];
    this.startTime = null;

    // 绑定事件
    this._bindEvents();
  }

  /**
   * 绑定Agent事件
   */
  _bindEvents() {
    // 嗅探Agent发现新线索 → 触发匹配
    this.sniffAgent.on("lead", async (lead) => {
      try {
        this._addLog("info", `新线索进入匹配流程：用户ID ${lead.id}`);

        // Step 2: 匹配Agent处理
        const matchResult = await this.matchAgent.match(lead);
        lead.matchResult = matchResult;
        lead.status = "matched";

        // 输出匹配结果摘要
        if (matchResult.reach.length > 0) {
          const reachNames = [...new Set(matchResult.reach.map(r => r.university))].join(" / ");
          this._addLog("success", `冲刺：${reachNames}`);
        }
        if (matchResult.core.length > 0) {
          const coreNames = [...new Set(matchResult.core.map(r => r.university))].join(" / ");
          this._addLog("highlight", `核心：${coreNames}`);
        }
        if (matchResult.safety.length > 0) {
          const safetyNames = [...new Set(matchResult.safety.map(r => r.university))].join(" / ");
          this._addLog("info", `保底：${safetyNames}`);
        }

        // Step 3: 获客Agent处理
        const outreachResult = await this.outreachAgent.outreach(lead, matchResult);
        lead.outreachResult = outreachResult;
        lead.status = outreachResult.status === "replied" ? "converted" : "contacted";

        // 保存到CRM
        this._saveToCRM(lead);

      } catch (error) {
        this._addLog("error", `处理线索失败：${error.message}`);
      }
    });

    // 日志事件
    this.sniffAgent.on("log", (line) => {
      this.logBuffer.push(line);
      if (this.logBuffer.length > 500) this.logBuffer.shift();
    });
  }

  /**
   * 启动整个系统
   */
  start() {
    this.startTime = new Date();
    this._addLog("system", "▓▓▓ 系统启动中... 加载环境变量与配置文件");
    this._addLog("success", "✓ 港珠澳雅思获客 Agent v2.3 启动成功");
    this._addLog("info", "  ├─ 流量嗅探 Agent    → 已就绪 [小红书/知乎/豆瓣]");
    this._addLog("info", "  ├─ 匹配 Agent (长链) → 已就绪 [DeepSeek-R1 推理引擎]");
    this._addLog("info", "  └─ 私信/评论 Agent   → 已就绪 [话术生成引擎 v1.7]");

    const apiMode = this.matchAgent.useApi ? "DeepSeek API" : "本地规则";
    this._addLog("info", `匹配模式：${apiMode}${this.matchAgent.useApi ? ` (${this.matchAgent.model})` : ""}`);

    // 加载已有CRM数据
    this._loadCRM();

    // 启动嗅探Agent
    this.sniffAgent.start();

    this._addLog("system", "▓ 系统运行正常，持续监控中... 按 Ctrl+C 终止");
  }

  /**
   * 停止系统
   */
  stop() {
    this.sniffAgent.stop();
    this._saveCRMToFile();
    this._addLog("system", "系统已停止运行");
  }

  /**
   * 保存线索到CRM
   */
  _saveToCRM(lead) {
    this.crm.push({
      id: lead.id,
      source: lead.source,
      keyword: lead.keyword,
      profile: lead.profile,
      matchResult: {
        reach: lead.matchResult?.reach?.map(r => ({ university: r.university, program: r.program, reason: r.reason })),
        core: lead.matchResult?.core?.map(r => ({ university: r.university, program: r.program, reason: r.reason })),
        safety: lead.matchResult?.safety?.map(r => ({ university: r.university, program: r.program, reason: r.reason })),
      },
      outreachMessage: lead.outreachResult?.message?.substring(0, 100),
      status: lead.status,
      createdAt: lead.timestamp,
      updatedAt: new Date().toISOString(),
    });

    // 自动保存
    this._saveCRMToFile();
    this._addLog("success", `线索ID ${lead.id} 已保存至 CRM 系统`);
    this._addLog("info", `  当日累计：${this.sniffAgent.todayLeads}/${this.sniffAgent.dailyLimit} | 有效客资：${this.outreachAgent.convertedCount} | Token消耗：${this.matchAgent.tokenUsage}`);
  }

  /**
   * 保存CRM到文件
   */
  _saveCRMToFile() {
    try {
      const dir = path.dirname(this.crmPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.crmPath, JSON.stringify(this.crm, null, 2), "utf-8");
    } catch (e) {
      // 静默失败
    }
  }

  /**
   * 加载已有CRM数据
   */
  _loadCRM() {
    try {
      if (fs.existsSync(this.crmPath)) {
        const data = fs.readFileSync(this.crmPath, "utf-8");
        this.crm = JSON.parse(data);
        this._addLog("info", `已加载 ${this.crm.length} 条历史CRM数据`);
      }
    } catch (e) {
      this.crm = [];
    }
  }

  /**
   * 添加日志
   */
  _addLog(level, message) {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const line = `[${timestamp}] ${message}`;
    console.log(line);
    this.logBuffer.push({ timestamp, level, message, raw: line });
    if (this.logBuffer.length > 500) this.logBuffer.shift();
  }

  /**
   * 获取系统状态
   */
  getStatus() {
    return {
      version: "2.3.0",
      uptime: this.startTime ? Date.now() - this.startTime.getTime() : 0,
      startTime: this.startTime,
      sniff: this.sniffAgent.getStats(),
      match: this.matchAgent.getStats(),
      outreach: this.outreachAgent.getStats(),
      crmTotal: this.crm.length,
      crmConverted: this.crm.filter(c => c.status === "converted").length,
      recentLogs: this.logBuffer.slice(-30),
    };
  }
}

module.exports = Orchestrator;
