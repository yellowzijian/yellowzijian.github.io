// ========== 在这里修改你的个人信息 ==========
// 需要中英文两个版本的内容写成 { en: "...", zh: "..." }；
// 两种语言相同的内容（如网址）直接写字符串即可。
window.SITE = {
  name:      { en: "Zijian (Jason) Huang", zh: "黄子健" },
  shortName: { en: "Jason Huang",          zh: "黄子健" },
  title:     { en: "Data Scientist · PhD in Statistics", zh: "数据科学家 · 统计学博士" },
  bio: {
    en: "Senior Data Science Consultant at Wells Fargo. I work at the intersection of statistics, machine learning and LLMs — from model validation and fraud modeling to LLM-based text evaluation. PhD in Statistics from UConn.",
    zh: "富国银行高级数据科学顾问。我的工作横跨统计学、机器学习与大语言模型——从模型验证、欺诈建模，到基于大语言模型的文本评估。康涅狄格大学统计学博士。",
  },
  // 网站所在的 GitHub 仓库（管理模式下「+」按钮会把内容直接发布到这里）
  github: { owner: "yellowzijian", repo: "yellowzijian.github.io", branch: "master" },
  avatar: "avatar.jpg",              // 换头像最简单的办法是直接替换 avatar.jpg 这个文件；留空则显示首字母
  location: { en: "Charlotte, NC", zh: "北卡罗来纳州夏洛特" },
  timezone: "America/New_York",      // 首页显示的当地时间；删掉这一行就不显示
  tweedie: true,                     // 首页的 Tweedie 模拟图；不想要就改成 false
  links: [
    { label: { en: "LinkedIn", zh: "领英" }, url: "https://www.linkedin.com/in/zijian-huang-60a2076b/" },
    { label: { en: "Email",    zh: "邮箱" }, url: "mailto:yellowzijian@gmail.com" },
  ],
  // 首页卡片里的“正在做”
  now: [
    { en: "LLM prompting for HR governance monitoring", zh: "用于人力资源治理监控的大语言模型提示词" },
    { en: "Hybrid LLM + NLP similarity evaluation",     zh: "大语言模型与文本相似度的混合评估" },
    { en: "Tweedie models & statistical inference",     zh: "Tweedie 模型与统计推断" },
  ],
  skills: [
    "Python", "R", "SQL", "PySpark",
    { en: "LLM / NLP", zh: "大语言模型 / 自然语言处理" },
    { en: "Machine Learning", zh: "机器学习" },
    { en: "Model Validation", zh: "模型验证" },
    "SAS", "Tableau",
  ],

  experience: [
    {
      company: { en: "Wells Fargo", zh: "富国银行" },
      role: { en: "Senior Data Science Consultant", zh: "高级数据科学顾问" },
      team: { en: "HR Governance & Workforce Relations Analytics", zh: "人力资源治理与员工关系分析" },
      date: { en: "Dec 2025 – Present", zh: "2025年12月 – 至今" },
      location: { en: "Charlotte, NC", zh: "北卡罗来纳州夏洛特" },
      points: [
        { en: "Maintain and iterate LLM prompts that evaluate narrative text against business rules for HR governance monitoring, focusing on stable, reproducible outputs.",
          zh: "维护并迭代大语言模型提示词，依据业务规则评估叙述性文本，用于人力资源治理监控，重点保证输出稳定、可复现。" },
        { en: "Review and run Python scoring/validation logic that complements LLM outputs and reconcile discrepancies against baselines.",
          zh: "审阅并运行与大语言模型输出互补的 Python 评分与验证逻辑，并对照基线核对差异。" },
        { en: "Support hybrid approaches combining LLM prompting with NLP similarity methods (embeddings, cosine similarity, fuzzy matching).",
          zh: "支持将大语言模型提示与文本相似度方法（向量嵌入、余弦相似度、模糊匹配）相结合的混合方案。" },
      ],
    },
    {
      company: { en: "Wells Fargo", zh: "富国银行" },
      role: { en: "Quantitative Analytics Specialist", zh: "量化分析专员" },
      team: { en: "MRM – Decision Science & AI", zh: "模型风险管理 – 决策科学与人工智能" },
      date: { en: "Jan 2024 – Dec 2025", zh: "2024年1月 – 2025年12月" },
      location: { en: "Charlotte, NC", zh: "北卡罗来纳州夏洛特" },
      points: [
        { en: "Replicated and validated multi-step feature selection for the Auto Originations Custom ML Model.",
          zh: "复现并验证汽车贷款发放定制机器学习模型的多步特征选择流程。" },
        { en: "Used X-perturbation for robustness testing and led probability calibration for the Deal Adjust Score component.",
          zh: "使用特征扰动法进行稳健性测试，并主导交易调整评分组件的概率校准。" },
        { en: "Revalidated the Home Lending Collections Model and drafted revalidation reports.",
          zh: "重新验证住房贷款催收模型，并撰写重新验证报告。" },
      ],
    },
    {
      company: { en: "Wells Fargo", zh: "富国银行" },
      role: { en: "Quantitative Analytics Specialist", zh: "量化分析专员" },
      team: { en: "RMG – Model Innovation & Fraud Modeling", zh: "风险建模组 – 模型创新与欺诈建模" },
      date: { en: "Jul 2023 – Jan 2024", zh: "2023年7月 – 2024年1月" },
      location: { en: "Charlotte, NC", zh: "北卡罗来纳州夏洛特" },
      points: [
        { en: "Payment risk modeling with a focus on credit card fraud detection; research on noise label correction.",
          zh: "支付风险建模，侧重信用卡欺诈检测；研究噪声标签修正。" },
        { en: "PySpark EDA and feature engineering; post hoc analysis with SHAP, ALE and PDP.",
          zh: "使用 PySpark 进行探索性数据分析与特征工程；使用 SHAP、ALE 和 PDP 进行事后分析。" },
        { en: "Implemented robust objective functions and confident learning to detect and correct label errors.",
          zh: "实现稳健目标函数与置信学习，用于检测并修正标签错误。" },
      ],
    },
    {
      company: { en: "Wells Fargo", zh: "富国银行" },
      role: { en: "Summer Intern", zh: "暑期实习生" },
      team: { en: "AI COE NLP", zh: "人工智能卓越中心 · 自然语言处理" },
      date: { en: "Jun 2022 – Aug 2022", zh: "2022年6月 – 2022年8月" },
      location: { en: "Charlotte, NC", zh: "北卡罗来纳州夏洛特" },
      points: [
        { en: "Fine-tuned BERT for CFPB complaint narrative classification with limited labeled data.",
          zh: "在标注数据有限的情况下微调 BERT，对美国消费者金融保护局的投诉文本进行分类。" },
        { en: "Built TF-IDF + XGBoost baselines and benchmarked against BERT across scenarios.",
          zh: "构建 TF-IDF + XGBoost 基线，并在多种场景下与 BERT 对比评测。" },
      ],
    },
    {
      company: { en: "Travelers", zh: "旅行者保险" },
      role: { en: "Data Science Intern", zh: "数据科学实习生" },
      team: "",
      date: { en: "Jun 2021 – Aug 2021", zh: "2021年6月 – 2021年8月" },
      location: { en: "Hartford, CT", zh: "康涅狄格州哈特福德" },
      points: [
        { en: "Large-scale data aggregation, feature engineering and modeling on AWS & Databricks.",
          zh: "在 AWS 与 Databricks 上进行大规模数据聚合、特征工程与建模。" },
        { en: "Forecasted agency revenue with GLM and CatBoost; identified drivers of high agency revenue.",
          zh: "使用广义线性模型与 CatBoost 预测代理机构收入，并识别高收入代理机构的驱动因素。" },
      ],
    },
  ],

  education: [
    { school: { en: "University of Connecticut", zh: "康涅狄格大学" },
      degree: { en: "PhD in Statistics", zh: "统计学博士" },
      date: "2023", location: { en: "Storrs, CT", zh: "康涅狄格州斯托斯" } },
    { school: { en: "Georgetown University", zh: "乔治城大学" },
      degree: { en: "M.S. in Mathematics and Statistics", zh: "数学与统计学理学硕士" },
      date: "2016", location: { en: "Washington, DC", zh: "华盛顿特区" } },
    { school: { en: "University of Illinois Urbana-Champaign", zh: "伊利诺伊大学厄巴纳-香槟分校" },
      degree: { en: "B.S. in Statistics & Economics, minor in Mathematics", zh: "统计学与经济学理学学士，辅修数学" },
      date: "2014", location: { en: "Champaign, IL", zh: "伊利诺伊州香槟" },
      note: { en: "Distinction in Economics · Omicron Delta Epsilon", zh: "经济学专业优异荣誉 · 国际经济学荣誉学会成员" } },
  ],
};
