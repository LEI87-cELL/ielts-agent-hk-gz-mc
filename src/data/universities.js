/**
 * 港珠澳雅思留学获客 Agent - 院校数据库
 * 包含英/港/澳主要院校的雅思要求、GPA门槛、学费等信息
 */

const universities = [
  // ===== 香港地区 =====
  {
    id: "hku",
    name: "香港大学",
    nameEn: "The University of Hong Kong",
    region: "香港",
    tier: 1,
    ranking: 26,
    programs: [
      { name: "Master of Business Administration", ieltsMin: 6.5, gpaMin: 3.5, tuition: 580000, currency: "HKD" },
      { name: "MSc in Computer Science", ieltsMin: 6.0, gpaMin: 3.3, tuition: 480000, currency: "HKD" },
      { name: "MA in Applied Linguistics", ieltsMin: 7.0, gpaMin: 3.3, tuition: 168000, currency: "HKD" },
      { name: "Master of Architecture", ieltsMin: 6.0, gpaMin: 3.2, tuition: 420000, currency: "HKD" },
    ],
    features: ["亚洲顶尖", "国际认可度高", "就业优势明显"],
    livingCost: { min: 120000, max: 180000, currency: "HKD/year" }
  },
  {
    id: "cuhk",
    name: "香港中文大学",
    nameEn: "The Chinese University of Hong Kong",
    region: "香港",
    tier: 1,
    ranking: 47,
    programs: [
      { name: "MA in Hotel Administration", ieltsMin: 6.5, gpaMin: 3.3, tuition: 280000, currency: "HKD" },
      { name: "MSc in Marketing", ieltsMin: 6.5, gpaMin: 3.3, tuition: 310000, currency: "HKD" },
      { name: "MSc in Information Engineering", ieltsMin: 6.5, gpaMin: 3.2, tuition: 290000, currency: "HKD" },
      { name: "MA in Translation", ieltsMin: 7.0, gpaMin: 3.3, tuition: 155000, currency: "HKD" },
    ],
    features: ["书院制", "校园环境优美", "人文学科强"],
    livingCost: { min: 100000, max: 160000, currency: "HKD/year" }
  },
  {
    id: "ust",
    name: "香港科技大学",
    nameEn: "Hong Kong University of Science and Technology",
    region: "香港",
    tier: 1,
    ranking: 60,
    programs: [
      { name: "MSc in Business Analytics", ieltsMin: 6.5, gpaMin: 3.3, tuition: 330000, currency: "HKD" },
      { name: "MSc in Data-Driven Modeling", ieltsMin: 6.5, gpaMin: 3.2, tuition: 260000, currency: "HKD" },
      { name: "MSc in Financial Technology", ieltsMin: 6.5, gpaMin: 3.4, tuition: 350000, currency: "HKD" },
    ],
    features: ["科技领域突出", "商科与科技融合", "创业氛围浓厚"],
    livingCost: { min: 100000, max: 160000, currency: "HKD/year" }
  },
  {
    id: "polyu",
    name: "香港理工大学",
    nameEn: "Hong Kong Polytechnic University",
    region: "香港",
    tier: 2,
    ranking: 65,
    programs: [
      { name: "MSc in Hotel Management", ieltsMin: 6.0, gpaMin: 3.0, tuition: 240000, currency: "HKD" },
      { name: "MSc in Supply Chain Management", ieltsMin: 6.0, gpaMin: 3.0, tuition: 220000, currency: "HKD" },
      { name: "MA in Design", ieltsMin: 6.0, gpaMin: 3.0, tuition: 210000, currency: "HKD" },
      { name: "MSc in Engineering Business Management", ieltsMin: 6.0, gpaMin: 3.0, tuition: 230000, currency: "HKD" },
    ],
    features: ["酒店管理全球前列", "实用导向", "就业率高"],
    livingCost: { min: 100000, max: 150000, currency: "HKD/year" }
  },
  {
    id: "cityu",
    name: "香港城市大学",
    nameEn: "City University of Hong Kong",
    region: "香港",
    tier: 2,
    ranking: 70,
    programs: [
      { name: "MSc in Business Information Systems", ieltsMin: 6.5, gpaMin: 3.0, tuition: 240000, currency: "HKD" },
      { name: "MA in Creative Media", ieltsMin: 6.5, gpaMin: 3.0, tuition: 180000, currency: "HKD" },
      { name: "MSc in Data Science", ieltsMin: 6.5, gpaMin: 3.2, tuition: 260000, currency: "HKD" },
    ],
    features: ["研究实力强", "地理位置优越", "跨学科发展"],
    livingCost: { min: 100000, max: 150000, currency: "HKD/year" }
  },
  {
    id: "baptist",
    name: "香港浸会大学",
    nameEn: "Hong Kong Baptist University",
    region: "香港",
    tier: 3,
    ranking: 295,
    programs: [
      { name: "MA in International Journalism", ieltsMin: 6.5, gpaMin: 3.0, tuition: 155000, currency: "HKD" },
      { name: "MSc in Data Analytics", ieltsMin: 6.0, gpaMin: 3.0, tuition: 210000, currency: "HKD" },
      { name: "MA in Producing for Film, TV and New Media", ieltsMin: 6.5, gpaMin: 3.0, tuition: 175000, currency: "HKD" },
    ],
    features: ["传媒学科突出", "中医学特色", "费用相对较低"],
    livingCost: { min: 90000, max: 140000, currency: "HKD/year" }
  },

  // ===== 英国地区 =====
  {
    id: "ucl",
    name: "伦敦大学学院",
    nameEn: "University College London",
    region: "英国",
    tier: 1,
    ranking: 9,
    programs: [
      { name: "MSc in Management", ieltsMin: 7.5, gpaMin: 3.5, tuition: 38300, currency: "GBP" },
      { name: "MSc in Computer Science", ieltsMin: 7.0, gpaMin: 3.3, tuition: 35300, currency: "GBP" },
      { name: "MA in Education", ieltsMin: 7.0, gpaMin: 3.2, tuition: 28800, currency: "GBP" },
    ],
    features: ["G5超级精英", "学术声誉极高", "伦敦核心位置"],
    livingCost: { min: 15000, max: 22000, currency: "GBP/year" }
  },
  {
    id: "edinburgh",
    name: "爱丁堡大学",
    nameEn: "University of Edinburgh",
    region: "英国",
    tier: 1,
    ranking: 22,
    programs: [
      { name: "MSc in Artificial Intelligence", ieltsMin: 7.0, gpaMin: 3.5, tuition: 36600, currency: "GBP" },
      { name: "MSc in Marketing", ieltsMin: 7.0, gpaMin: 3.3, tuition: 29600, currency: "GBP" },
      { name: "MSc in Education", ieltsMin: 7.0, gpaMin: 3.2, tuition: 27100, currency: "GBP" },
    ],
    features: ["人工智能先驱", "人文底蕴深厚", "生活成本适中"],
    livingCost: { min: 12000, max: 18000, currency: "GBP/year" }
  },
  {
    id: "manchester",
    name: "曼彻斯特大学",
    nameEn: "University of Manchester",
    region: "英国",
    tier: 2,
    ranking: 32,
    programs: [
      { name: "MSc in Business Analytics", ieltsMin: 7.0, gpaMin: 3.3, tuition: 31000, currency: "GBP" },
      { name: "MSc in Data Science", ieltsMin: 7.0, gpaMin: 3.2, tuition: 29000, currency: "GBP" },
      { name: "MA in TESOL", ieltsMin: 6.5, gpaMin: 3.0, tuition: 24500, currency: "GBP" },
    ],
    features: ["红砖大学", "工程学科强", "华人社区完善"],
    livingCost: { min: 10000, max: 15000, currency: "GBP/year" }
  },
  {
    id: "birmingham",
    name: "伯明翰大学",
    nameEn: "University of Birmingham",
    region: "英国",
    tier: 3,
    ranking: 84,
    programs: [
      { name: "MSc in Computer Science", ieltsMin: 6.0, gpaMin: 3.0, tuition: 27360, currency: "GBP" },
      { name: "MSc in Marketing", ieltsMin: 6.5, gpaMin: 3.0, tuition: 25290, currency: "GBP" },
      { name: "MA in Education", ieltsMin: 6.5, gpaMin: 3.0, tuition: 21300, currency: "GBP" },
    ],
    features: ["红砖大学之首", "商科认可度高", "生活成本低"],
    livingCost: { min: 9000, max: 13000, currency: "GBP/year" }
  },

  // ===== 澳大利亚地区 =====
  {
    id: "unimelb",
    name: "墨尔本大学",
    nameEn: "The University of Melbourne",
    region: "澳大利亚",
    tier: 1,
    ranking: 13,
    programs: [
      { name: "Master of Management", ieltsMin: 6.5, gpaMin: 3.3, tuition: 49500, currency: "AUD" },
      { name: "Master of Information Technology", ieltsMin: 6.5, gpaMin: 3.0, tuition: 45500, currency: "AUD" },
      { name: "Master of Teaching", ieltsMin: 7.0, gpaMin: 3.0, tuition: 36480, currency: "AUD" },
    ],
    features: ["澳洲第一", "墨尔本宜居", "移民加分"],
    livingCost: { min: 22000, max: 30000, currency: "AUD/year" }
  },
  {
    id: "usyd",
    name: "悉尼大学",
    nameEn: "The University of Sydney",
    region: "澳大利亚",
    tier: 1,
    ranking: 18,
    programs: [
      { name: "Master of Commerce", ieltsMin: 7.0, gpaMin: 3.3, tuition: 54000, currency: "AUD" },
      { name: "Master of Data Science", ieltsMin: 6.5, gpaMin: 3.0, tuition: 49000, currency: "AUD" },
      { name: "Master of Education", ieltsMin: 6.5, gpaMin: 3.0, tuition: 39000, currency: "AUD" },
    ],
    features: ["澳洲历史最悠久", "悉尼地理位置", "法学医学顶尖"],
    livingCost: { min: 25000, max: 35000, currency: "AUD/year" }
  },
  {
    id: "unsw",
    name: "新南威尔士大学",
    nameEn: "University of New South Wales",
    region: "澳大利亚",
    tier: 2,
    ranking: 19,
    programs: [
      { name: "Master of IT", ieltsMin: 6.5, gpaMin: 3.0, tuition: 48700, currency: "AUD" },
      { name: "Master of Finance", ieltsMin: 7.0, gpaMin: 3.3, tuition: 52000, currency: "AUD" },
      { name: "Master of Engineering", ieltsMin: 6.5, gpaMin: 3.0, tuition: 47880, currency: "AUD" },
    ],
    features: ["工程全澳第一", "就业率高", "三学期制"],
    livingCost: { min: 22000, max: 32000, currency: "AUD/year" }
  },
  {
    id: "monash",
    name: "莫纳什大学",
    nameEn: "Monash University",
    region: "澳大利亚",
    tier: 2,
    ranking: 42,
    programs: [
      { name: "Master of Business", ieltsMin: 6.5, gpaMin: 3.0, tuition: 45800, currency: "AUD" },
      { name: "Master of Data Science", ieltsMin: 6.5, gpaMin: 3.0, tuition: 44000, currency: "AUD" },
      { name: "Master of Education", ieltsMin: 6.5, gpaMin: 3.0, tuition: 34800, currency: "AUD" },
    ],
    features: ["药学全澳第一", "录取灵活", "多校区选择"],
    livingCost: { min: 20000, max: 28000, currency: "AUD/year" }
  },

  // ===== 澳门地区 =====
  {
    id: "umacau",
    name: "澳门大学",
    nameEn: "University of Macau",
    region: "澳门",
    tier: 2,
    ranking: 254,
    programs: [
      { name: "MSc in Data Science", ieltsMin: 6.0, gpaMin: 2.7, tuition: 174000, currency: "MOP" },
      { name: "MA in Communication", ieltsMin: 6.0, gpaMin: 2.7, tuition: 155000, currency: "MOP" },
      { name: "MSc in Accounting", ieltsMin: 6.0, gpaMin: 3.0, tuition: 185000, currency: "MOP" },
    ],
    features: ["横琴新校区", "学费低", "葡语优势"],
    livingCost: { min: 80000, max: 120000, currency: "MOP/year" }
  },
];

/**
 * 根据用户条件匹配院校
 * @param {Object} profile - 用户画像
 * @returns {Object} 匹配结果，分为冲刺/核心/保底三档
 */
function matchUniversities(profile) {
  const { ieltsScore, gpa, budget, region, targetMajor } = profile;

  // 筛选目标地区
  let candidates = universities;
  if (region && region !== "all") {
    candidates = candidates.filter(u => u.region === region);
  }

  // 为每个院校的每个专业评分
  const scored = [];
  for (const uni of candidates) {
    for (const prog of uni.programs) {
      const score = calculateMatchScore(prog, profile, uni);
      if (score.total > 0) {
        scored.push({
          university: uni.name,
          universityEn: uni.nameEn,
          universityId: uni.id,
          region: uni.region,
          tier: uni.tier,
          ranking: uni.ranking,
          program: prog.name,
          ieltsMin: prog.ieltsMin,
          gpaMin: prog.gpaMin,
          tuition: prog.tuition,
          currency: prog.currency,
          features: uni.features,
          livingCost: uni.livingCost,
          score: score
        });
      }
    }
  }

  // 按总分排序
  scored.sort((a, b) => b.score.total - a.score.total);

  // 划分梯次
  const reach = scored.filter(s => s.score.tier === "reach").slice(0, 3);
  const core = scored.filter(s => s.score.tier === "core").slice(0, 4);
  const safety = scored.filter(s => s.score.tier === "safety").slice(0, 3);

  return { reach, core, safety, total: scored.length };
}

/**
 * 计算匹配评分
 */
function calculateMatchScore(program, profile, university) {
  let total = 0;
  let details = {};

  // 雅思匹配（权重30%）
  const ieltsDiff = profile.ieltsScore - program.ieltsMin;
  if (ieltsDiff < -0.5) {
    return { total: 0, tier: "unqualified" };
  } else if (ieltsDiff < 0) {
    details.ielts = { score: 15, note: "雅思刚好压线" };
  } else if (ieltsDiff < 0.5) {
    details.ielts = { score: 25, note: "雅思达标" };
  } else {
    details.ielts = { score: 30, note: "雅思有优势" };
  }

  // GPA匹配（权重25%）
  const gpaDiff = profile.gpa - program.gpaMin;
  if (gpaDiff < -0.3) {
    return { total: 0, tier: "unqualified" };
  } else if (gpaDiff < 0) {
    details.gpa = { score: 12, note: "GPA略低但有空间" };
  } else if (gpaDiff < 0.3) {
    details.gpa = { score: 20, note: "GPA达标" };
  } else {
    details.gpa = { score: 25, note: "GPA有优势" };
  }

  // 预算匹配（权重25%）
  const annualCost = convertToCNY(program.tuition, program.currency) + 
                     convertToCNY(university.livingCost.min, university.livingCost.currency.replace("/year", ""));
  if (profile.budget) {
    const budgetCNY = profile.budget * 10000; // budget单位：万元
    if (annualCost > budgetCNY * 1.2) {
      details.budget = { score: 5, note: "预算偏紧" };
    } else if (annualCost > budgetCNY) {
      details.budget = { score: 18, note: "预算基本匹配" };
    } else {
      details.budget = { score: 25, note: "预算充足" };
    }
  } else {
    details.budget = { score: 15, note: "未提供预算" };
  }

  // 排名偏好（权重20%）
  details.ranking = { score: Math.max(5, 20 - (university.ranking / 10)), note: `QS排名${university.ranking}` };

  total = details.ielts.score + details.gpa.score + details.budget.score + details.ranking.score;

  // 确定梯次
  let tier;
  if (total >= 80) {
    tier = "core";
  } else if (total >= 60) {
    tier = ieltsDiff >= 0.5 && gpaDiff >= 0.2 ? "core" : "reach";
  } else if (total >= 40) {
    tier = "reach";
  } else {
    tier = "safety";
  }

  // 冲刺校：排名靠前但条件刚好达线
  if (university.tier === 1 && ieltsDiff <= 0.5) {
    tier = "reach";
  }

  return { total, tier, details, annualCostCNY: annualCost };
}

/**
 * 简易货币转换为人民币（估算值）
 */
function convertToCNY(amount, currency) {
  const rates = {
    "HKD": 0.92,
    "GBP": 9.2,
    "AUD": 4.7,
    "MOP": 0.88,
    "CNY": 1
  };
  return Math.round(amount * (rates[currency] || 1));
}

module.exports = { universities, matchUniversities };
