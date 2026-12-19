// ========== 在这里修改你的个人信息 ==========
window.SITE = {
  name: "Zijian (Jason) Huang",
  shortName: "Jason Huang",
  title: "Data Scientist · PhD in Statistics",
  bio: "Senior Data Science Consultant at Wells Fargo. I work at the intersection of statistics, machine learning and LLMs — from model validation and fraud modeling to LLM-based text evaluation. PhD in Statistics from UConn.",
  avatar: "avatar.jpg",                       // 头像图片路径，例如 "avatar.jpg"；留空则显示首字母
  location: "Charlotte, NC",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/zijian-huang-60a2076b/" },
    { label: "Email",    url: "mailto:yellowzijian@gmail.com" },
  ],
  // 首页 Bento 卡片里的“正在做”
  now: [
    "🤖 LLM prompting for HR governance monitoring",
    "🧮 Hybrid LLM + NLP similarity evaluation",
    "📊 Tweedie models & statistical inference",
  ],
  skills: ["Python", "R", "SQL", "PySpark", "LLM / NLP", "Machine Learning", "Model Validation", "SAS", "Tableau"],

  experience: [
    {
      company: "Wells Fargo", role: "Senior Data Science Consultant", team: "HR Governance & Workforce Relations Analytics",
      date: "Dec 2025 – Present", location: "Charlotte, NC",
      points: [
        "Maintain and iterate LLM prompts that evaluate narrative text against business rules for HR governance monitoring, focusing on stable, reproducible outputs.",
        "Review and run Python scoring/validation logic that complements LLM outputs and reconcile discrepancies against baselines.",
        "Support hybrid approaches combining LLM prompting with NLP similarity methods (embeddings, cosine similarity, fuzzy matching).",
      ],
    },
    {
      company: "Wells Fargo", role: "Quantitative Analytics Specialist", team: "MRM – Decision Science & AI",
      date: "Jan 2024 – Dec 2025", location: "Charlotte, NC",
      points: [
        "Replicated and validated multi-step feature selection for the Auto Originations Custom ML Model.",
        "Used X-perturbation for robustness testing and led probability calibration for the Deal Adjust Score component.",
        "Revalidated the Home Lending Collections Model and drafted revalidation reports.",
      ],
    },
    {
      company: "Wells Fargo", role: "Quantitative Analytics Specialist", team: "RMG – Model Innovation & Fraud Modeling",
      date: "Jul 2023 – Jan 2024", location: "Charlotte, NC",
      points: [
        "Payment risk modeling with a focus on credit card fraud detection; research on noise label correction.",
        "PySpark EDA and feature engineering; post hoc analysis with SHAP, ALE and PDP.",
        "Implemented robust objective functions and confident learning to detect and correct label errors.",
      ],
    },
    {
      company: "Wells Fargo", role: "Summer Intern", team: "AI COE NLP",
      date: "Jun 2022 – Aug 2022", location: "Charlotte, NC",
      points: [
        "Fine-tuned BERT for CFPB complaint narrative classification with limited labeled data.",
        "Built TF-IDF + XGBoost baselines and benchmarked against BERT across scenarios.",
      ],
    },
    {
      company: "Travelers", role: "Data Science Intern", team: "",
      date: "Jun 2021 – Aug 2021", location: "Hartford, CT",
      points: [
        "Large-scale data aggregation, feature engineering and modeling on AWS & Databricks.",
        "Forecasted agency revenue with GLM and CatBoost; identified drivers of high agency revenue.",
      ],
    },
  ],

  education: [
    { school: "University of Connecticut", degree: "PhD in Statistics", date: "2023", location: "Storrs, CT" },
    { school: "Georgetown University", degree: "M.S. in Mathematics and Statistics", date: "2016", location: "Washington, DC" },
    { school: "University of Illinois Urbana-Champaign", degree: "B.S. in Statistics & Economics, minor in Mathematics", date: "2014", location: "Champaign, IL",
      note: "Distinction in Economics · Omicron Delta Epsilon" },
  ],
};
