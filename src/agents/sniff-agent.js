/**
 * 流量嗅探 Agent
 * 通过关键词监控小红书、知乎等平台的公开留言和咨询
 * 
 * 当前版本：模拟模式（生成模拟线索数据）
 * 可扩展：接入真实平台API
 */

const EventEmitter = require("events");

// 模拟用户池 - 港珠澳地区典型留学意向用户
const MOCK_USERS = [
  { id: 10001, city: "珠海", ieltsScore: 6.5, gpa: 3.7, budget: 30, region: "香港", targetMajor: "商科", platform: "xiaohongshu", keyword: "珠海雅思6.5" },
  { id: 10002, city: "香港", ieltsScore: 7.0, gpa: 3.5, budget: 35, region: "英国", targetMajor: "计算机", platform: "zhihu", keyword: "想申港大" },
  { id: 10003, city: "澳门", ieltsScore: 6.0, gpa: 3.2, budget: 25, region: "香港", targetMajor: "酒店管理", platform: "xiaohongshu", keyword: "澳门大学雅思要求" },
  { id: 10004, city: "深圳", ieltsScore: 6.5, gpa: 3.4, budget: 30, region: "澳大利亚", targetMajor: "数据科学", platform: "zhihu", keyword: "香港留学雅思要求" },
  { id: 10005, city: "珠海", ieltsScore: 7.5, gpa: 3.8, budget: 40, region: "英国", targetMajor: "金融", platform: "xiaohongshu", keyword: "珠海雅思培训" },
  { id: 10006, city: "中山", ieltsScore: 6.0, gpa: 3.0, budget: 20, region: "澳门", targetMajor: "传媒", platform: "xiaohongshu", keyword: "雅思6分能申哪里" },
  { id: 10007, city: "广州", ieltsScore: 6.5, gpa: 3.6, budget: 28, region: "香港", targetMajor: "教育学", platform: "zhihu", keyword: "港中文教育学雅思要求" },
  { id: 10008, city: "珠海", ieltsScore: 7.0, gpa: 3.3, budget: 35, region: "澳大利亚", targetMajor: "护理", platform: "xiaohongshu", keyword: "澳洲护理硕士雅思" },
  { id: 10009, city: "江门", ieltsScore: 6.5, gpa: 3.1, budget: 25, region: "香港", targetMajor: "工程管理", platform: "zhihu", keyword: "雅思6.5香港理工" },
  { id: 10010, city: "东莞", ieltsScore: 6.0, gpa: 3.5, budget: 22, region: "英国", targetMajor: "市场营销", platform: "xiaohongshu", keyword: "英国留学雅思6分" },
  { id: 10011, city: "珠海", ieltsScore: 7.0, gpa: 3.9, budget: 45, region: "香港", targetMajor: "医学", platform: "zhihu", keyword: "港大医学院申请" },
  { id: 10012, city: "佛山", ieltsScore: 6.5, gpa: 3.2, budget: 28, region: "澳大利亚", targetMajor: "会计", platform: "xiaohongshu", keyword: "澳洲会计移民" },
  { id: 10013, city: "香港", ieltsScore: 6.5, gpa: 3.4, budget: 30, region: "英国", targetMajor: "传媒", platform: "zhihu", keyword: "英国传媒硕士选校" },
  { id: 10014, city: "珠海", ieltsScore: 6.0, gpa: 2.8, budget: 18, region: "澳门", targetMajor: "旅游管理", platform: "xiaohongshu", keyword: "澳门旅游学院雅思" },
  { id: 10015, city: "深圳", ieltsScore: 7.0, gpa: 3.6, budget: 35, region: "香港", targetMajor: "金融科技", platform: "zhihu", keyword: "港科大FinTech申请" },
];

class SniffAgent extends EventEmitter {
  constructor(config = {}) {
    super();
    this.keywords = config.keywords || ["珠海雅思", "想申港大", "香港留学雅思要求", "澳门大学雅思", "雅思6.5申请"];
    this.platforms = config.platforms || ["xiaohongshu", "zhihu"];
    this.interval = config.interval || 30000; // 30秒一次嗅探
    this.isRunning = false;
    this.timer = null;
    this.leadCount = 0;
    this.todayLeads = 0;
    this.dailyLimit = config.dailyLimit || 200;
  }

  /**
   * 启动嗅探
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.log("启动流量嗅探 Agent");
    this.log(`监控关键词：${this.keywords.join(" / ")}`);
    this.log(`目标平台：${this.platforms.join(" / ")}`);
    this.log(`每日线索上限：${this.dailyLimit}`);
    this.log("持续监控中...");

    // 立即执行一次
    this._sniff();

    // 定时执行
    this.timer = setInterval(() => {
      if (this.todayLeads < this.dailyLimit) {
        this._sniff();
      } else {
        this.log("已达每日线索上限，暂停嗅探");
      }
    }, this.interval);
  }

  /**
   * 停止嗅探
   */
  stop() {
    this.isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.log("流量嗅探 Agent 已停止");
  }

  /**
   * 执行一次嗅探
   */
  _sniff() {
    // 模拟：从用户池中随机选取1-3个用户
    const count = Math.floor(Math.random() * 3) + 1;
    const shuffled = [...MOCK_USERS].sort(() => Math.random() - 0.5);

    for (let i = 0; i < count && i < shuffled.length; i++) {
      const user = shuffled[i];
      this.leadCount++;
      this.todayLeads++;

      const lead = {
        id: user.id + this.leadCount * 10000,
        source: user.platform,
        keyword: user.keyword,
        timestamp: new Date().toISOString(),
        profile: {
          city: user.city,
          ieltsScore: user.ieltsScore,
          gpa: user.gpa,
          budget: user.budget,
          region: user.region,
          targetMajor: user.targetMajor,
        },
        status: "new" // new -> matched -> contacted -> converted
      };

      this.log(`检测到接口信号：搜索"${user.keyword}"意向用户`);
      this.log(`  来源平台：${user.platform === "xiaohongshu" ? "小红书" : "知乎"} | 关键词命中：${user.keyword}`);
      this.log(`用户ID ${lead.id}，来自${user.city}，雅思总分 ${user.ieltsScore}，目标：${user.region}`);

      // 发射事件，由主调度器接收
      this.emit("lead", lead);
    }
  }

  /**
   * 日志输出
   */
  log(message) {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const line = `[${timestamp}] [嗅探Agent] ${message}`;
    console.log(line);
    this.emit("log", line);
  }

  /**
   * 获取统计
   */
  getStats() {
    return {
      totalLeads: this.leadCount,
      todayLeads: this.todayLeads,
      isRunning: this.isRunning,
      keywords: this.keywords,
      platforms: this.platforms,
    };
  }

  /**
   * 重置每日计数
   */
  resetDaily() {
    this.todayLeads = 0;
    this.log("每日线索计数已重置");
  }
}

module.exports = SniffAgent;
