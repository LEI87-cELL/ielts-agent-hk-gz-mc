/**
 * 匹配 Agent（长链推理）
 * 分析用户的雅思分数、GPA、预算和目标专业
 * 自动判定选校梯次（冲刺/匹配/保底），并给出针对性建议
 * 
 * 支持两种模式：
 * 1. DeepSeek API 模式：调用 deepseek-reasoner 进行长链推理
 * 2. 本地规则模式：基于内置院校数据库进行匹配
 */

const { matchUniversities } = require("../data/universities");

class MatchAgent {
  constructor(config = {}) {
    this.apiKey = config.apiKey || process.env.DEEPSEEK_API_KEY;
    this.baseUrl = config.baseUrl || process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
    this.model = config.model || "deepseek-reasoner"; // 长链推理模型
    this.useApi = !!this.apiKey && this.apiKey !== "your_deepseek_api_key_here";
    this.tokenUsage = 0;
    this.matchCount = 0;
  }

  /**
   * 执行匹配
   * @param {Object} lead - 线索对象（含profile）
   * @returns {Object} 匹配结果
   */
  async match(lead) {
    this.matchCount++;
    const profile = lead.profile;

    this.log(`启动长链推理... 分析用户ID ${lead.id}`);
    this.log(`  雅思${profile.ieltsScore} | GPA ${profile.gpa} | 预算${profile.budget}万 | 目标${profile.region} - ${profile.targetMajor}`);

    let result;

    if (this.useApi) {
      // DeepSeek API 模式
      result = await this._matchWithAPI(lead);
    } else {
      // 本地规则模式
      result = this._matchWithRules(lead);
    }

    this.log(`匹配完成：冲刺 ${result.reach.length} | 核心 ${result.core.length} | 保底 ${result.safety.length}`);

    return result;
  }

  /**
   * DeepSeek API 长链推理匹配
   */
  async _matchWithAPI(lead) {
    const profile = lead.profile;

    const systemPrompt = `你是一位专业的港珠澳地区留学选校顾问。你需要根据学生的雅思分数、GPA、预算和目标专业，给出冲刺/核心/保底三档选校建议。

请严格按照以下JSON格式输出：
{
  "reasoning": "你的推理过程",
  "reach": [{"university": "学校名", "program": "专业名", "reason": "推荐理由"}],
  "core": [{"university": "学校名", "program": "专业名", "reason": "推荐理由"}],
  "safety": [{"university": "学校名", "program": "专业名", "reason": "推荐理由"}]
}

只推荐英/港/澳/澳门地区的院校。确保推荐理由与学生最看重的因素强关联。`;

    const userPrompt = `学生信息：
- 所在城市：${profile.city}
- 雅思总分：${profile.ieltsScore}
- GPA：${profile.gpa}/4.0
- 年预算：${profile.budget}万人民币
- 目标地区：${profile.region}
- 目标专业方向：${profile.targetMajor}

请给出三档选校建议。`;

    try {
      const fetch = require("node-fetch");
      const startTime = Date.now();

      const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }),
      });

      const data = await response.json();
      const elapsed = Date.now() - startTime;

      // 记录Token消耗
      if (data.usage) {
        this.tokenUsage += (data.usage.total_tokens || 0);
        this.log(`DeepSeek推理完成 | 耗时 ${elapsed}ms | Token消耗 ${data.usage.total_tokens}`);
      }

      // 解析返回
      const content = data.choices?.[0]?.message?.content || "";
      
      // 尝试提取JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        this.log(`推理过程：${parsed.reasoning?.substring(0, 100)}...`);
        
        return {
          reach: parsed.reach || [],
          core: parsed.core || [],
          safety: parsed.safety || [],
          total: (parsed.reach?.length || 0) + (parsed.core?.length || 0) + (parsed.safety?.length || 0),
          reasoning: parsed.reasoning,
          rawResponse: content,
          model: this.model,
          tokenUsage: data.usage?.total_tokens || 0,
        };
      }

      // JSON解析失败，回退到规则模式
      this.log("API返回格式异常，回退到规则匹配");
      return this._matchWithRules(lead);

    } catch (error) {
      this.log(`API调用失败：${error.message}，回退到规则匹配`);
      return this._matchWithRules(lead);
    }
  }

  /**
   * 本地规则匹配（无需API）
   */
  _matchWithRules(lead) {
    const profile = lead.profile;

    this.log(`推理步骤 1/5：匹配雅思${profile.ieltsScore} → 港校语言要求门槛筛选`);
    this.log(`推理步骤 2/5：GPA ${profile.gpa} → 历年录取中位数对比`);
    this.log(`推理步骤 3/5：预算 ${profile.budget}万 → 学费+生活费匹配`);
    this.log(`推理步骤 4/5：目标专业 ${profile.targetMajor} → 专业方向交叉匹配`);
    this.log(`推理步骤 5/5：综合评分 → 梯次划分（冲刺/核心/保底）`);

    const result = matchUniversities(profile);

    // 为每个匹配结果添加推荐理由
    const enrichResult = (items) => items.map(item => ({
      ...item,
      reason: this._generateReason(item, profile),
    }));

    return {
      reach: enrichResult(result.reach),
      core: enrichResult(result.core),
      safety: enrichResult(result.safety),
      total: result.total,
      model: "local-rules",
      tokenUsage: 0,
    };
  }

  /**
   * 生成推荐理由
   */
  _generateReason(item, profile) {
    const reasons = [];
    
    if (profile.ieltsScore >= item.ieltsMin + 0.5) {
      reasons.push(`雅思${profile.ieltsScore}超出要求${(profile.ieltsScore - item.ieltsMin).toFixed(1)}分，语言有优势`);
    } else if (profile.ieltsScore >= item.ieltsMin) {
      reasons.push(`雅思${profile.ieltsScore}刚好达标${item.ieltsMin}要求`);
    }

    if (profile.gpa >= item.gpaMin + 0.3) {
      reasons.push(`GPA ${profile.gpa}高于录取均线`);
    }

    if (item.ranking <= 50) {
      reasons.push(`QS排名${item.ranking}，回国认可度高`);
    }

    if (item.features?.length > 0) {
      reasons.push(item.features[0]);
    }

    return reasons.join("；") || "综合条件匹配";
  }

  /**
   * 日志输出
   */
  log(message) {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const line = `[${timestamp}] [匹配Agent] ${message}`;
    console.log(line);
  }

  /**
   * 获取统计
   */
  getStats() {
    return {
      matchCount: this.matchCount,
      tokenUsage: this.tokenUsage,
      useApi: this.useApi,
      model: this.useApi ? this.model : "local-rules",
    };
  }
}

module.exports = MatchAgent;
