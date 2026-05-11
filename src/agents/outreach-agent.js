/**
 * 私信/评论 Agent
 * 根据匹配结果，自动生成高回复率的个性化引流文案
 * 通过模拟真实咨询顾问的语气引导用户私信或添加微信
 */

const { generateMessage } = require("../data/templates");

class OutreachAgent {
  constructor(config = {}) {
    this.wechatId = config.wechatId || "ielts_agent_zhuhai";
    this.platforms = config.platforms || ["xiaohongshu", "zhihu"];
    this.messageCount = 0;
    this.convertedCount = 0;
    this.responseRate = 0.62; // 模拟回复率
  }

  /**
   * 生成并"发送"引流文案
   * @param {Object} lead - 线索对象
   * @param {Object} matchResult - 匹配结果
   * @returns {Object} 发送结果
   */
  async outreach(lead, matchResult) {
    this.messageCount++;

    const platform = lead.source;
    const profile = lead.profile;

    this.log(`获客模块启动，用户ID ${lead.id}，目标平台：${platform}`);

    // 1. 选择话术策略
    const strategy = this._selectStrategy(lead, matchResult);
    this.log(`话术策略：${strategy.type} | 风格：${strategy.style}`);

    // 2. 生成文案
    let message;
    if (strategy.useApi) {
      // 可扩展：调用DeepSeek生成个性化文案
      message = generateMessage(matchResult, profile, strategy.platform);
    } else {
      message = generateMessage(matchResult, profile, strategy.platform);
    }

    this.log(`文案生成完成（${message.length}字）`);
    this.log(`  内容预览：${message.substring(0, 60)}...`);

    // 3. 模拟发送
    const sendResult = {
      leadId: lead.id,
      platform: platform,
      strategy: strategy,
      message: message,
      sentAt: new Date().toISOString(),
      status: "sent",
      estimatedResponseRate: this._estimateResponseRate(lead, strategy),
    };

    // 4. 模拟回复概率
    if (Math.random() < sendResult.estimatedResponseRate) {
      sendResult.status = "replied";
      this.convertedCount++;
      this.log(`用户ID ${lead.id} 已回复！转化成功`);
    } else {
      this.log(`用户ID ${lead.id} 暂未回复，已加入二次跟进队列`);
    }

    return sendResult;
  }

  /**
   * 选择话术策略
   */
  _selectStrategy(lead, matchResult) {
    const profile = lead.profile;
    const { reach, core, safety } = matchResult;

    // 根据用户画像选择策略
    let type, style, platform;

    // 高价值客户（雅思6.5+，目标香港前三大）
    if (profile.ieltsScore >= 6.5 && profile.region === "香港" && profile.gpa >= 3.3) {
      type = "premium";
      style = "专业顾问";
      platform = "dm"; // 直接私信
    }
    // 潜力客户（雅思6.0-6.5，目标明确）
    else if (profile.ieltsScore >= 6.0 && profile.region !== "all") {
      type = "standard";
      style = "友善学长";
      platform = lead.source === "zhihu" ? "zhihu" : "xiaohongshu";
    }
    // 待培育客户
    else {
      type = "nurture";
      style = "鼓励陪伴";
      platform = "xiaohongshu";
    }

    return {
      type,
      style,
      platform,
      useApi: false, // 可扩展为调用DeepSeek生成
    };
  }

  /**
   * 估算回复率
   */
  _estimateResponseRate(lead, strategy) {
    let rate = 0.3; // 基础回复率

    // 私信比评论回复率高
    if (strategy.platform === "dm") rate += 0.25;

    // 高价值客户更主动
    if (lead.profile.ieltsScore >= 6.5) rate += 0.1;
    if (lead.profile.gpa >= 3.5) rate += 0.05;

    // 专业顾问风格更有信任感
    if (strategy.style === "专业顾问") rate += 0.1;

    return Math.min(rate, 0.85);
  }

  /**
   * 日志输出
   */
  log(message) {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const line = `[${timestamp}] [获客Agent] ${message}`;
    console.log(line);
  }

  /**
   * 获取统计
   */
  getStats() {
    return {
      messageCount: this.messageCount,
      convertedCount: this.convertedCount,
      conversionRate: this.messageCount > 0
        ? (this.convertedCount / this.messageCount * 100).toFixed(1) + "%"
        : "0%",
    };
  }
}

module.exports = OutreachAgent;
