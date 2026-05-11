/**
 * 港珠澳雅思留学获客 Agent - 话术模板库
 */

const templates = {
  // 评论回复模板
  comment: [
    "同学你好！{school}对雅思{ielts}很友好，你的GPA有优势，我来帮你具体匹配一下专业方向~",
    "雅思{ielts}申请{region}还是很有竞争力的！{school}的{program}和你背景很对口，需要详细方案可以私信我",
    "我也是从珠海出来的，{school}的{program}确实适合你这个条件，需要文书和选校建议可以聊聊",
    "港珠澳地区申请{region}有地缘优势！{school}的{program}可以重点关注，我可以帮你分析一下录取概率",
  ],
  // 私信模板
  dm: [
    "同学好！看到你对{region}留学感兴趣，你的雅思{ielts}+GPA {gpa}其实很有竞争力。\n\n根据我的经验，你的条件可以这样规划：\n- 冲刺：{reachSchools}\n- 核心：{coreSchools}\n- 保底：{safetySchools}\n\n需要我帮你做详细的选校方案吗？可以加我微信细聊👇",
    "你好！我是做港珠澳地区留学咨询的，看到你的情况觉得{school}的{program}非常适合你。\n\n{school}这个专业的优势：\n✅ 雅思{ieltsMin}即可申请，你的{ielts}完全达标\n✅ QS排名{ranking}，回国认可度高\n✅ {feature}\n\n需要具体申请方案的话可以私信我，加微信给你做免费评估~",
  ],
  // 朋友圈引流文案
  moments: [
    "雅思{ielts}能申什么学校？\n\n港珠澳同学专属选校攻略：\n冲刺→{reachSchools}\n核心→{coreSchools}\n保底→{safetySchools}\n\nGPA {gpa}+雅思{ielts}，港三大有戏！\n需要方案私信我",
  ],
  // 知乎回答模板
  zhihu: [
    "谢邀！珠海考鸭申请{region}选校的问题我来回答。\n\n先说结论：雅思{ielts}申请{region}是有竞争力的，关键看你怎么选专业和学校。\n\n以你的条件（GPA {gpa}，雅思{ielts}），建议分三档申请：\n\n冲刺档：{reachSchools}\n- 这些学校综排高，但部分专业对雅思{ielts}友好\n\n核心档：{coreSchools}\n- 录取概率最大，专业匹配度高\n\n保底档：{safetySchools}\n- 确保有学上，同时质量不差\n\n详细的专业推荐和文书建议，可以私信我交流~",
  ]
};

/**
 * 根据匹配结果生成话术
 * @param {Object} matchResult - matchUniversities的返回结果
 * @param {Object} profile - 用户画像
 * @param {string} platform - 目标平台 (xiaohongshu/zhihu/dm)
 * @returns {string} 生成的话术
 */
function generateMessage(matchResult, profile, platform = "xiaohongshu") {
  const { ieltsScore, gpa } = profile;
  const { reach, core, safety } = matchResult;

  // 提取学校名称
  const reachSchools = [...new Set(reach.map(r => r.university))].join(" / ");
  const coreSchools = [...new Set(core.map(r => r.university))].join(" / ");
  const safetySchools = [...new Set(safety.map(r => r.university))].join(" / ");

  // 最佳匹配
  const bestMatch = core[0] || reach[0] || safety[0];

  // 选择模板
  let templateList;
  switch (platform) {
    case "zhihu":
      templateList = templates.zhihu;
      break;
    case "dm":
      templateList = templates.dm;
      break;
    default:
      templateList = templates.comment;
  }

  const template = templateList[Math.floor(Math.random() * templateList.length)];

  // 替换变量
  return template
    .replace(/{school}/g, bestMatch?.university || "目标院校")
    .replace(/{ielts}/g, ieltsScore)
    .replace(/{ieltsMin}/g, bestMatch?.ieltsMin || "6.5")
    .replace(/{gpa}/g, gpa)
    .replace(/{region}/g, bestMatch?.region || "香港")
    .replace(/{program}/g, bestMatch?.program || "相关专业")
    .replace(/{ranking}/g, bestMatch?.ranking || "")
    .replace(/{feature}/g, bestMatch?.features?.[0] || "专业实力强")
    .replace(/{reachSchools}/g, reachSchools || "待匹配")
    .replace(/{coreSchools}/g, coreSchools || "待匹配")
    .replace(/{safetySchools}/g, safetySchools || "待匹配");
}

module.exports = { templates, generateMessage };
