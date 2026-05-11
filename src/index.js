/**
 * 港珠澳雅思留学获客 Agent v2.3
 * 入口文件
 * 
 * 用法：
 *   node src/index.js              # 启动Agent（终端模式）
 *   node src/index.js --dashboard  # 启动Agent + Web仪表盘
 */

require("dotenv").config();

const Orchestrator = require("./orchestrator");
const createDashboard = require("./dashboard");

// 配置
const config = {
  deepseekApiKey: process.env.DEEPSEEK_API_KEY,
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL,
  keywords: (process.env.MONITOR_KEYWORDS || "珠海雅思,想申港大,香港留学雅思要求,澳门大学雅思,雅思6.5申请").split(","),
  platforms: (process.env.TARGET_PLATFORMS || "xiaohongshu,zhihu").split(","),
  dailyLimit: parseInt(process.env.DAILY_LEAD_LIMIT) || 200,
  sniffInterval: parseInt(process.env.SNIFF_INTERVAL_MS) || 30000,
  matchModel: process.env.MATCH_MODEL || "deepseek-reasoner",
  crmPath: process.env.CRM_DATA_PATH,
  wechatId: process.env.WECHAT_ID || "ielts_agent_zhuhai",
};

// 创建调度器
const orchestrator = new Orchestrator(config);

// 启动系统
orchestrator.start();

// 是否启动仪表盘
const enableDashboard = process.argv.includes("--dashboard") || process.env.ENABLE_DASHBOARD === "true";

if (enableDashboard) {
  const app = createDashboard(orchestrator);
  const port = parseInt(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`\n[${new Date().toISOString().replace("T", " ").substring(0, 19)}] Web 仪表盘已启动：http://localhost:${port}\n`);
  });
}

// 优雅退出
process.on("SIGINT", () => {
  console.log("\n\n正在停止系统...");
  orchestrator.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  orchestrator.stop();
  process.exit(0);
});
