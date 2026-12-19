import type {
  AboutSettings,
  GlobalSettings,
  HighlightItem,
  HighlightsConfig,
  HomeSettings,
  ModelLibraryItem,
  PagesMetaSettings,
  PeopleConfig,
  PersonItem,
  ProjectItem,
  PublicationItem,
  ResearchProgram,
  TrainingItem,
} from "@/lib/types";

export const SEED_GLOBAL: GlobalSettings = {
  brand_name: "ORIGEMUS",
  brand_tagline_en: "Open Systems. Finite Resources. Better Decisions.",
  brand_tagline_tr: "Açık Sistemler. Sınırlı Kaynaklar. Daha İyi Kararlar.",
  footer_copyright_en:
    "© 2026 Origemus Decision Lab · Open Systems. Finite Resources. Better Decisions.",
  footer_copyright_tr:
    "© 2026 Origemus Decision Lab · Açık Sistemler. Sınırlı Kaynaklar. Daha İyi Kararlar.",
  logo_url: "/logo.svg",
  splash_enabled: true,
  default_lang: "en",
  contact_email: "eroglu.yunus@gmail.com",
  notification_email: "eroglu.yunus@gmail.com",
  contact_response_en: "1–3 business days",
  contact_response_tr: "1–3 iş günü",
  contact_address_en:
    "Gaziantep University, Department of Industrial Engineering, Gaziantep, Türkiye",
  contact_address_tr:
    "Gaziantep Üniversitesi, Endüstri Mühendisliği Bölümü, Gaziantep, Türkiye",
  contact_map_query:
    "https://www.google.com/maps/search/?api=1&query=Gaziantep%20%C3%9Cniversitesi%20End%C3%BCstri%20M%C3%BChendisli%C4%9Fi%20B%C3%B6l%C3%BCm%C3%BC%20Gaziantep%20T%C3%BCrkiye",
  contact_map_embed_url:
    "https://www.google.com/maps?q=Gaziantep%20%C3%9Cniversitesi%20End%C3%BCstri%20M%C3%BChendisli%C4%9Fi%20B%C3%B6l%C3%BCm%C3%BC%20Gaziantep%20T%C3%BCrkiye&output=embed",
  contact_scope_notes_en:
    "Please include: (i) topic and goal, (ii) expected timeline, (iii) target group (if training), (iv) data availability (if modeling), and (v) confidentiality constraints.",
  contact_scope_notes_tr:
    "Lütfen şu bilgileri ekleyin: (i) konu ve hedef, (ii) zaman planı, (iii) hedef kitle (eğitim için), (iv) veri durumu (modelleme için), (v) gizlilik/kısıtlar.",
  contact_footer_note_en:
    "If you are writing about a potential collaboration, adding one paragraph on expected outcomes helps us respond with a concrete next step.",
  contact_footer_note_tr:
    "Olası bir işbirliği için yazıyorsanız, beklenen çıktıları bir paragrafla özetlemeniz sonraki adımı somutlaştırmayı kolaylaştırır.",
};

export const SEED_HOME: HomeSettings = {
  hero_kicker_en: "Origemus – Independent Research Initiative",
  hero_kicker_tr: "Origemus – Bağımsız Araştırma Girişimi",
  hero_title_en: "Strategic Intelligence for Complex Decision Systems",
  hero_title_tr: "Karmaşık Karar Sistemleri İçin Stratejik Zekâ",
  hero_subtitle_en:
    "Build better decisions — faster and with fewer assumptions. Explore ready-to-use models, demos, and publishable research outputs in game theory, AI, and optimization.",
  hero_subtitle_tr:
    "Daha iyi kararlar üret — daha hızlı ve daha az varsayımla. Oyun teorisi, yapay zekâ ve optimizasyon alanlarında hazır modeller, demolar ve yayın çıktıları keşfet.",
  hero_proof_en:
    "Updated continuously via Highlights and curated in Publications.",
  hero_proof_tr:
    "Gündem üzerinden sürekli güncellenir, Yayınlar kısmında derlenir.",
  hero_image_url: "/img/visuals/hero-system.jpg",
  hero_ctas: [
    {
      label_en: "Discover our Research Programs",
      label_tr: "Araştırma Alanlarımızı keşfedin",
      href: "/research-programs",
      variant: "primary",
    },
    {
      label_en: "Explore Projects & Demos",
      label_tr: "Projeler & Demoları inceleyin",
      href: "/projects",
      variant: "ghost",
    },
    {
      label_en: "Training & Consulting",
      label_tr: "Eğitim & Danışmanlık",
      href: "/training-consulting",
      variant: "ghost",
    },
  ],
  intro_title_en: "At the intersection of theory, data, and practice",
  intro_title_tr: "Teori, veri ve uygulamanın kesişiminde",
  intro_text_en:
    "Our work combines game-theoretic reasoning, AI and machine learning, and optimization to build decision frameworks that are mathematically sound, implementable, and explainable. We explore applications across UAV coordination, energy & sustainability, portfolio models, e-commerce strategy, and behavioral decision systems.",
  intro_text_tr:
    "Çalışmalarımız; oyun teorisi temelli düşünme, yapay zekâ ve makine öğrenmesi ile optimizasyonu birleştirerek matematiksel olarak sağlam, uygulanabilir ve açıklanabilir karar çerçeveleri kurar. UAV koordinasyonu, enerji & sürdürülebilirlik, portföy modelleri, e-ticaret stratejileri ve davranışsal karar sistemleri gibi alanlarda uygulamalar geliştiririz.",
  pillars_title_en: "Three Research Pillars",
  pillars_title_tr: "Üç Ana Araştırma Sütunu",
  pillars: [
    {
      code: "01 · STRATEGIC EQUILIBRIA",
      title_en: "Game Theory & Strategic Systems",
      title_tr: "Oyun Teorisi & Stratejik Sistemler",
      text_en:
        "We examine how multiple decision-makers interact, cooperate, or compete. Using game theory, we design models that capture incentives, strategies, and equilibria in markets, networks, and complex systems.",
      text_tr:
        "Birden fazla karar vericinin nasıl etkileştiğini, işbirliği yaptığını veya rekabet ettiğini inceliyoruz. Oyun teorisini kullanarak piyasalardaki, ağlardaki ve karmaşık sistemlerdeki teşvikleri, stratejileri ve dengeleri modelleyen yapılar tasarlıyoruz.",
      image_url: "/img/visuals/pillar-gametheory.jpg",
    },
    {
      code: "02 · EMPIRICAL INTELLIGENCE",
      title_en: "AI & Machine Learning for Real-World Data",
      title_tr: "Gerçek Dünya Verileri İçin Yapay Zekâ & Makine Öğrenmesi",
      text_en:
        "We develop and compare ML models that learn from real or realistic data—classification, forecasting, reinforcement learning, and surrogate models. Our priorities are performance, interpretability, and responsible use.",
      text_tr:
        "Sınıflama, tahminleme, pekiştirmeli öğrenme ve vekil (surrogate) modeller dahil olmak üzere, gerçek veya gerçekle uyumlu verilerden öğrenen makine öğrenmesi modelleri geliştiriyor ve karşılaştırıyoruz. Önceliğimiz; performans, yorumlanabilirlik ve sorumlu kullanım.",
      image_url: "/img/visuals/pillar-ai.jpg",
    },
    {
      code: "03 · CONSTRAINED DECISIONS",
      title_en: "Optimization & Operations Research",
      title_tr: "Optimizasyon & Yöneylem Araştırması",
      text_en:
        "We use mathematical programming, heuristics, and metaheuristics to improve system performance in energy, logistics, manufacturing, finance, and services—turning complex constraints into actionable optimized decisions.",
      text_tr:
        "Enerji, lojistik, üretim, finans ve hizmet sektörlerinde sistem performansını iyileştirmek için matematiksel programlama, sezgisel ve meta sezgisel yöntemler kullanıyoruz. Amacımız, karmaşık kısıtları uygulanabilir ve optimize edilmiş kararlara dönüştürmek.",
      image_url: "/img/visuals/pillar-optimization.jpg",
    },
  ],
  quicklinks_title_en: "Quick Links",
  quicklinks_title_tr: "Hızlı Bağlantılar",
  quicklinks: [
    {
      title_en: "Discover our Research Programs",
      title_tr: "Araştırma Alanlarımızı keşfedin",
      sub_en: "See our core focus areas and methodological foundations.",
      sub_tr: "Ana odak alanlarımızı ve yöntemsel temelimizi görün.",
      href: "/research-programs",
    },
    {
      title_en: "Explore Projects & Demos built on real data and scenarios",
      title_tr:
        "Gerçek veri ve senaryolara dayalı Projeler & Demoları inceleyin",
      sub_en: "Project pages, demos, and applied case scenarios.",
      sub_tr: "Proje sayfaları, demolar ve uygulamalı senaryolar.",
      href: "/projects",
    },
    {
      title_en: "Visit the Model Library to see our core decision frameworks",
      title_tr: "Temel karar modellerimiz için Model Kütüphanesini ziyaret edin",
      sub_en: "Signature models: KTAP, UAV framework, GPR surrogate and more.",
      sub_tr: "İmza modeller: KTAP, UAV çerçevesi, GPR vekil model ve diğerleri.",
      href: "/model-library",
    },
    {
      title_en: "Browse our Publications and selected studies",
      title_tr: "Yayınlarımızı ve seçili çalışmaları gözden geçirin",
      sub_en: "Selected publications and a full APA list.",
      sub_tr: "Seçili yayınlar ve tam APA liste.",
      href: "/publications",
    },
  ],
};

export const SEED_ABOUT: AboutSettings = {
  page_title_en: "About Origemus",
  page_title_tr: "Origemus Hakkında",
  value_prop_en:
    "Origemus turns complex decision problems into clear, testable, and reusable models. You’ll find research-ready methods, demoable prototypes, and curated outputs—so you can move from idea to evidence faster.",
  value_prop_tr:
    "Origemus, karmaşık karar problemlerini açık, test edilebilir ve yeniden kullanılabilir modellere dönüştürür. Burada araştırma-yapılabilir yöntemler, demo yapılabilir prototipler ve derlenmiş çıktılar bulursun—fikirden kanıta daha hızlı geçmen için.",
  quicklinks: [
    {
      label_en: "Explore Research Programs",
      label_tr: "Araştırma Programlarına Git",
      href: "/research-programs",
    },
    {
      label_en: "See Publications",
      label_tr: "Yayınlara Git",
      href: "/publications",
    },
    {
      label_en: "Open Highlights",
      label_tr: "Gündemi Aç",
      href: "/highlights",
    },
  ],
  narrative_p1_en:
    "Origemus is an independent research initiative working on game theory, artificial intelligence, optimization, and complex decision systems. Our work focuses on developing models that are theoretically sound, empirically tested, and suitable for real-world decision problems.",
  narrative_p1_tr:
    "Origemus; oyun teorisi, yapay zekâ, optimizasyon ve karmaşık karar sistemleri alanlarında çalışan bağımsız bir araştırma girişimidir. Çalışmalarımız, kuramsal olarak sağlam, ampirik olarak test edilmiş ve gerçek dünya karar problemlerine uygulanabilir modeller geliştirmeye odaklanır.",
  narrative_p2_en:
    "Rather than proposing generic frameworks, we begin with a clearly defined problem, state assumptions explicitly, and analyze how models behave under uncertainty, constraints, and strategic interaction. This approach allows our results to be interpretable and reproducible.",
  narrative_p2_tr:
    "Genel ve soyut çerçeveler sunmak yerine, her çalışmaya açıkça tanımlanmış bir problemle başlar, varsayımları net biçimde ortaya koyar ve modellerin belirsizlik, kısıtlar ve stratejik etkileşim altında nasıl davrandığını analiz ederiz. Bu yaklaşım, sonuçların yorumlanabilir ve tekrar edilebilir olmasını sağlar.",
  metrics: [
    {
      value: "21",
      label_en: "Research outputs",
      label_tr: "Araştırma çıktısı",
      auto_source: "publications",
    },
    {
      value: "6",
      label_en: "Research programs",
      label_tr: "Araştırma programı",
      auto_source: "programs",
    },
    {
      value: "21",
      label_en: "Projects & demos",
      label_tr: "Proje & demo",
      auto_source: "projects",
    },
    {
      value: "20",
      label_en: "Model frameworks",
      label_tr: "Model & çerçeve",
      auto_source: "models",
    },
  ],
  metrics_hint_en:
    "Numbers are updated as new items are published and curated.",
  metrics_hint_tr:
    "Yeni içerikler yayımlandıkça ve derlendikçe sayılar güncellenir.",
  scope_title_en: "Research Scope",
  scope_title_tr: "Araştırma Kapsamı",
  scope_cards: [
    {
      title_en: "Multi-Agent Decision Systems",
      title_tr: "Çok Etmenli Karar Sistemleri",
      text_en:
        "Coordination, learning, and stability in strategic interactions under uncertainty.",
      text_tr:
        "Belirsizlik altında stratejik etkileşimlerde koordinasyon, öğrenme ve denge analizi.",
      tags: ["Game Theory", "RL", "Stability"],
    },
    {
      title_en: "UAV Coordination",
      title_tr: "UAV Koordinasyonu",
      text_en:
        "Task allocation, coalition formation, and energy-aware routing for multi-UAV teams.",
      text_tr:
        "Çoklu UAV ekiplerinde görev atama, koalisyon oluşumu ve enerji-duyarlı rota planlama.",
      tags: ["Task Allocation", "Coalitions", "Energy"],
    },
    {
      title_en: "Optimization & Operations Research",
      title_tr: "Optimizasyon & Yöneylem",
      text_en:
        "From mathematical programming to heuristics—solving constrained, real-world problems.",
      text_tr:
        "Matematiksel programlamadan sezgisel yöntemlere—kısıtlı, gerçek dünya problemleri.",
      tags: ["MILP", "Heuristics", "Simulation"],
    },
    {
      title_en: "AI/ML for Decision Support",
      title_tr: "Karar Destek için AI/ML",
      text_en:
        "Predictive modeling and explainability to turn data into actionable decisions.",
      text_tr:
        "Veriden eyleme dönük karar üretmek için tahminleme ve açıklanabilirlik.",
      tags: ["ML", "XAI", "Forecasting"],
    },
    {
      title_en: "Portfolio & Risk Optimization",
      title_tr: "Portföy & Risk Optimizasyonu",
      text_en:
        "Risk-aware allocation (e.g., CVaR) and robust strategies under market uncertainty.",
      text_tr:
        "Piyasa belirsizliğinde risk-duyarlı dağılım (örn. CVaR) ve sağlam stratejiler.",
      tags: ["CVaR", "Robust", "Optimization"],
    },
    {
      title_en: "E-Commerce Strategy",
      title_tr: "E-Ticaret Stratejisi",
      text_en:
        "Strategic pricing, nudges, and learning-based policies for digital markets.",
      text_tr:
        "Dijital pazarlarda stratejik fiyatlama, dürtme (nudge) ve öğrenme tabanlı politikalar.",
      tags: ["Digital Markets", "Nudges", "Policy"],
    },
    {
      title_en: "Energy & Sustainability Analytics",
      title_tr: "Enerji & Sürdürülebilirlik Analitiği",
      text_en:
        "Optimization and analytics for renewable energy, efficiency, and sustainable operations.",
      text_tr:
        "Yenilenebilir enerji, verimlilik ve sürdürülebilir operasyonlar için optimizasyon ve analitik.",
      tags: ["Renewables", "Sustainability", "Efficiency"],
    },
    {
      title_en: "Efficiency, DEA & Forecasting",
      title_tr: "Verimlilik, DEA & Tahminleme",
      text_en:
        "Measuring performance and predicting demand/behavior using efficiency analysis and forecasting models.",
      text_tr:
        "Verimlilik analizi ve tahminleme modelleriyle performans ölçümü ve talep/davranış öngörüsü.",
      tags: ["DEA", "Forecasting", "Benchmarking"],
    },
  ],
  scope_footer_note_en:
    "For details and ongoing work, see Research Programs and Highlights.",
  scope_footer_note_tr:
    "Detaylar ve güncel çalışmalar için Araştırma Programları ve Gündem sayfalarına bakın.",
  founder_title_en: "Founder & Academic Context",
  founder_title_tr: "Kurucu & Akademik Bağlam",
  founder_text_en:
    "Origemus is led by an academic perspective in industrial engineering, focused on decision science: game theory, optimization, AI/ML, and explainable modeling.",
  founder_text_tr:
    "Origemus; endüstri mühendisliğinde karar bilimi odağında bir akademik perspektifle yürütülür: oyun teorisi, optimizasyon, yapay zekâ/ML ve açıklanabilir modelleme.",
  institutional_title_en: "Institutional Context",
  institutional_title_tr: "Kurumsal Bağlam",
  institutional_text_en:
    "Origemus operates within an academic environment and collaborates closely with researchers, graduate students, and external partners. Our activities include research projects, publications, training programs, and applied decision-support studies. Related work is documented under Projects & Demos and Publications.",
  institutional_text_tr:
    "Origemus, akademik bir ortam içinde faaliyet gösterir ve araştırmacılar, lisansüstü öğrenciler ve dış paydaşlarla yakın iş birliği yürütür. Çalışmalarımız araştırma projeleri, yayınlar, eğitim programları ve uygulamalı karar destek çalışmalarını kapsar. İlgili çalışmalar Projeler & Demolar ve Yayınlar sayfalarında belgelenmiştir.",
};

export const SEED_PAGES_META: PagesMetaSettings = {
  research_programs: {
    title_en: "Research Programs",
    title_tr: "Araştırma Programları",
    intro_en:
      "We organize our research into six programs to keep methods, assumptions, and deliverables consistent. Each program links theory to implementation: we develop models, test them under realistic scenarios, and document what works, what fails, and why.",
    intro_tr:
      "Araştırmalarımızı altı program altında topluyoruz; böylece yöntem, varsayım ve çıktılar tutarlı kalıyor. Her programda teori ile uygulamayı birleştiriyoruz: modeller geliştiriyor, gerçekçi senaryolarda test ediyor ve neyin çalıştığını, neyin çalışmadığını ve nedenini belgeliyoruz.",
    subintro_en:
      "For concrete outcomes, see Projects & Demos. For reusable frameworks and definitions, see Model Library.",
    subintro_tr:
      "Somut çıktılar için Projeler & Demolar sayfasına, yeniden kullanılabilir çerçeveler ve tanımlar için Model Kütüphanesi sayfasına bakabilirsiniz.",
    closing_text_en:
      "If you are looking for a specific application area, the fastest route is: Programs → Projects & Demos → Publications.",
    closing_text_tr:
      "Belirli bir uygulama alanı arıyorsanız en hızlı yol genellikle şöyledir: Programlar → Projeler & Demolar → Yayınlar.",
  },
  projects: {
    title_en: "Projects & Demos",
    title_tr: "Projeler & Demolar",
    intro_en:
      "This page is a curated record of applied work: ongoing research builds, compact prototypes, and documented experiments. Each entry is written to be traceable—what we assumed, what we tested, and what the results imply.",
    intro_tr:
      "Bu sayfa uygulamalı çalışmaların düzenlenmiş bir kaydıdır: devam eden araştırma geliştirmeleri, kompakt prototipler ve belgelenmiş deneyler. Her içerik izlenebilir olacak şekilde yazılır: varsayımlar, test edilen senaryolar ve sonuçların karar etkisi.",
    subintro_en:
      "For reusable definitions and core frameworks, see Model Library. For formal outputs, see Publications.",
    subintro_tr:
      "Yeniden kullanılabilir tanımlar ve temel çerçeveler için Model Kütüphanesi, resmi çıktılar için Yayınlar sayfasına bakabilirsiniz.",
    box_title_en: "How to read this page",
    box_title_tr: "Bu sayfa nasıl okunmalı?",
    box_text_en:
      "Each entry includes a short scope, a status, and a pointer to either a model note, a project page, or a publication record. If you need a citeable reference, the publication record is the primary source.",
    box_text_tr:
      "Her içerikte kısa kapsam, durum bilgisi ve model notu / proje sayfası / yayın kaydına yönlendirme bulunur. Atıf verilecek bir çıktı gerekiyorsa “Yayınlar” kaydı birincil kaynaktır.",
    box_meta_en: "Status: In progress · Under review · Published · Demo",
    box_meta_tr: "Durum: Devam ediyor · Değerlendirmede · Yayımlandı · Demo",
    closing_title_en: "Requesting details",
    closing_title_tr: "Detay isteme",
    closing_text_en:
      "If you need a short technical summary, a reproducibility note, or a collaboration discussion, please use the Contact page and include the project title.",
    closing_text_tr:
      "Kısa teknik özet, tekrar edilebilirlik notu veya iş birliği görüşmesi için İletişim sayfasını kullanabilir ve proje başlığını ekleyebilirsiniz.",
  },
  model_library: {
    title_en: "Model Library",
    title_tr: "Model Kütüphanesi",
    intro_en:
      "This is our internal-style reference page. It collects model families we use repeatedly, the assumptions we keep explicit, and the typical outputs we report.",
    intro_tr:
      "Bu sayfa bir “başvuru” sayfası gibi düşünülmeli. Sık kullandığımız model ailelerini, açık tuttuğumuz varsayımları ve raporlamada kullandığımız tipik çıktıları bir araya getirir.",
    subintro_en:
      "For applied examples, see Projects & Demos. For citeable results, see Publications.",
    subintro_tr:
      "Uygulamalı örnekler için Projeler & Demolar, atıf verilecek sonuçlar için Yayınlar sayfasına bakabilirsiniz.",
    closing_title_en: "Using these notes",
    closing_title_tr: "Bu notlar nasıl kullanılır?",
    closing_text_en:
      "These entries are meant to keep terminology consistent across projects. When a project uses a variant, we note it on the project page.",
    closing_text_tr:
      "Bu içerikler proje sayfalarında aynı dili ve kavramları korumak için var. Bir projede farklı bir varyant kullanılıyorsa, o sayfada ayrıca not düşeriz.",
  },
  publications: {
    title_en: "Publications",
    title_tr: "Yayınlar",
    intro_en:
      "Curated outputs (2020–present): journal articles, conference papers, theses, and book chapters.",
    intro_tr:
      "Seçilmiş çıktılar (2020–günümüz): dergi makaleleri, konferans bildirileri, tezler ve kitap bölümleri.",
    subintro_en: "Tip: Search also scans focus keywords (tags).",
    subintro_tr:
      "İpucu: Arama, odak anahtar kelimelerini (etiketleri) de tarar.",
  },
  people: {
    title_en: "People",
    title_tr: "Ekip",
    intro_en:
      "Origemus is an independent research initiative led by an academic core and supported by collaborators and graduate-level contributors. The team develops and evaluates models grounded in game theory, artificial intelligence, and optimization, with an emphasis on reproducibility and real-world decision problems.",
    intro_tr:
      "Origemus; akademik bir çekirdek tarafından yürütülen ve işbirlikleri ile lisansüstü katkılarla güçlenen bağımsız bir araştırma inisiyatifidir. Ekip; oyun teorisi, yapay zekâ ve optimizasyon temelli yaklaşımları bir araya getirerek, tekrarlanabilir ve gerçek dünya karar problemlerine uygulanabilir modeller geliştirir.",
    box_title_en: "Collaborators & External Partners",
    box_title_tr: "İşbirlikçileri & Dış Ortaklar",
    box_text_en:
      "Origemus collaborates with researchers from various institutions and disciplinary backgrounds. Collaborations are shaped around publications and research projects associated with the initiative.",
    box_text_tr:
      "Origemus, farklı kurumlar ve disiplinlerden araştırmacılarla işbirliği yürütür. Bu işbirlikleri; inisiyatif kapsamında üretilen yayınlar ve araştırma projeleri üzerinden yapılandırılır.",
    subintro_en:
      "Graduate contributors who have worked on topics aligned with Origemus research themes:",
    subintro_tr:
      "Origemus araştırma temalarıyla uyumlu başlıklarda tez ve proje çalışmaları yürüten lisansüstü katkı sağlayanlar:",
    closing_title_en: "Collaboration",
    closing_title_tr: "İşbirliği",
    closing_text_en:
      "Origemus welcomes collaboration from researchers, graduate students, and practitioners interested in game theory, artificial intelligence, optimization, and autonomous systems. Collaboration requests are evaluated in the context of research fit, feasibility, and intended output.",
    closing_text_tr:
      "Origemus; oyun teorisi, yapay zekâ, optimizasyon ve otonom sistemler alanlarında araştırma yapmak isteyen araştırmacılara, lisansüstü öğrencilere ve uygulayıcılara açıktır. İşbirliği talepleri; araştırma uyumu, uygulanabilirlik ve hedef çıktı çerçevesinde değerlendirilir.",
  },
  training_consulting: {
    title_en: "Training & Consulting",
    title_tr: "Eğitim & Danışmanlık",
    intro_en:
      "This page summarizes the training and consulting portfolio. Topics include optimization, operations research, artificial intelligence, strategic decision systems, autonomous multi-agent coordination, energy analytics, and applied decision modeling in e-commerce and public policy.",
    intro_tr:
      "Bu sayfa eğitim ve danışmanlık portföyünü özetler. Konular; optimizasyon, yöneylem araştırması, yapay zekâ, stratejik karar sistemleri, otonom çok-etmenli koordinasyon, enerji analitiği ve e-ticaret/kamu politikası karar modellemesi kapsamındadır.",
    subintro_en:
      "Delivery can be arranged as short workshops or multi-week modules based on scope.",
    subintro_tr:
      "Sunum; kapsam doğrultusunda kısa atölye veya çok haftalık modül olarak planlanabilir.",
    closing_text_en:
      "If you would like to discuss a training or consulting need, you can reach us via the contact page. Please share a short scope summary (topic, target group, timeline, and any constraints). We respond with a proposed structure and next steps.",
    closing_text_tr:
      "Eğitim veya danışmanlık ihtiyacınızı görüşmek için iletişim sayfası üzerinden ulaşabilirsiniz. Kısa bir kapsam özeti paylaşmanız yeterlidir (konu, hedef kitle, zaman planı ve varsa kısıtlar). Buna göre önerilen yapı ve sonraki adımları iletiriz.",
    box_meta_en: "Scope is not limited to the items listed on this page.",
    box_meta_tr: "Kapsam bu sayfada listelenen maddelerle sınırlı değildir.",
  },
  highlights: {
    title_en: "Highlights",
    title_tr: "Gündem",
    intro_en:
      "Updates, announcements, selected outputs, and public activities. Items are grouped by category and can be filtered.",
    intro_tr:
      "Güncellemeler, duyurular, seçilmiş çıktılar ve kamuya açık etkinlikler. Kayıtlar kategorilere göre gruplanmıştır ve filtrelenebilir.",
    subintro_en:
      "Note: This page is a curated log. It does not cover every internal activity. For collaboration or training requests, use the contact page.",
    subintro_tr:
      "Not: Bu sayfa seçilmiş bir kayıttır; tüm iç faaliyetleri kapsamaz. İşbirliği veya eğitim talepleri için iletişim sayfasını kullanabilirsiniz.",
  },
  contact: {
    title_en: "Contact",
    title_tr: "İletişim",
    intro_en:
      "For research collaboration, training, or consulting inquiries, please contact via email or submit the form below. If relevant, include a short scope summary (topic, timeline, target group, and constraints).",
    intro_tr:
      "Araştırma işbirliği, eğitim veya danışmanlık talepleri için e-posta üzerinden veya aşağıdaki formu kullanarak iletişime geçebilirsiniz. Uygunsa kısa bir kapsam özeti paylaşmanız yeterlidir (konu, zaman planı, hedef kitle, kısıtlar).",
  },
};

export const SEED_HIGHLIGHTS_CONFIG: HighlightsConfig = {
  kicker_en: "NEWS & ACTIVITY LOG",
  kicker_tr: "HABERLER & GÜNDEM AKIŞI",
  banner_enabled: true,
  banner_label_en: "Latest update",
  banner_label_tr: "Son duyuru",
  banner_cta_en: "Open Highlights",
  banner_cta_tr: "Gündem",
  home_box_title_en: "LATEST NEWS & HIGHLIGHTS",
  home_box_title_tr: "SON HABERLER & GÜNDEM",
  home_box_link_en: "All highlights →",
  home_box_link_tr: "Tüm gündem →",
  home_items_limit: 3,
  sections: [
    {
      slug: "news",
      title_en: "News",
      title_tr: "Haberler",
      meta_en: "Latest news & updates",
      meta_tr: "Güncel haberler",
    },
    {
      slug: "recent",
      title_en: "Recent",
      title_tr: "Son Gelişmeler",
      meta_en: "Selected items",
      meta_tr: "Seçilmiş kayıtlar",
    },
    {
      slug: "announcements",
      title_en: "Announcements",
      title_tr: "Duyurular",
      meta_en: "Updates",
      meta_tr: "Güncellemeler",
    },
    {
      slug: "calls",
      title_en: "Calls",
      title_tr: "Çağrılar",
      meta_en: "Collaboration / training",
      meta_tr: "İşbirliği / eğitim",
    },
    {
      slug: "events",
      title_en: "Events",
      title_tr: "Etkinlikler",
      meta_en: "Public activities",
      meta_tr: "Kamuya açık faaliyetler",
    },
    {
      slug: "media",
      title_en: "Media",
      title_tr: "Medya",
      meta_en: "Interviews / coverage",
      meta_tr: "Röportaj / haber",
    },
  ],
  categories: [
    { slug: "news", label_en: "News", label_tr: "Haber" },
    { slug: "announcement", label_en: "Announcement", label_tr: "Duyuru" },
    { slug: "output", label_en: "Output", label_tr: "Çıktı" },
    { slug: "event", label_en: "Event", label_tr: "Etkinlik" },
    { slug: "call", label_en: "Call", label_tr: "Çağrı" },
    { slug: "media", label_en: "Media", label_tr: "Medya" },
  ],
};

export const SEED_PEOPLE_CONFIG: PeopleConfig = {
  kicker_en: "RESEARCH CORE & CONTRIBUTORS",
  kicker_tr: "ARAŞTIRMA EKİBİ & KATKI SAĞLAYANLAR",
  groups: [
    {
      slug: "lead",
      title_en: "Founder & Lead Researcher",
      title_tr: "Kurucu & Baş Araştırmacı",
      meta_en: "CORE LEADERSHIP",
      meta_tr: "LİDERLİK",
      description_en: "",
      description_tr: "",
      layout: "featured",
    },
    {
      slug: "faculty",
      title_en: "Academic Researchers & Faculty",
      title_tr: "Akademik Araştırmacılar & Öğretim Üyeleri",
      meta_en: "ACADEMIC TEAM",
      meta_tr: "AKADEMİK EKİP",
      description_en:
        "Faculty members and senior academic researchers collaborating on decision models and empirical evaluation.",
      description_tr:
        "Karar modelleri ve ampirik değerlendirme çalışmalarında birlikte üretilen akademik araştırmacılar ve öğretim üyeleri.",
      layout: "grid-2",
    },
    {
      slug: "collaborators",
      title_en: "Collaborators & External Partners",
      title_tr: "İşbirlikçileri & Dış Ortaklar",
      meta_en: "COLLABORATORS & PARTNERS",
      meta_tr: "İŞBİRLİKÇİLERİ & ORTAKLAR",
      description_en:
        "Origemus collaborates with academics, engineers, and project partners across institutions depending on the research scope.",
      description_tr:
        "Origemus, araştırma kapsamına göre farklı kurum ve disiplinlerden akademisyenler, mühendisler ve proje paydaşlarıyla birlikte çalışır.",
      layout: "grid-2",
    },
    {
      slug: "phd",
      title_en: "Doctoral (PhD) Researchers",
      title_tr: "Doktora Öğrencileri & Araştırmacıları",
      meta_en: "DOCTORAL RESEARCH",
      meta_tr: "DOKTORA ARAŞTIRMACILARI",
      description_en:
        "Doctoral candidates conducting dissertation and publication-oriented research in optimization, game theory, and AI.",
      description_tr:
        "Optimizasyon, oyun teorisi ve yapay zekâ alanlarında tez ve yayın odaklı araştırmalar yürüten doktora araştırmacıları.",
      layout: "grid-3",
    },
    {
      slug: "graduate",
      title_en: "Graduate (MSc) Contributors",
      title_tr: "Lisansüstü (Yüksek Lisans) Araştırmacılar",
      meta_en: "GRADUATE RESEARCHERS",
      meta_tr: "YÜKSEK LİSANS",
      description_en:
        "Graduate researchers contributing to thesis studies, applied modeling, and experimental validation.",
      description_tr:
        "Tez çalışmaları, uygulamalı modelleme ve deneysel doğrulama süreçlerine katkı sağlayan yüksek lisans araştırmacıları.",
      layout: "grid-3",
    },
    {
      slug: "students",
      title_en: "Undergraduate & Student Researchers",
      title_tr: "Öğrenci Araştırmacılar & Lisans Öğrencileri",
      meta_en: "STUDENT RESEARCHERS",
      meta_tr: "ÖĞRENCİ ARAŞTIRMACILAR",
      description_en:
        "Undergraduate students, project trainees, and student contributors involved in data pipelines, prototypes, and lab studies.",
      description_tr:
        "Veri hazırlama, prototip geliştirme ve laboratuvar çalışmalarında yer alan lisans öğrencileri ve öğrenci araştırmacılar.",
      layout: "grid-3",
    },
    {
      slug: "alumni",
      title_en: "Alumni & Past Contributors",
      title_tr: "Mezunlar & Önceki Katkı Sağlayanlar",
      meta_en: "LAB ALUMNI",
      meta_tr: "MEZUNLAR",
      description_en:
        "Former graduate students and researchers who completed theses or joint projects with Origemus.",
      description_tr:
        "Origemus kapsamında tez veya ortak proje çalışmalarını tamamlamış mezun araştırmacılar.",
      layout: "grid-3",
    },
  ],
};

export const SEED_PROGRAMS: Array<Omit<ResearchProgram, "id" | "cover_image"> & { cover_image?: string }> = [
  {
    slug: "gt",
    title_en: "Game Theory & Strategic Systems",
    title_tr: "Oyun Teorisi & Stratejik Sistemler",
    description_en:
      "Models of interaction: competition, cooperation, coalition formation, and incentive design. We focus on stability, equilibria, and decision logic that remains meaningful under changing conditions.",
    description_tr:
      "Etkileşim modelleri: rekabet, işbirliği, koalisyon oluşumu ve teşvik tasarımı. Değişen koşullar altında anlamını koruyan denge, istikrar ve karar mantığına odaklanırız.",
    tags: ["Equilibria", "Coalition Formation", "Incentive Design"],
    related_links: [
      { label_en: "Projects", label_tr: "Projeler", href: "/projects#game" },
      { label_en: "Models", label_tr: "Modeller", href: "/model-library#game" },
    ],
    sort_order: 1,
    is_published: true,
  },
  {
    slug: "ai",
    title_en: "AI & Machine Learning",
    title_tr: "Yapay Zekâ & Makine Öğrenmesi",
    description_en:
      "Predictive and adaptive learning pipelines: classification, forecasting, reinforcement learning, and hybrid ML–optimization workflows. We prioritize reliability and interpretability over hype.",
    description_tr:
      "Tahminleyici ve uyarlamalı öğrenme süreçleri: sınıflama, tahminleme, pekiştirmeli öğrenme ve hibrit ML–optimizasyon iş akışları. “Hype” yerine güvenilirlik ve yorumlanabilirliği öncelemeye çalışırız.",
    tags: ["Classification", "Forecasting", "Reinforcement Learning", "XAI"],
    related_links: [
      { label_en: "Projects", label_tr: "Projeler", href: "/projects#ml" },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
      },
    ],
    sort_order: 2,
    is_published: true,
  },
  {
    slug: "opt",
    title_en: "Optimization & Operations Research",
    title_tr: "Optimizasyon & Yöneylem Araştırması",
    description_en:
      "Mathematical programming, heuristics, and metaheuristics for constrained decisions. We design solutions that scale, respect operational constraints, and remain transparent to stakeholders.",
    description_tr:
      "Kısıtlı kararlar için matematiksel programlama, sezgisel ve meta-sezgisel yöntemler. Ölçeklenebilir, operasyonel kısıtlara uyan ve paydaşlara karşı şeffaf kalan çözümler tasarlarız.",
    tags: ["MILP", "Heuristics", "Metaheuristics", "Operations Research"],
    related_links: [
      {
        label_en: "Model Library",
        label_tr: "Model Kütüphanesi",
        href: "/model-library#opt",
      },
      { label_en: "Demos", label_tr: "Demolar", href: "/projects" },
    ],
    sort_order: 3,
    is_published: true,
  },
  {
    slug: "energy",
    title_en: "Energy & Sustainability Analytics",
    title_tr: "Enerji & Sürdürülebilirlik Analitiği",
    description_en:
      "Forecasting, planning, and evaluation for energy and sustainability systems. We connect data-driven prediction with decision models to support realistic transition pathways.",
    description_tr:
      "Enerji ve sürdürülebilirlik sistemleri için tahminleme, planlama ve değerlendirme. Gerçekçi dönüşüm senaryolarını desteklemek için veri temelli tahmin ile karar modellerini birleştiririz.",
    tags: ["Renewables", "Forecasting", "Transition Planning"],
    related_links: [
      { label_en: "Projects", label_tr: "Projeler", href: "/projects#energy" },
      { label_en: "Studies", label_tr: "Çalışmalar", href: "/publications" },
    ],
    sort_order: 4,
    is_published: true,
  },
  {
    slug: "uav",
    title_en: "UAV Multi-Task Coordination",
    title_tr: "UAV Çoklu Görev Koordinasyonu",
    description_en:
      "Task allocation, coalition formation, routing, and decentralized control under energy and communication constraints. We study scalable coordination strategies for heterogeneous multi-agent teams.",
    description_tr:
      "Enerji ve haberleşme kısıtları altında görev dağıtımı, koalisyon oluşumu, rota planlama ve merkeziyetsiz kontrol. Heterojen çok etmenli ekipler için ölçeklenebilir koordinasyon stratejilerini inceleriz.",
    tags: ["Task Allocation", "Decentralized Control", "Multi-UAV"],
    related_links: [
      { label_en: "Projects", label_tr: "Projeler", href: "/projects#uav" },
      {
        label_en: "Frameworks",
        label_tr: "Çerçeveler",
        href: "/model-library#uav",
      },
    ],
    sort_order: 5,
    is_published: true,
  },
  {
    slug: "digital",
    title_en: "Data-Driven E-Commerce & Digital Strategy",
    title_tr: "Veri Tabanlı E-Ticaret & Dijital Strateji",
    description_en:
      "Strategy and decision models in digital markets: pricing, allocation, platform dynamics, and behavior. We examine how incentives and data signals interact in real decision settings.",
    description_tr:
      "Dijital pazarlarda strateji ve karar modelleri: fiyatlama, tahsis, platform dinamikleri ve davranış. Teşviklerin ve veri sinyallerinin gerçek karar ortamlarında nasıl etkileştiğini inceleriz.",
    tags: ["Digital Markets", "Pricing", "Behavioral Signals"],
    related_links: [
      { label_en: "Projects", label_tr: "Projeler", href: "/projects#digital" },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
      },
    ],
    sort_order: 6,
    is_published: true,
  },
];

export const SEED_PROJECTS: Array<Omit<ProjectItem, "id" | "cover_image"> & { cover_image?: string }> = [
  // UAV Coordination
  {
    category_slug: "uav",
    category_en: "UAV Coordination",
    category_tr: "UAV Koordinasyonu",
    title_en: "Multi-Task Allocation with Coalition Formation",
    title_tr: "Koalisyonlu Çoklu Görev Dağıtımı",
    summary_en:
      "Allocation under dynamic missions where agents can form temporary coalitions. Focus: stability criteria, utility design, and energy-aware constraints.",
    summary_tr:
      "Etmenlerin geçici koalisyonlar kurabildiği dinamik görevlerde tahsis. Odak: istikrar ölçütleri, fayda tasarımı ve enerji-duyarlı kısıtlar.",
    status: "In progress",
    links: [
      {
        label_en: "Model notes",
        label_tr: "Model notları",
        href: "/model-library#uav",
      },
      { label_en: "Outputs", label_tr: "Çıktılar", href: "/publications" },
    ],
    sort_order: 1,
    is_published: true,
  },
  {
    category_slug: "uav",
    category_en: "UAV Coordination",
    category_tr: "UAV Koordinasyonu",
    title_en: "Trajectory & Routing under Communication Constraints",
    title_tr: "Haberleşme Kısıtlı Rota ve Yörünge",
    summary_en:
      "Joint routing decisions with limited connectivity and time windows. Evaluation uses scenario-based simulation (2D/3D setups).",
    summary_tr:
      "Sınırlı bağlantı ve zaman pencerelerinde ortak rota kararları. Değerlendirme: senaryo tabanlı simülasyon (2D/3D).",
    status: "Demo",
    links: [
      { label_en: "Framework", label_tr: "Çerçeve", href: "/model-library#uav" },
    ],
    sort_order: 2,
    is_published: true,
  },
  {
    category_slug: "uav",
    category_en: "UAV Coordination",
    category_tr: "UAV Koordinasyonu",
    title_en: "Resource Sharing Mechanisms in Multi-UAV Teams",
    title_tr: "Çoklu UAV Takımlarında Kaynak Paylaşımı",
    summary_en:
      "Sharing bandwidth/compute/energy in decentralized teams. Focus: incentive compatibility and fairness indicators.",
    summary_tr:
      "Merkeziyetsiz ekiplerde bant genişliği/hesaplama/enerji paylaşımı. Odak: teşvik-uyumluluk ve adalet göstergeleri.",
    status: "Under review",
    links: [
      { label_en: "Record", label_tr: "Kayıt", href: "/publications" },
    ],
    sort_order: 3,
    is_published: true,
  },
  // Game Theory
  {
    category_slug: "game",
    category_en: "Game Theory",
    category_tr: "Oyun Teorisi",
    title_en: "Strategic Learning in Competitive Decision Settings",
    title_tr: "Rekabetçi Ortamda Stratejik Öğrenme",
    summary_en:
      "Learning-based strategy updates under bounded rationality assumptions. We report convergence behavior and stability boundaries across scenarios.",
    summary_tr:
      "Sınırlı rasyonellik varsayımları altında öğrenmeye dayalı strateji güncellemeleri. Senaryolar arasında yakınsama davranışı ve istikrar sınırları raporlanır.",
    status: "In progress",
    links: [
      { label_en: "Drafts", label_tr: "Taslaklar", href: "/publications" },
    ],
    sort_order: 4,
    is_published: true,
  },
  {
    category_slug: "game",
    category_en: "Game Theory",
    category_tr: "Oyun Teorisi",
    title_en: "Shapley-Based Cooperative Explanations",
    title_tr: "Shapley Tabanlı Kooperatif Açıklamalar",
    summary_en:
      "Contribution allocation for multi-stakeholder outcomes. Used as an explanation layer on top of predictive/ensemble models.",
    summary_tr:
      "Çok paydaşlı çıktılar için katkı dağılımı. Tahmin/ensemble modeller üzerinde açıklama katmanı olarak kullanılır.",
    status: "Under review",
    links: [
      {
        label_en: "Method notes",
        label_tr: "Yöntem notları",
        href: "/model-library#game",
      },
    ],
    sort_order: 5,
    is_published: true,
  },
  {
    category_slug: "game",
    category_en: "Game Theory",
    category_tr: "Oyun Teorisi",
    title_en: "Mechanism Sketches for Allocation Problems",
    title_tr: "Tahsis Problemleri İçin Mekanizma Taslakları",
    summary_en:
      "Simple, testable mechanisms for allocation under constraints. Emphasis: assumptions first, then behavior under stress tests.",
    summary_tr:
      "Kısıtlar altında tahsis için basit ve test edilebilir mekanizmalar. Vurgu: önce varsayımlar, sonra stres testlerinde davranış.",
    status: "Demo",
    links: [
      {
        label_en: "Framework",
        label_tr: "Çerçeve",
        href: "/model-library#game",
      },
    ],
    sort_order: 6,
    is_published: true,
  },
  // Energy
  {
    category_slug: "energy",
    category_en: "Energy & Sustainability",
    category_tr: "Enerji & Sürdürülebilirlik",
    title_en: "Forecasting-to-Decision Pipelines",
    title_tr: "Tahminden Karara İş Akışları",
    summary_en:
      "Linking demand/production forecasts to planning decisions. Results are reported with sensitivity analysis under uncertainty.",
    summary_tr:
      "Talep/üretim tahminlerini planlama kararlarına bağlayan akışlar. Belirsizlik altında duyarlılık analiziyle raporlanır.",
    status: "In progress",
    links: [
      { label_en: "Studies", label_tr: "Çalışmalar", href: "/publications" },
    ],
    sort_order: 7,
    is_published: true,
  },
  {
    category_slug: "energy",
    category_en: "Energy & Sustainability",
    category_tr: "Enerji & Sürdürülebilirlik",
    title_en: "Efficiency & Productivity (DEA/TFDEA)",
    title_tr: "Verimlilik & Üretkenlik (DEA/TFDEA)",
    summary_en:
      "Benchmarking and time-based productivity change with interpretable reporting. Built for comparative evaluation across units and periods.",
    summary_tr:
      "Yorumlanabilir raporlama ile kıyaslama ve zaman bazlı üretkenlik değişimi. Birimler ve dönemler arası karşılaştırma için kurgulanır.",
    status: "Demo",
    links: [
      {
        label_en: "Model notes",
        label_tr: "Model notları",
        href: "/model-library#forecast",
      },
    ],
    sort_order: 8,
    is_published: true,
  },
  {
    category_slug: "energy",
    category_en: "Energy & Sustainability",
    category_tr: "Enerji & Sürdürülebilirlik",
    title_en: "Incentives for Sustainable Transitions",
    title_tr: "Sürdürülebilir Dönüşüm için Teşvikler",
    summary_en:
      "Incentive design with multiple stakeholders and constraints. We document boundary conditions and practical interpretation.",
    summary_tr:
      "Çok paydaşlı ve kısıtlı ortamlarda teşvik tasarımı. Sınır koşulları ve pratik yorum açıkça belgelenir.",
    status: "Under review",
    links: [
      { label_en: "Record", label_tr: "Kayıt", href: "/publications" },
    ],
    sort_order: 9,
    is_published: true,
  },
  // AI / ML
  {
    category_slug: "ml",
    category_en: "AI / Machine Learning",
    category_tr: "Yapay Zekâ / Makine Öğrenmesi",
    title_en: "Model Comparison for Classification",
    title_tr: "Sınıflama için Model Karşılaştırması",
    summary_en:
      "Baselines vs tuned models with clean train/test splits and consistent metrics. Reporting avoids ambiguous improvements.",
    summary_tr:
      "Net eğitim/test ayrımları ve tutarlı metriklerle temel ve ayarlı modellerin karşılaştırması. Belirsiz iyileştirme iddialarından kaçınan raporlama.",
    status: "Published",
    links: [
      { label_en: "Paper list", label_tr: "Yayın listesi", href: "/publications" },
    ],
    sort_order: 10,
    is_published: true,
  },
  {
    category_slug: "ml",
    category_en: "AI / Machine Learning",
    category_tr: "Yapay Zekâ / Makine Öğrenmesi",
    title_en: "Explainability Layer for Ensembles",
    title_tr: "Ensemble Modeller için Açıklanabilirlik",
    summary_en:
      "Explainable summaries using feature attribution and cooperative reasoning. Focus: interpretability without hiding uncertainty.",
    summary_tr:
      "Özellik atfı ve kooperatif mantıkla açıklanabilir özetler. Odak: belirsizliği gizlemeden yorumlanabilirlik.",
    status: "In progress",
    links: [
      {
        label_en: "Method notes",
        label_tr: "Yöntem notları",
        href: "/model-library#rl",
      },
    ],
    sort_order: 11,
    is_published: true,
  },
  {
    category_slug: "ml",
    category_en: "AI / Machine Learning",
    category_tr: "Yapay Zekâ / Makine Öğrenmesi",
    title_en: "Surrogate Modeling (GPR) for Faster Search",
    title_tr: "Hızlı Arama için Surrogate (GPR)",
    summary_en:
      "Learning-based approximations to reduce evaluation cost. Validation focuses on uncertainty-aware reporting.",
    summary_tr:
      "Değerlendirme maliyetini azaltmak için öğrenme tabanlı yaklaşımlar. Doğrulama, belirsizlik-duyarlı raporlamaya odaklanır.",
    status: "Demo",
    links: [
      {
        label_en: "GPR notes",
        label_tr: "GPR notları",
        href: "/model-library#opt",
      },
    ],
    sort_order: 12,
    is_published: true,
  },
  // Portfolio
  {
    category_slug: "portfolio",
    category_en: "Portfolio Optimization",
    category_tr: "Portföy Optimizasyonu",
    title_en: "Risk-Aware Backtesting",
    title_tr: "Risk Duyarlı Backtest",
    summary_en:
      "Backtesting across regimes with risk-oriented metrics (e.g., CVaR-style). Training/testing splits are documented explicitly.",
    summary_tr:
      "Risk odaklı metriklerle (örn. CVaR benzeri) farklı rejimlerde backtest. Eğitim/test ayrımları açıkça belgelenir.",
    status: "In progress",
    links: [
      { label_en: "KTAP", label_tr: "KTAP", href: "/model-library#portfolio" },
    ],
    sort_order: 13,
    is_published: true,
  },
  {
    category_slug: "portfolio",
    category_en: "Portfolio Optimization",
    category_tr: "Portföy Optimizasyonu",
    title_en: "Surrogate-Assisted Allocation Search",
    title_tr: "Surrogate Destekli Tahsis Araması",
    summary_en:
      "Surrogate models accelerate search while keeping uncertainty visible. Evaluation uses out-of-sample tests and stress scenarios.",
    summary_tr:
      "Surrogate modeller aramayı hızlandırırken belirsizliği görünür tutar. Out-of-sample testler ve stres senaryoları kullanılır.",
    status: "Under review",
    links: [
      { label_en: "Record", label_tr: "Kayıt", href: "/publications" },
    ],
    sort_order: 14,
    is_published: true,
  },
  {
    category_slug: "portfolio",
    category_en: "Portfolio Optimization",
    category_tr: "Portföy Optimizasyonu",
    title_en: "Decision-Oriented Reporting Templates",
    title_tr: "Karar Odaklı Raporlama Şablonları",
    summary_en:
      "Templates that connect assumptions, results, and decision implications. Designed for clear handoff to non-technical stakeholders.",
    summary_tr:
      "Varsayımlar, sonuçlar ve karar etkilerini birleştiren şablonlar. Teknik olmayan paydaşlara net aktarım hedeflenir.",
    status: "Demo",
    links: [
      {
        label_en: "Training",
        label_tr: "Eğitim",
        href: "/training-consulting",
      },
    ],
    sort_order: 15,
    is_published: true,
  },
  // Digital / E-Commerce
  {
    category_slug: "digital",
    category_en: "E-Commerce & Digital Strategy",
    category_tr: "E-Ticaret & Dijital Strateji",
    title_en: "Competitive Strategy Models",
    title_tr: "Rekabetçi Strateji Modelleri",
    summary_en:
      "Decision models where incentives, signals, and constraints interact. Robustness is tested under shifting demand and competitor behavior.",
    summary_tr:
      "Teşvikler, sinyaller ve kısıtların etkileştiği karar modelleri. Değişen talep ve rakip davranışında sağlamlık test edilir.",
    status: "In progress",
    links: [
      { label_en: "Drafts", label_tr: "Taslaklar", href: "/publications" },
    ],
    sort_order: 16,
    is_published: true,
  },
  {
    category_slug: "digital",
    category_en: "E-Commerce & Digital Strategy",
    category_tr: "E-Ticaret & Dijital Strateji",
    title_en: "Consumer Perception Studies",
    title_tr: "Tüketici Algısı Çalışmaları",
    summary_en:
      "Survey-based comparisons with clear validity and reliability reporting. Focus: interpretable results and transparent analysis steps.",
    summary_tr:
      "Geçerlilik/güvenirlik raporlaması net olan anket tabanlı karşılaştırmalar. Odak: yorumlanabilir sonuçlar ve şeffaf analiz adımları.",
    status: "Under review",
    links: [
      { label_en: "Manuscripts", label_tr: "Taslaklar", href: "/publications" },
    ],
    sort_order: 17,
    is_published: true,
  },
  {
    category_slug: "digital",
    category_en: "E-Commerce & Digital Strategy",
    category_tr: "E-Ticaret & Dijital Strateji",
    title_en: "Decision-Support Templates for Practice",
    title_tr: "Uygulama için Karar Destek Şablonları",
    summary_en:
      "Practical templates connecting multi-criteria decisions to operational constraints. Built to be used in workshops and short trainings.",
    summary_tr:
      "Çok kriterli kararları operasyonel kısıtlarla birleştiren pratik şablonlar. Atölye ve kısa eğitimlerde kullanılacak şekilde kurgulanır.",
    status: "Demo",
    links: [
      {
        label_en: "Workshops",
        label_tr: "Atölyeler",
        href: "/training-consulting",
      },
    ],
    sort_order: 18,
    is_published: true,
  },
  // Tourism / Nudge
  {
    category_slug: "tourism",
    category_en: "Tourism & Nudge Strategy",
    category_tr: "Turizm & Dürtme Stratejisi",
    title_en: "Nudge Design with Stakeholder Analysis",
    title_tr: "Paydaş Analizi ile Nudge Tasarımı",
    summary_en:
      "Behavioral interventions evaluated with multi-stakeholder outcomes. Measurement choices and boundary conditions are stated explicitly.",
    summary_tr:
      "Davranışsal müdahalelerin çok paydaşlı çıktılarla değerlendirilmesi. Ölçüm tercihleri ve sınır koşulları açıkça belirtilir.",
    status: "In progress",
    links: [
      {
        label_en: "Shapley notes",
        label_tr: "Shapley notları",
        href: "/model-library#game",
      },
    ],
    sort_order: 19,
    is_published: true,
  },
  {
    category_slug: "tourism",
    category_en: "Tourism & Nudge Strategy",
    category_tr: "Turizm & Dürtme Stratejisi",
    title_en: "Fair Impact Allocation (Shapley-Based)",
    title_tr: "Adil Etki Dağılımı (Shapley)",
    summary_en:
      "Contribution allocation across stakeholders for policy evaluation. Designed for interpretability in reporting and decision briefs.",
    summary_tr:
      "Politika değerlendirmesi için paydaşlar arası katkı dağılımı. Raporlama ve karar özetlerinde yorumlanabilirlik hedeflenir.",
    status: "Under review",
    links: [
      { label_en: "Record", label_tr: "Kayıt", href: "/publications" },
    ],
    sort_order: 20,
    is_published: true,
  },
  {
    category_slug: "tourism",
    category_en: "Tourism & Nudge Strategy",
    category_tr: "Turizm & Dürtme Stratejisi",
    title_en: "Scenario Library for Decision Testing",
    title_tr: "Karar Testi için Senaryo Kütüphanesi",
    summary_en:
      "Structured scenarios for stress testing decisions in tourism systems. Used in applied evaluations and training settings.",
    summary_tr:
      "Turizm sistemlerinde kararları stres testine sokan yapılandırılmış senaryolar. Uygulamalı değerlendirme ve eğitim ortamlarında kullanılır.",
    status: "Demo",
    links: [
      {
        label_en: "Workshops",
        label_tr: "Atölyeler",
        href: "/training-consulting",
      },
    ],
    sort_order: 21,
    is_published: true,
  },
];

export const SEED_MODEL_LIBRARY: Array<Omit<ModelLibraryItem, "id" | "cover_image"> & { cover_image?: string }> = [
  // Principles
  {
    section_slug: "principles",
    section_en: "Reporting principles",
    section_tr: "Raporlama prensipleri",
    item_kind: "card",
    title_en: "Assumptions first",
    title_tr: "Önce varsayımlar",
    description_en:
      "We write down the decision setting, constraints, and what is treated as known vs unknown.",
    description_tr:
      "Karar ortamını, kısıtları ve bilinen/bilinmeyen ayrımını en başta netleştiririz.",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 1,
    is_published: true,
  },
  {
    section_slug: "principles",
    section_en: "Reporting principles",
    section_tr: "Raporlama prensipleri",
    item_kind: "card",
    title_en: "Stress tests",
    title_tr: "Stres testleri",
    description_en:
      "Models are checked under parameter shifts and scenario changes, not only on “average” cases.",
    description_tr:
      "Modelleri sadece “ortalama” senaryoda değil; parametre kaymaları ve farklı senaryolarda da deneriz.",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 2,
    is_published: true,
  },
  {
    section_slug: "principles",
    section_en: "Reporting principles",
    section_tr: "Raporlama prensipleri",
    item_kind: "card",
    title_en: "Traceable outputs",
    title_tr: "İzlenebilir çıktı",
    description_en:
      "We prefer outputs that can be verified: objective values, constraints, and decision implications.",
    description_tr:
      "Doğrulanabilir çıktıları tercih ederiz: amaç değerleri, kısıtlar ve karar etkileri.",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 3,
    is_published: true,
  },
  {
    section_slug: "principles",
    section_en: "Reporting principles",
    section_tr: "Raporlama prensipleri",
    item_kind: "banner",
    title_en: "Typical deliverables",
    title_tr: "Tipik çıktılar",
    description_en:
      "Problem statement · model definition · parameter table · evaluation protocol · results summary · limitations",
    description_tr:
      "Problem tanımı · model tanımı · parametre tablosu · değerlendirme protokolü · sonuç özeti · sınırlılıklar",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 4,
    is_published: true,
  },
  // Game Theory
  {
    section_slug: "game",
    section_en: "Game theory",
    section_tr: "Oyun teorisi",
    item_kind: "card",
    title_en: "Non-cooperative models",
    title_tr: "Kooperatif olmayan modeller",
    description_en:
      "Nash-style interaction models for competing decision-makers. Used when strategic responses matter.",
    description_tr:
      "Rekabet eden karar vericiler için Nash türü etkileşim modelleri. Stratejik tepki önemliyse kullanılır.",
    outputs_en: "equilibrium conditions, sensitivity, stability notes",
    outputs_tr: "denge koşulları, duyarlılık, istikrar notları",
    sort_order: 5,
    is_published: true,
  },
  {
    section_slug: "game",
    section_en: "Game theory",
    section_tr: "Oyun teorisi",
    item_kind: "card",
    title_en: "Cooperative models",
    title_tr: "Kooperatif modeller",
    description_en:
      "Coalition formation and contribution allocation. Often used with Shapley-style explanations.",
    description_tr:
      "Koalisyon oluşumu ve katkı dağıtımı. Sıkça Shapley tabanlı açıklamalarla birlikte kullanılır.",
    outputs_en: "coalition structure, fairness indicators, payoff allocation",
    outputs_tr: "koalisyon yapısı, adalet göstergeleri, paylaştırma",
    sort_order: 6,
    is_published: true,
  },
  {
    section_slug: "game",
    section_en: "Game theory",
    section_tr: "Oyun teorisi",
    item_kind: "card",
    title_en: "Stackelberg-type setups",
    title_tr: "Stackelberg türü kurgu",
    description_en:
      "Leader–follower settings. Used when one actor moves first and others react under constraints.",
    description_tr:
      "Lider–takipçi kurgusu. Bir aktör önce karar veriyor ve diğerleri kısıtlarla tepki veriyorsa kullanılır.",
    outputs_en: "best-response maps, leader objective, feasibility regions",
    outputs_tr: "tepki fonksiyonları, lider hedefi, uygunluk bölgeleri",
    sort_order: 7,
    is_published: true,
  },
  // RL
  {
    section_slug: "rl",
    section_en: "Reinforcement learning",
    section_tr: "Pekiştirmeli öğrenme",
    item_kind: "card",
    title_en: "Q-Learning",
    title_tr: "Q-Learning",
    description_en:
      "Tabular learning for small/medium state-action spaces. Useful for clear, step-by-step demonstrations.",
    description_tr:
      "Küçük/orta boyutlu durum-eylem uzaylarında tablo tabanlı öğrenme. Adım adım anlatım için elverişlidir.",
    outputs_en: "learned policy, Q-table diagnostics, convergence behavior",
    outputs_tr: "öğrenilen politika, Q-tablosu teşhisi, yakınsama davranışı",
    sort_order: 8,
    is_published: true,
  },
  {
    section_slug: "rl",
    section_en: "Reinforcement learning",
    section_tr: "Pekiştirmeli öğrenme",
    item_kind: "card",
    title_en: "Multi-agent RL (overview)",
    title_tr: "Çok etmenli RL (özet)",
    description_en:
      "Used when agents learn while affecting each other’s rewards. Reporting focuses on stability and variance.",
    description_tr:
      "Etmenler öğrenirken birbirinin ödülünü etkiliyorsa kullanılır. Raporlama istikrar ve varyans odaklıdır.",
    outputs_en: "policies, reward curves, ablations, failure cases",
    outputs_tr: "politikalar, ödül eğrileri, ablation, başarısız senaryolar",
    sort_order: 9,
    is_published: true,
  },
  {
    section_slug: "rl",
    section_en: "Reinforcement learning",
    section_tr: "Pekiştirmeli öğrenme",
    item_kind: "card",
    title_en: "Decision settings",
    title_tr: "Karar kurgusu",
    description_en:
      "We define state, action, reward, and constraints explicitly. If the reward is “shaped”, we say so.",
    description_tr:
      "Durum, eylem, ödül ve kısıtlar açık tanımlanır. Ödül “şekillendirilmişse” bu açıkça yazılır.",
    outputs_en: "MDP notes, reward design, evaluation protocol",
    outputs_tr: "MDP notu, ödül tasarımı, değerlendirme protokolü",
    sort_order: 10,
    is_published: true,
  },
  // Optimization
  {
    section_slug: "opt",
    section_en: "Optimization",
    section_tr: "Optimizasyon",
    item_kind: "card",
    title_en: "Mathematical programming",
    title_tr: "Matematiksel programlama",
    description_en:
      "Linear / mixed-integer formulations when constraints need to be enforced exactly.",
    description_tr:
      "Kısıtların “kesin” uygulanması gerekiyorsa doğrusal / karma tamsayılı formülasyonlar.",
    outputs_en: "feasibility, objective value, constraint activity",
    outputs_tr: "uygunluk, amaç değeri, aktif kısıtlar",
    sort_order: 11,
    is_published: true,
  },
  {
    section_slug: "opt",
    section_en: "Optimization",
    section_tr: "Optimizasyon",
    item_kind: "card",
    title_en: "Heuristics & metaheuristics",
    title_tr: "Sezgiseller & meta-sezgiseller",
    description_en:
      "Used when exact methods are too costly. Reporting includes runtime, variance, and baseline comparison.",
    description_tr:
      "Kesin yöntemler maliyetliyse kullanılır. Raporlama: süre, varyans ve temel yöntem karşılaştırması.",
    outputs_en: "best/mean results, runtime, sensitivity",
    outputs_tr: "en iyi/ortalama sonuç, süre, duyarlılık",
    sort_order: 12,
    is_published: true,
  },
  {
    section_slug: "opt",
    section_en: "Optimization",
    section_tr: "Optimizasyon",
    item_kind: "card",
    title_en: "Surrogate modeling (GPR)",
    title_tr: "Surrogate modelleme (GPR)",
    description_en:
      "For expensive evaluations. We use GPR where uncertainty estimates are useful in decision-making.",
    description_tr:
      "Maliyetli değerlendirmelerde kullanılır. GPR, belirsizlik tahmini karar için işe yarıyorsa tercih edilir.",
    outputs_en: "prediction + uncertainty, calibration checks",
    outputs_tr: "tahmin + belirsizlik, kalibrasyon kontrolleri",
    sort_order: 13,
    is_published: true,
  },
  // UAV
  {
    section_slug: "uav",
    section_en: "UAV coordination notes",
    section_tr: "UAV koordinasyon notları",
    item_kind: "wide",
    title_en: "Common modeling blocks",
    title_tr: "Sık kullanılan yapı taşları",
    description_en:
      "Tasks and vehicles are often heterogeneous. We keep energy and communication as first-class constraints (not as “afterthought” penalties), and we document stability criteria when coalitions are allowed.",
    description_tr:
      "Görevler ve araçlar çoğu zaman heterojendir. Enerji ve haberleşme kısıtlarını en baştan modele dahil ederiz (sonradan ceza terimi olarak eklemek yerine). Koalisyon varsa istikrar ölçütlerini mutlaka yazarız.",
    outputs_en: "allocation map, energy use, delay metrics, stability check",
    outputs_tr: "tahsis haritası, enerji kullanımı, gecikme metrikleri, istikrar kontrolü",
    sort_order: 14,
    is_published: true,
  },
  // Forecast + DEA
  {
    section_slug: "forecast",
    section_en: "Forecasting & efficiency (DEA)",
    section_tr: "Tahmin & verimlilik (DEA)",
    item_kind: "card",
    title_en: "Forecasting",
    title_tr: "Tahmin",
    description_en:
      "We treat forecasting as a decision input. Evaluation includes errors and the downstream impact.",
    description_tr:
      "Tahmini karar girdisi olarak ele alırız. Değerlendirme hata metrikleri + karar etkisini içerir.",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 15,
    is_published: true,
  },
  {
    section_slug: "forecast",
    section_en: "Forecasting & efficiency (DEA)",
    section_tr: "Tahmin & verimlilik (DEA)",
    item_kind: "card",
    title_en: "DEA / TFDEA",
    title_tr: "DEA / TFDEA",
    description_en:
      "Efficiency benchmarking and productivity change across time. Reporting emphasizes comparability.",
    description_tr:
      "Verimlilik kıyaslaması ve zamanla üretkenlik değişimi. Raporlama karşılaştırılabilirlik odaklıdır.",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 16,
    is_published: true,
  },
  {
    section_slug: "forecast",
    section_en: "Forecasting & efficiency (DEA)",
    section_tr: "Tahmin & verimlilik (DEA)",
    item_kind: "card",
    title_en: "Use in practice",
    title_tr: "Uygulamadaki kullanım",
    description_en:
      "We use these methods for decision briefs: what changes, where to intervene, and what the trade-offs are.",
    description_tr:
      "Karar özetlerinde kullanırız: ne değişiyor, nereye müdahale edilmeli, ödünleşimler neler.",
    outputs_en: "",
    outputs_tr: "",
    sort_order: 17,
    is_published: true,
  },
  // Portfolio
  {
    section_slug: "portfolio",
    section_en: "Portfolio models",
    section_tr: "Portföy modelleri",
    item_kind: "card",
    title_en: "Markowitz-style",
    title_tr: "Markowitz-style",
    description_en:
      "Mean–variance style baselines when risk/return trade-offs are the focus.",
    description_tr:
      "Risk–getiri ödünleşimi merkezdeyse mean–variance tabanlı temel yaklaşımlar.",
    outputs_en: "weights, risk metrics, turnover notes",
    outputs_tr: "ağırlıklar, risk metrikleri, işlem sıklığı notu",
    sort_order: 18,
    is_published: true,
  },
  {
    section_slug: "portfolio",
    section_en: "Portfolio models",
    section_tr: "Portföy modelleri",
    item_kind: "card",
    title_en: "KTAP (internal)",
    title_tr: "KTAP (internal)",
    description_en:
      "A structured approach built around daily returns/volatility, transition modeling, and evaluation with risk-oriented metrics.",
    description_tr:
      "Günlük getiri/volatilite, geçiş modelleme ve risk odaklı metriklerle değerlendirme üzerine kurulu yaklaşım.",
    outputs_en: "evolution path, test performance, risk profile",
    outputs_tr: "evrim yolu, test performansı, risk profili",
    sort_order: 19,
    is_published: true,
  },
  {
    section_slug: "portfolio",
    section_en: "Portfolio models",
    section_tr: "Portföy modelleri",
    item_kind: "card",
    title_en: "Surrogate-assisted",
    title_tr: "Surrogate-assisted",
    description_en:
      "Surrogates reduce compute cost. We keep uncertainty visible when discussing decisions.",
    description_tr:
      "Surrogate’lar hesaplama maliyetini düşürür. Karar konuşurken belirsizlik görünür tutulur.",
    outputs_en: "backtests, stress tests, calibration checks",
    outputs_tr: "backtest, stres testleri, kalibrasyon kontrolleri",
    sort_order: 20,
    is_published: true,
  },
];

export const SEED_PUBLICATIONS: Array<Omit<PublicationItem, "id" | "cover_image"> & { cover_image?: string }> = [
  {
    anchor_id: "",
    year: 2025,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Atay, M., Seçkiner, S. U., & Eroğlu, Y. (2025). Critical limit assessment and optimization of airline fleet service strategy. Journal of the Air Transport Research Society, 4, 100052.",
    citation_tr:
      "Atay, M., Seçkiner, S. U., & Eroğlu, Y. (2025). Critical limit assessment and optimization of airline fleet service strategy. Journal of the Air Transport Research Society, 4, 100052.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Airline Operations",
      "Fleet Strategy",
      "Optimization",
      "Transport Policy",
    ],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.1016/j.jatrs.2024.100052",
        external: true,
      },
      {
        label_en: "ScienceDirect",
        label_tr: "ScienceDirect",
        href: "https://www.sciencedirect.com/science/article/pii/S2941198X24000630",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 1,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Okurlar, H., & Eroğlu, Y. (2025). Real Estate Price Estimation with AI: A Hybrid Approach Combining Clustering and Machine Learning. International Journal of Interdisciplinary Studies and Innovative Technologies, 9(1), 137–144.",
    citation_tr:
      "Okurlar, H., & Eroğlu, Y. (2025). Real Estate Price Estimation with AI: A Hybrid Approach Combining Clustering and Machine Learning. International Journal of Interdisciplinary Studies and Innovative Technologies, 9(1), 137–144.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Machine Learning",
      "Clustering",
      "Price Estimation",
      "Decision Support",
    ],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.36287/ijmsit.9.1.19",
        external: true,
      },
      {
        label_en: "DergiPark",
        label_tr: "DergiPark",
        href: "https://dergipark.org.tr/en/pub/ijmsit/article/1720558",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 2,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "editorial",
    category_en: "Edited Volumes & Editorial Roles",
    category_tr: "Editörlükler & Editörlü Kitaplar",
    citation_en:
      "Eroğlu, Y. (2025). Member of the Issue Editorial Board (Volume 10, Issue 4) of Harran University Journal of Engineering (HUMDER). DergiPark.",
    citation_tr:
      "Eroğlu, Y. (2025). Harran Üniversitesi Mühendislik Dergisi (HUMDER) Cilt 10, Sayı 4 için Sayı Editör Kurulu Üyesi. DergiPark.",
    badges: [
      {
        label_en: "Role",
        label_tr: "Rol",
        value_en: "Issue Editorial Board Member",
        value_tr: "Sayı Editör Kurulu Üyesi",
        emphasis: true,
      },
      {
        label_en: "Journal",
        label_tr: "Dergi",
        value_en: "HUMDER",
        value_tr: "HUMDER",
      },
      {
        label_en: "Volume / Issue",
        label_tr: "Cilt / Sayı",
        value_en: "10 / 4",
        value_tr: "10 / 4",
      },
    ],
    focus_tags: [
      "Industrial Engineering",
      "Operations Research",
      "Decision Support Systems",
      "Optimization",
      "Applied Engineering Studies",
    ],
    links: [
      {
        label_en: "Issue Page",
        label_tr: "Sayı Sayfası",
        href: "https://dergipark.org.tr/en/pub/humder/issue/100135",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 3,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "editor",
    category_en: "Edited Volumes & Editorial Roles",
    category_tr: "Editörlükler & Editörlü Kitaplar",
    citation_en:
      "Eroğlu, Y. (Ed.). (2025). Endüstri Mühendisliği Değerlendirmeleri (Industrial Engineering Reviews – in Turkish). Afyonkarahisar, Türkiye: YAZ Yayınları. [E-book; E-ISBN: 978-625-5838-82-7; October 2025]",
    citation_tr:
      "Eroğlu, Y. (Ed.). (2025). Endüstri Mühendisliği Değerlendirmeleri (İngilizce başlık: Industrial Engineering Reviews – Türkçe). Afyonkarahisar: YAZ Yayınları. [E-kitap; E-ISBN: 978-625-5838-82-7; Ekim 2025]",
    badges: [
      {
        label_en: "Role",
        label_tr: "Rol",
        value_en: "Editor",
        value_tr: "Editör",
        emphasis: true,
      },
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Edited Book",
        value_tr: "Editörlü Kitap",
      },
      {
        label_en: "Publisher",
        label_tr: "Yayıncı",
        value_en: "YAZ Yayınları",
        value_tr: "YAZ Yayınları",
      },
      {
        label_en: "Place",
        label_tr: "Şehir",
        value_en: "Afyonkarahisar",
        value_tr: "Afyonkarahisar",
      },
      {
        label_en: "e-ISBN",
        label_tr: "e-ISBN",
        value_en: "978-625-5838-82-7",
        value_tr: "978-625-5838-82-7",
      },
    ],
    focus_tags: [
      "Industrial Engineering",
      "Operations Research",
      "Decision Systems",
      "Optimization",
    ],
    links: [
      {
        label_en: "Zenodo Record",
        label_tr: "Zenodo Kaydı",
        href: "https://zenodo.org/records/17431557",
        external: true,
      },
      {
        label_en: "Publisher Website",
        label_tr: "Yayınevi Sitesi",
        href: "https://www.yazyayinlari.com",
        external: true,
      },
    ],
    note_en:
      "Copyright © YAZ Yayınları. Typesetting/Layout & Cover: YAZ Yayınları.",
    note_tr: "© YAZ Yayınları. Dizgi/Mizanpaj & Kapak Tasarım: YAZ Yayınları.",
    sort_order: 4,
    is_published: true,
  },
  {
    anchor_id: "y2025",
    year: 2025,
    pub_type: "bookchapter",
    category_en: "Book Chapters",
    category_tr: "Kitap Bölümleri",
    citation_en:
      "Abukan, H., Eroğlu, Y., & Ulusam Seçkiner, S. (2025). Effects of the Interactive Experience in the B2C E-Commerce Setting: Evidence from Türkiye. In İ. Akben (Ed.), Current Studies in Industrial Engineering I (pp. 77–90). Livre de Lyon.",
    citation_tr:
      "Abukan, H., Eroğlu, Y., & Ulusam Seçkiner, S. (2025). Effects of the Interactive Experience in the B2C E-Commerce Setting: Evidence from Türkiye. In İ. Akben (Ed.), Current Studies in Industrial Engineering I (pp. 77–90). Livre de Lyon.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Book Chapter",
        value_tr: "Kitap Bölümü",
        emphasis: true,
      },
      {
        label_en: "First published",
        label_tr: "İlk yayın",
        value_en: "December 2025",
        value_tr: "Aralık 2025",
      },
      {
        label_en: "e-ISBN",
        label_tr: "e-ISBN",
        value_en: "978-2-38236-123-8",
        value_tr: "978-2-38236-123-8",
      },
    ],
    focus_tags: [
      "B2C E-Commerce",
      "Interactive Experience",
      "Customer Engagement",
      "SOR Framework",
      "Türkiye",
    ],
    links: [
      {
        label_en: "Book DOI",
        label_tr: "Kitap DOI",
        href: "https://doi.org/10.5281/zenodo.18109130",
        external: true,
      },
      {
        label_en: "Chapter PDF",
        label_tr: "Bölüm PDF",
        href: "/assets/chapters/interactive-experience-b2c-turkiye.pdf",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 5,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "bookchapter",
    category_en: "Book Chapters",
    category_tr: "Kitap Bölümleri",
    citation_en:
      "Köleoğlu, N., & Eroğlu, Y. (2025). Hedef Programlama Yöntemi ile Etkin Şirket İçi Proje Lideri Ataması (English title: Effective In-House Project Leader Assignment via Goal Programming – in Turkish). In Y. Eroğlu (Ed.), Endüstri Mühendisliği Değerlendirmeleri (pp. 41–60). Afyonkarahisar, Türkiye: YAZ Yayınları. [E-book; E-ISBN: 978-625-5838-82-7]",
    citation_tr:
      "Köleoğlu, N., & Eroğlu, Y. (2025). Hedef Programlama Yöntemi ile Etkin Şirket İçi Proje Lideri Ataması. In Y. Eroğlu (Ed.), Endüstri Mühendisliği Değerlendirmeleri (ss. 41–60). Afyonkarahisar: YAZ Yayınları. [E-kitap; E-ISBN: 978-625-5838-82-7]",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Book Chapter",
        value_tr: "Kitap Bölümü",
        emphasis: true,
      },
      {
        label_en: "Start page",
        label_tr: "Başlangıç",
        value_en: "41",
        value_tr: "41",
      },
      {
        label_en: "e-ISBN",
        label_tr: "e-ISBN",
        value_en: "978-625-5838-82-7",
        value_tr: "978-625-5838-82-7",
      },
    ],
    focus_tags: [
      "Goal Programming",
      "Leader Assignment",
      "MCDM",
      "Optimization",
      "Decision Support",
    ],
    links: [
      {
        label_en: "Zenodo Record",
        label_tr: "Zenodo Kaydı",
        href: "https://zenodo.org/records/17431557",
        external: true,
      },
      {
        label_en: "Publisher",
        label_tr: "Yayınevi",
        href: "https://www.yazyayinlari.com",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 6,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "bookchapter",
    category_en: "Book Chapters",
    category_tr: "Kitap Bölümleri",
    citation_en:
      "Abukan, H., Eroğlu, Y., & Yücesoy Kahraman, S. (2025). Q-Learning Applications in Digital Commerce. In Artificial Intelligence: Future Frontiers of Generative AI in Engineering.",
    citation_tr:
      "Abukan, H., Eroğlu, Y., & Yücesoy Kahraman, S. (2025). Q-Learning Applications in Digital Commerce. In Artificial Intelligence: Future Frontiers of Generative AI in Engineering.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Book Chapter",
        value_tr: "Kitap Bölümü",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Q-Learning",
      "Digital Commerce",
      "Reinforcement Learning",
      "E-Commerce Strategy",
      "Decision Support Systems",
    ],
    links: [
      {
        label_en: "Book Chapter (PDF)",
        label_tr: "Kitap Bölümü (PDF)",
        href: "https://bookchapter.org/kitaplar/ArtificiaL_.pdf",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 7,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "conference",
    category_en: "Conference Papers",
    category_tr: "Konferans Bildirileri",
    citation_en:
      "Dereli, İ., & Eroğlu, Y. (2025). Comparison of Portfolio Performance Using Game Theory and AI-Enhanced Markowitz Approach for the Individual Pension System. In Proceedings of the 4th International Colosseum Scientific Researches and Innovation Congress, Italy, 20–21 December 2025.",
    citation_tr:
      "Dereli, İ., & Eroğlu, Y. (2025). Comparison of Portfolio Performance Using Game Theory and AI-Enhanced Markowitz Approach for the Individual Pension System. In Proceedings of the 4th International Colosseum Scientific Researches and Innovation Congress, Italy, 20–21 December 2025.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Conference",
        value_tr: "Konferans",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Game Theory",
      "AI-Enhanced Markowitz",
      "Portfolio Optimization",
      "Individual Pension System (BES)",
      "BEFAS Data",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 8,
    is_published: true,
  },
  {
    anchor_id: "pub-itecx25",
    year: 2025,
    pub_type: "conference",
    category_en: "Conference Papers",
    category_tr: "Konferans Bildirileri",
    citation_en:
      "Şahin, G., & Eroğlu, Y. (2025). Logistics Optimization in Smart Cities: Improving E-Commerce Delivery. In Proceedings of ITECX’25, Rome, Italy, 21–25 November 2025.",
    citation_tr:
      "Şahin, G., & Eroğlu, Y. (2025). Logistics Optimization in Smart Cities: Improving E-Commerce Delivery. In Proceedings of ITECX’25, Rome, Italy, 21–25 November 2025.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Conference",
        value_tr: "Konferans",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Smart Cities",
      "E-Commerce Delivery",
      "Route Optimization",
      "Traveling Salesman Problem",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 9,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "conference",
    category_en: "Conference Papers",
    category_tr: "Konferans Bildirileri",
    citation_en:
      "Abukan, H., Eroğlu, Y., & Kahraman, S. Y. (2025). Hybrid fuzzy inference and Q-learning integration for strategic decision making in electronic commerce. In Proceedings of the International Conference on Intelligent and Fuzzy Systems (pp. 755–762).",
    citation_tr:
      "Abukan, H., Eroğlu, Y., & Kahraman, S. Y. (2025). Hybrid fuzzy inference and Q-learning integration for strategic decision making in electronic commerce. In Proceedings of the International Conference on Intelligent and Fuzzy Systems (pp. 755–762).",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Conference",
        value_tr: "Konferans",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Fuzzy Inference",
      "Reinforcement Learning",
      "Q-learning",
      "E-Commerce Strategy",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 10,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "conference",
    category_en: "Conference Papers",
    category_tr: "Konferans Bildirileri",
    citation_en:
      "Köleoğlu, N., & Eroğlu, Y. (2025). Leader selection for intracompany projects using multi-criteria decision making techniques. In Proceedings of the 7th International Congress on Human-Computer Interaction, Optimization and Robotic Applications (pp. 1–5).",
    citation_tr:
      "Köleoğlu, N., & Eroğlu, Y. (2025). Leader selection for intracompany projects using multi-criteria decision making techniques. In Proceedings of the 7th International Congress on Human-Computer Interaction, Optimization and Robotic Applications (pp. 1–5).",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Conference",
        value_tr: "Konferans",
        emphasis: true,
      },
    ],
    focus_tags: ["MCDM", "AHP", "Leader Selection", "Project Management"],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 11,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "thesis",
    category_en: "Theses",
    category_tr: "Tezler",
    citation_en:
      "Köleoğlu, N. (2025). Şirket içi projelerde ekip lideri seçimi için AHP yönteminin kullanılması (Master’s thesis, İskenderun Technical University).",
    citation_tr:
      "Köleoğlu, N. (2025). Şirket içi projelerde ekip lideri seçimi için AHP yönteminin kullanılması (Yüksek Lisans Tezi, İskenderun Teknik Üniversitesi).",
    badges: [
      {
        label_en: "Supervisor",
        label_tr: "Danışman",
        value_en: "Yunus Eroğlu",
        value_tr: "Yunus Eroğlu",
      },
    ],
    focus_tags: ["AHP", "MCDM", "Leader Selection", "Decision Support"],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 12,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "thesis",
    category_en: "Theses",
    category_tr: "Tezler",
    citation_en:
      "Sarıoğlu, N. (2025). Bulgur kalite parametrelerinin proses sırasında yapay zekâ destekli tespiti için bir araç tasarımı (Master’s thesis, Gaziantep University).",
    citation_tr:
      "Sarıoğlu, N. (2025). Bulgur kalite parametrelerinin proses sırasında yapay zekâ destekli tespiti için bir araç tasarımı (Yüksek Lisans Tezi, Gaziantep Üniversitesi).",
    badges: [
      {
        label_en: "Supervisor",
        label_tr: "Danışman",
        value_en: "Fatih Balcı",
        value_tr: "Fatih Balcı",
      },
      {
        label_en: "Co-supervisor",
        label_tr: "Eş Danışman",
        value_en: "Yunus Eroğlu",
        value_tr: "Yunus Eroğlu",
      },
    ],
    focus_tags: [
      "Computer Vision",
      "Food Quality",
      "AI Inspection",
      "Image Processing",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 13,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2025,
    pub_type: "thesis",
    category_en: "Theses",
    category_tr: "Tezler",
    citation_en:
      "Atay, M. (2024). Navigating managerial challenges in the airline industry: Insights on fleet structuring (Doctoral dissertation, Gaziantep University).",
    citation_tr:
      "Atay, M. (2024). Navigating managerial challenges in the airline industry: Insights on fleet structuring (Doktora Tezi, Gaziantep Üniversitesi).",
    badges: [
      {
        label_en: "Supervisor",
        label_tr: "Danışman",
        value_en: "Serap Ulusam Seçkiner",
        value_tr: "Serap Ulusam Seçkiner",
      },
      {
        label_en: "Co-supervisor",
        label_tr: "Eş Danışman",
        value_en: "Yunus Eroğlu",
        value_tr: "Yunus Eroğlu",
      },
    ],
    focus_tags: [
      "Airline Industry",
      "Fleet Structuring",
      "Operations Research",
      "Strategic Analysis",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 14,
    is_published: true,
  },
  // 2023
  {
    anchor_id: "",
    year: 2023,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Eroğlu, Y. (2023). Text Mining Approach for Trend Tracking in Scientific Research: A Case Study on Forest Fire. Fire, 6(1), 33.",
    citation_tr:
      "Eroğlu, Y. (2023). Text Mining Approach for Trend Tracking in Scientific Research: A Case Study on Forest Fire. Fire, 6(1), 33.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Text Mining",
      "Trend Tracking",
      "Wildfire Research",
      "Scientific Analytics",
    ],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.3390/fire6010033",
        external: true,
      },
      {
        label_en: "MDPI",
        label_tr: "MDPI",
        href: "https://www.mdpi.com/2571-6255/6/1/33",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 15,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2023,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Atay, M., Eroğlu, Y., & Seçkiner, S. U. (2023). Domestic Flight Network Hub Location Problem under Traffic Disruption with Sustainability Provision. Case Studies on Transport Policy, 12, 101011.",
    citation_tr:
      "Atay, M., Eroğlu, Y., & Seçkiner, S. U. (2023). Domestic Flight Network Hub Location Problem under Traffic Disruption with Sustainability Provision. Case Studies on Transport Policy, 12, 101011.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Hub Location",
      "Network Design",
      "Disruption",
      "Sustainability",
    ],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.1016/j.cstp.2023.101011",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 16,
    is_published: true,
  },
  // 2022
  {
    anchor_id: "",
    year: 2022,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Atay, M., Eroğlu, Y., & Seçkiner, S. U. (2022). Does fleet standardization matter on profitability and financial policy response of airlines during COVID-19 pandemics in the U.S.? EURO Journal on Transportation and Logistics, 11, 100088.",
    citation_tr:
      "Atay, M., Eroğlu, Y., & Seçkiner, S. U. (2022). Does fleet standardization matter on profitability and financial policy response of airlines during COVID-19 pandemics in the U.S.? EURO Journal on Transportation and Logistics, 11, 100088.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Fleet Standardization",
      "COVID-19",
      "Airline Profitability",
      "Logistics",
    ],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.1016/j.ejtl.2022.100088",
        external: true,
      },
      {
        label_en: "ScienceDirect",
        label_tr: "ScienceDirect",
        href: "https://www.sciencedirect.com/science/article/pii/S2192437622000139",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 17,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2022,
    pub_type: "thesis",
    category_en: "Theses",
    category_tr: "Tezler",
    citation_en:
      "Kahraman, B. (2022). Modeling of artificial neural networks and image processing algorithms for food quality classification (Master’s thesis, Gaziantep University).",
    citation_tr:
      "Kahraman, B. (2022). Modeling of artificial neural networks and image processing algorithms for food quality classification (Yüksek Lisans Tezi, Gaziantep Üniversitesi).",
    badges: [
      {
        label_en: "Supervisor",
        label_tr: "Danışman",
        value_en: "Alptekin Durmuşoğlu",
        value_tr: "Alptekin Durmuşoğlu",
      },
      {
        label_en: "Co-supervisor",
        label_tr: "Eş Danışman",
        value_en: "Yunus Eroğlu",
        value_tr: "Yunus Eroğlu",
      },
    ],
    focus_tags: [
      "Neural Networks",
      "Image Processing",
      "Food Quality",
      "Classification",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 18,
    is_published: true,
  },
  // 2021
  {
    anchor_id: "",
    year: 2021,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Atay, M., Eroğlu, Y., & Ulusam Seçkiner, S. (2021). Investigation of Breaking Points in the Airline Industry with Airline Optimization Studies Through Text Mining Before the COVID-19 Pandemic. Transportation Research Record, 2675(5), 301–313.",
    citation_tr:
      "Atay, M., Eroğlu, Y., & Ulusam Seçkiner, S. (2021). Investigation of Breaking Points in the Airline Industry with Airline Optimization Studies Through Text Mining Before the COVID-19 Pandemic. Transportation Research Record, 2675(5), 301–313.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: [
      "Text Mining",
      "Airline Industry",
      "Optimization Studies",
      "Pre-COVID",
    ],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.1177/0361198120987238",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 19,
    is_published: true,
  },
  // 2020
  {
    anchor_id: "",
    year: 2020,
    pub_type: "journal",
    category_en: "Journal Articles",
    category_tr: "Dergi Makaleleri",
    citation_en:
      "Eroğlu, Y. (2020). Forecasting Models for COVID-19 Cases of Turkey Using Artificial Neural Networks and Deep Learning. Endüstri Mühendisliği, 31(3), 353–372.",
    citation_tr:
      "Eroğlu, Y. (2020). Forecasting Models for COVID-19 Cases of Turkey Using Artificial Neural Networks and Deep Learning. Endüstri Mühendisliği, 31(3), 353–372.",
    badges: [
      {
        label_en: "Type",
        label_tr: "Tür",
        value_en: "Journal",
        value_tr: "Dergi",
        emphasis: true,
      },
    ],
    focus_tags: ["Deep Learning", "ANN", "Forecasting", "COVID-19"],
    links: [
      {
        label_en: "DOI",
        label_tr: "DOI",
        href: "https://doi.org/10.46465/endustrimuhendisligi.771646",
        external: true,
      },
      {
        label_en: "DergiPark",
        label_tr: "DergiPark",
        href: "https://dergipark.org.tr/tr/pub/endustrimuhendisligi/article/771646",
        external: true,
      },
    ],
    note_en: "",
    note_tr: "",
    sort_order: 20,
    is_published: true,
  },
  {
    anchor_id: "",
    year: 2020,
    pub_type: "thesis",
    category_en: "Theses",
    category_tr: "Tezler",
    citation_en:
      "Atay, M. (2020). Designing domestic flight network depending aircraft type and hub locations in Turkey (Master’s thesis, Gaziantep University).",
    citation_tr:
      "Atay, M. (2020). Designing domestic flight network depending aircraft type and hub locations in Turkey (Yüksek Lisans Tezi, Gaziantep Üniversitesi).",
    badges: [
      {
        label_en: "Supervisor",
        label_tr: "Danışman",
        value_en: "Serap Ulusam Seçkiner",
        value_tr: "Serap Ulusam Seçkiner",
      },
      {
        label_en: "Co-supervisor",
        label_tr: "Eş Danışman",
        value_en: "Yunus Eroğlu",
        value_tr: "Yunus Eroğlu",
      },
    ],
    focus_tags: [
      "Network Design",
      "Hub Location",
      "Airline Planning",
      "Optimization",
    ],
    links: [],
    note_en: "",
    note_tr: "",
    sort_order: 21,
    is_published: true,
  },
];

export const SEED_PEOPLE: Array<Omit<PersonItem, "id">> = [
  {
    group_slug: "lead",
    name: "Yunus Eroğlu",
    display_name_en: "Assist. Prof. Dr. Yunus Eroğlu",
    display_name_tr: "Dr. Öğr. Üyesi Yunus Eroğlu",
    role_en: "Industrial Engineer",
    role_tr: "Endüstri Mühendisi",
    affiliation_en:
      "Gaziantep University, Engineering Faculty, Industrial Engineering Department (Vice Head), Gaziantep, Türkiye",
    affiliation_tr:
      "Gaziantep Üniversitesi, Mühendislik Fakültesi, Endüstri Mühendisliği Bölümü (Bölüm Bşk. Yrd.), Gaziantep, Türkiye",
    bio_en:
      "Founder of Origemus and an academic researcher working on game theory, optimization, artificial intelligence, and complex decision systems. His work integrates modelling, empirical evaluation, and applied analytics to address decision-making under uncertainty and strategic interaction.",
    bio_tr:
      "Origemus’un kurucusu; oyun teorisi, optimizasyon, yapay zekâ ve karmaşık karar sistemleri alanlarında çalışan akademik araştırmacıdır. Çalışmaları; belirsizlik altında karar verme ve stratejik etkileşim problemlerinde modelleme, ampirik değerlendirme ve uygulamalı analitiği bütünleştirir.",
    secondary_bio_en:
      "He develops research collaborations with universities, public institutions, and industry partners, and contributes to project-based decision-support studies.",
    secondary_bio_tr:
      "Üniversiteler, kamu kurumları ve özel sektörle proje temelli çalışmalar yürüterek, karar destek odaklı araştırma çıktılarının geliştirilmesine katkı sağlar.",
    keywords_en:
      "game theory · multi-agent systems · optimization · AI/ML · UAV coordination · portfolio & risk models · energy analytics · reinforcement learning",
    keywords_tr:
      "oyun teorisi · çoklu ajan sistemleri · optimizasyon · YZ/ML · UAV koordinasyonu · portföy ve risk modelleri · enerji analitiği · güçlendirmeli öğrenme",
    image_url: "/img/people/yunus-eroglu.jpg",
    links: [
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
        variant: "secondary",
      },
      {
        label_en: "Projects",
        label_tr: "Projeler",
        href: "/projects",
        variant: "secondary",
      },
      {
        label_en: "Contact",
        label_tr: "İletişim",
        href: "/contact",
        variant: "secondary",
      },
      {
        label_en: "ORCID",
        label_tr: "ORCID",
        href: "https://orcid.org/0000-0002-8354-6783",
        external: true,
        variant: "ghost",
      },
      {
        label_en: "Google Scholar",
        label_tr: "Google Akademik",
        href: "https://scholar.google.com/citations?hl=en&user=dGW011oAAAAJ",
        external: true,
        variant: "ghost",
      },
      {
        label_en: "University Profile",
        label_tr: "Üniversite Profili",
        href: "https://akbis.gantep.edu.tr/detay/?A_ID=46304_dr-ogr-uyesi_yunus-eroglu",
        external: true,
        variant: "ghost",
      },
      {
        label_en: "ResearchGate",
        label_tr: "ResearchGate",
        href: "https://www.researchgate.net/profile/Yunus-Eroglu",
        external: true,
        variant: "ghost",
      },
    ],
    sort_order: 1,
    is_published: true,
  },
  {
    group_slug: "collaborators",
    name: "Havva Abukan",
    display_name_en: "Havva Abukan",
    display_name_tr: "Havva Abukan",
    role_en:
      "Industrial Engineer · Assistant Project & Business Development Specialist",
    role_tr:
      "Endüstri Mühendisi · Proje ve İş Geliştirme Uzman Yardımcısı",
    affiliation_en: "Gaziantep OSB Teknokent, Gaziantep, Türkiye",
    affiliation_tr: "Gaziantep OSB Teknokent, Gaziantep, Türkiye",
    bio_en:
      "Industrial Engineer and currently pursuing an MSc in Industrial Engineering. Works at the intersection of project coordination, stakeholder communication, and commercialization-oriented support.",
    bio_tr:
      "Endüstri Mühendisidir ve hâlihazırda Endüstri Mühendisliği alanında yüksek lisans yapmaktadır. Proje koordinasyonu, paydaş iletişimi ve ticarileşme odaklı destek süreçlerinde çalışır.",
    secondary_bio_en: "",
    secondary_bio_tr: "",
    keywords_en:
      "project support · business development · industry–academia interface",
    keywords_tr: "proje desteği · iş geliştirme · üniversite–sanayi arayüzü",
    image_url: "/img/people/havva-abukan.jpg",
    links: [
      {
        label_en: "Projects",
        label_tr: "Projeler",
        href: "/projects",
        variant: "secondary",
      },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
        variant: "secondary",
      },
    ],
    sort_order: 2,
    is_published: true,
  },
  {
    group_slug: "collaborators",
    name: "Baki Ünal",
    display_name_en: "Assist. Prof. Dr. Baki Ünal",
    display_name_tr: "Dr. Öğr. Üyesi Baki Ünal",
    role_en: "Industrial Engineer",
    role_tr: "Endüstri Mühendisi",
    affiliation_en: "Iskenderun Technical University, Hatay, Türkiye",
    affiliation_tr: "İskenderun Teknik Üniversitesi, Hatay, Türkiye",
    bio_en:
      "Academic researcher focusing on applied artificial intelligence and machine learning, with an emphasis on data-driven modeling and decision-support systems.",
    bio_tr:
      "Uygulamalı yapay zekâ ve makine öğrenmesi alanlarında çalışan akademik araştırmacıdır. Çalışmaları; veri temelli modelleme ve karar destek sistemlerine odaklanır.",
    secondary_bio_en: "",
    secondary_bio_tr: "",
    keywords_en:
      "AI systems · applied machine learning · decision support",
    keywords_tr:
      "YZ sistemleri · uygulamalı makine öğrenmesi · karar destek",
    image_url: "/img/people/baki-unal.jpg",
    links: [
      {
        label_en: "Projects",
        label_tr: "Projeler",
        href: "/projects",
        variant: "secondary",
      },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
        variant: "secondary",
      },
      {
        label_en: "Google Scholar",
        label_tr: "Google Akademik",
        href: "https://scholar.google.com/citations?user=lbCf7TQAAAAJ&hl",
        external: true,
        variant: "ghost",
      },
    ],
    sort_order: 3,
    is_published: true,
  },
  {
    group_slug: "collaborators",
    name: "Project-based partners",
    display_name_en: "Project-based partners",
    display_name_tr: "Proje bazlı ortaklar",
    role_en: "Institutional & Industry Collaborations",
    role_tr: "Kurumsal ve Endüstriyel İşbirlikleri",
    affiliation_en: "Industry and institutional partners (project-based)",
    affiliation_tr: "Endüstri ve kurum ortakları (proje bazlı)",
    bio_en:
      "Industry and institutional partners (project-based). Graduate research collaborators across various institutions.",
    bio_tr:
      "Endüstri ve kurum ortakları (proje bazlı). Çeşitli kurumlardan lisansüstü araştırma işbirlikçileri.",
    secondary_bio_en: "",
    secondary_bio_tr: "",
    keywords_en: "applied research · joint projects · industry–academia",
    keywords_tr: "uygulamalı araştırma · ortak projeler · üniversite–sanayi",
    image_url: "",
    links: [
      {
        label_en: "Contact",
        label_tr: "İletişim",
        href: "/contact",
        variant: "secondary",
      },
    ],
    sort_order: 4,
    is_published: true,
  },
  {
    group_slug: "graduate",
    name: "N. Köleoğlu, MSc",
    display_name_en: "N. Köleoğlu, MSc",
    display_name_tr: "N. Köleoğlu, MSc",
    role_en: "Human Resources Specialist",
    role_tr: "İnsan Kaynakları Uzmanı",
    affiliation_en: "ASN Nonwovens, Gaziantep, Türkiye",
    affiliation_tr: "ASN Nonwovens, Gaziantep, Türkiye",
    bio_en:
      "Industrial Engineer with an MSc in Industrial Engineering. Research experience includes multi-criteria decision making and data-driven approaches for organizational decision processes.",
    bio_tr:
      "Endüstri Yüksek Mühendisidir. Araştırma çalışmaları; çok kriterli karar verme ve organizasyonel karar süreçleri için veri temelli yaklaşımlar üzerine odaklanır.",
    secondary_bio_en: "",
    secondary_bio_tr: "",
    keywords_en: "multi-criteria decision making · AHP · decision support",
    keywords_tr: "çok kriterli karar verme · AHP · karar destek",
    image_url: "/img/people/n-koleoglu.jpg",
    links: [
      {
        label_en: "Related projects",
        label_tr: "İlgili projeler",
        href: "/projects",
        variant: "secondary",
      },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
        variant: "secondary",
      },
    ],
    sort_order: 5,
    is_published: true,
  },
  {
    group_slug: "graduate",
    name: "N. Sarıoğlu, MSc",
    display_name_en: "N. Sarıoğlu, MSc",
    display_name_tr: "N. Sarıoğlu, MSc",
    role_en: "Specialist · Technology Transfer / Innovation Support",
    role_tr: "Uzman · Teknoloji Transferi / İnovasyon Desteği",
    affiliation_en:
      "TargeT TTO, Gaziantep University Technology Transfer Office, Türkiye",
    affiliation_tr:
      "TargeT TTO, Gaziantep Üniversitesi Teknoloji Transfer Ofisi, Türkiye",
    bio_en:
      "Computer Engineer with an MSc in P&D (Product Development). Research experience focuses on AI-assisted inspection, including computer vision and image processing for food quality assessment.",
    bio_tr:
      "Bilgisayar Mühendisidir ve Ür-Ge (Ürün Geliştirme) alanında yüksek lisans derecesine sahiptir. Araştırma deneyimi; gıda kalite değerlendirmesi için bilgisayarlı görü ve görüntü işleme dâhil YZ destekli denetim uygulamalarına odaklanır.",
    secondary_bio_en: "",
    secondary_bio_tr: "",
    keywords_en:
      "computer vision · image processing · AI inspection · food quality",
    keywords_tr:
      "bilgisayarlı görü · görüntü işleme · YZ denetimi · gıda kalitesi",
    image_url: "",
    links: [
      {
        label_en: "Related projects",
        label_tr: "İlgili projeler",
        href: "/projects",
        variant: "secondary",
      },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
        variant: "secondary",
      },
    ],
    sort_order: 6,
    is_published: true,
  },
  {
    group_slug: "graduate",
    name: "B. Kahraman, MSc",
    display_name_en: "B. Kahraman, MSc",
    display_name_tr: "B. Kahraman, MSc",
    role_en: "Food Engineer · R&D / Technology Development",
    role_tr: "Gıda Mühendisi · Ar-Ge / Teknoloji Geliştirme",
    affiliation_en: "Gaziantep Technopark, Gaziantep, Türkiye",
    affiliation_tr: "Gaziantep Teknopark, Gaziantep, Türkiye",
    bio_en:
      "Holds a BSc in Food Engineering and an MSc in Industrial Engineering. Research interests include artificial neural networks and image processing, particularly for food quality classification and inspection.",
    bio_tr:
      "Gıda Mühendisliği lisans mezunudur; Endüstri Mühendisliği alanında yüksek lisans yapmıştır. Çalışmaları; özellikle gıda kalite sınıflandırması ve denetimi için yapay sinir ağları ve görüntü işleme uygulamalarına odaklanır.",
    secondary_bio_en: "",
    secondary_bio_tr: "",
    keywords_en:
      "food quality · neural networks · image processing · applied AI",
    keywords_tr:
      "gıda kalitesi · yapay sinir ağları · görüntü işleme · uygulamalı YZ",
    image_url: "/img/people/b-kahraman.jpg",
    links: [
      {
        label_en: "Projects",
        label_tr: "Projeler",
        href: "/projects",
        variant: "secondary",
      },
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications",
        variant: "secondary",
      },
    ],
    sort_order: 7,
    is_published: true,
  },
];

export const SEED_TRAINING: Array<Omit<TrainingItem, "id" | "cover_image"> & { cover_image?: string }> = [
  {
    section_slug: "training",
    section_en: "Training Programs",
    section_tr: "Eğitim Programları",
    section_meta_en: "Portfolio",
    section_meta_tr: "Portföy",
    title_en: "Program structure",
    title_tr: "Program yapısı",
    description_en:
      "Trainings are delivered with a balanced structure: conceptual background, applied examples, and a clear modeling workflow. When appropriate, sessions include evaluation practices (metrics, validation, reporting) and reproducible templates.",
    description_tr:
      "Eğitimler; kavramsal arka plan, uygulamalı örnekler ve net bir modelleme iş akışı ile yürütülür. Uygun olduğunda performans değerlendirme (metrik, doğrulama, raporlama) ve tekrar üretilebilir şablonlar kullanılır.",
    bullets: [
      {
        en: "AI & Machine Learning (model selection, evaluation, interpretability)",
        tr: "YZ & Makine Öğrenmesi (model seçimi, değerlendirme, yorumlanabilirlik)",
      },
      {
        en: "Optimization & OR (modeling, constraints, heuristics/metaheuristics)",
        tr: "Optimizasyon & YA (modelleme, kısıtlar, sezgisel/meta-sezgisel yöntemler)",
      },
      {
        en: "Game theory for strategic decision systems",
        tr: "Stratejik karar sistemleri için oyun teorisi",
      },
    ],
    badges: [
      { label: "Format", value: "Workshop / Module", emphasis: true },
    ],
    tags: [
      "AI & ML",
      "Optimization",
      "Game Theory",
      "OR",
      "Model evaluation & reporting",
      "Forecasting & uncertainty",
      "Constraint modeling",
      "Multi-criteria decision making",
      "Simulation-based analysis",
    ],
    note_en:
      "The list above is representative and not exhaustive. Content can be adjusted to the audience, data access, and constraints.",
    note_tr:
      "Yukarıdaki liste örnek niteliğindedir ve sınırlayıcı değildir. İçerik; hedef kitle, veri erişimi ve kısıtlara göre uyarlanabilir.",
    sort_order: 1,
    is_published: true,
  },
  {
    section_slug: "training",
    section_en: "Training Programs",
    section_tr: "Eğitim Programları",
    section_meta_en: "Portfolio",
    section_meta_tr: "Portföy",
    title_en: "Training topics",
    title_tr: "Eğitim konuları",
    description_en:
      "The following topics can be delivered as standalone trainings or combined as a track.",
    description_tr:
      "Aşağıdaki konular bağımsız eğitim olarak veya iz (track) şeklinde birleştirilerek sunulabilir.",
    bullets: [
      {
        en: "UAV task allocation & multi-agent coordination",
        tr: "UAV görev atama & çok-etmenli koordinasyon",
      },
      {
        en: "Energy analytics & sustainability modeling",
        tr: "Enerji analitiği & sürdürülebilirlik modelleme",
      },
      {
        en: "E-commerce strategy & RL-based decision models",
        tr: "E-ticaret stratejisi & RL tabanlı karar modelleri",
      },
      {
        en: "Data-driven policy design & public decision systems",
        tr: "Veri odaklı politika tasarımı & kamu karar sistemleri",
      },
      {
        en: "Decision support templates (reporting, scenario libraries)",
        tr: "Karar destek şablonları (raporlama, senaryo kütüphaneleri)",
      },
    ],
    badges: [{ label: "Scope", value: "Technical / Applied" }],
    tags: [
      "Optimization in logistics",
      "Energy system planning",
      "Multi-agent coordination",
      "Strategic learning (RL)",
      "Decision analytics",
    ],
    note_en:
      "The list above is representative and not exhaustive. A concrete outline is prepared after a short scope discussion.",
    note_tr:
      "Yukarıdaki liste örnek niteliğindedir ve sınırlayıcı değildir. Kısa bir kapsam görüşmesi sonrası somut bir içerik taslağı hazırlanır.",
    sort_order: 2,
    is_published: true,
  },
  {
    section_slug: "workshops",
    section_en: "Corporate Workshops",
    section_tr: "Kurumsal Atölyeler",
    section_meta_en: "Applied sessions",
    section_meta_tr: "Uygulamalı oturumlar",
    title_en: "Purpose",
    title_tr: "Amaç",
    description_en:
      "Workshops support teams who need a shared analytical framework and a practical workflow. Emphasis is on explicit assumptions, measurable outputs, and decision-ready summaries.",
    description_tr:
      "Atölyeler; ekiplerin ortak bir analitik çerçeve ve uygulanabilir bir iş akışı oluşturmasına yöneliktir. Vurgu; açık varsayımlar, ölçülebilir çıktılar ve karar verilebilir özetler üzerinedir.",
    bullets: [
      {
        en: "Problem definition and KPI alignment",
        tr: "Problem tanımı ve KPI uyumu",
      },
      {
        en: "Feasibility checks (data and constraints)",
        tr: "Yapılabilirlik kontrolü (veri ve kısıtlar)",
      },
      {
        en: "Model outline and evaluation plan",
        tr: "Model taslağı ve değerlendirme planı",
      },
    ],
    badges: [
      { label: "Output", value: "Playbook / Prototype", emphasis: true },
    ],
    tags: [
      "KPI design",
      "Scenario building",
      "Sensitivity analysis",
      "Decision dashboards",
      "Model risk review",
    ],
    note_en: "The topics are representative and can be expanded based on scope.",
    note_tr:
      "Konular örnek niteliğindedir; kapsam doğrultusunda genişletilebilir.",
    sort_order: 3,
    is_published: true,
  },
  {
    section_slug: "workshops",
    section_en: "Corporate Workshops",
    section_tr: "Kurumsal Atölyeler",
    section_meta_en: "Applied sessions",
    section_meta_tr: "Uygulamalı oturumlar",
    title_en: "Example workshop themes",
    title_tr: "Örnek atölye temaları",
    description_en: "",
    description_tr: "",
    bullets: [
      {
        en: "Optimization for operational planning (capacity, routing, scheduling)",
        tr: "Operasyon planlama için optimizasyon (kapasite, rota, çizelgeleme)",
      },
      {
        en: "Strategic decision systems (game-theoretic reasoning, scenario analysis)",
        tr: "Stratejik karar sistemleri (oyun teorisi, senaryo analizi)",
      },
      {
        en: "AI model evaluation and error analysis for decision use",
        tr: "Karar kullanımına dönük YZ değerlendirme ve hata analizi",
      },
      {
        en: "Autonomous/multi-agent coordination problem framing",
        tr: "Otonom/çok-etmenli koordinasyon problem çerçevesi",
      },
    ],
    badges: [],
    tags: [
      "Data readiness review",
      "Constraint mapping",
      "Baseline vs improved comparison",
      "Validation checklist",
      "Reporting format",
    ],
    note_en: "The topics are representative and not exhaustive.",
    note_tr: "Konular örnek niteliğindedir ve sınırlayıcı değildir.",
    sort_order: 4,
    is_published: true,
  },
  {
    section_slug: "consulting",
    section_en: "Consulting Services",
    section_tr: "Danışmanlık Hizmetleri",
    section_meta_en: "Scope-based",
    section_meta_tr: "Kapsama göre",
    title_en: "Service scope",
    title_tr: "Hizmet kapsamı",
    description_en:
      "Consulting is provided for organizations that need analytical support, model development, or decision system design. Engagement can be structured as a defined project or as periodic advisory support.",
    description_tr:
      "Danışmanlık; analitik destek, model geliştirme veya karar sistemi tasarımı ihtiyacı olan kurumlara yöneliktir. Çalışma; tanımlı proje veya periyodik danışmanlık desteği şeklinde yapılandırılabilir.",
    bullets: [],
    badges: [{ label: "Mode", value: "Project / Advisory", emphasis: true }],
    tags: [
      "Modeling",
      "Simulation",
      "Optimization",
      "Decision Support",
      "Feasibility & baseline analysis",
      "Model design review",
      "Algorithm selection",
      "Validation & stress tests",
      "Decision-ready reporting",
    ],
    note_en:
      "The topics are representative and can be extended based on needs.",
    note_tr: "Konular örnek niteliğindedir; ihtiyaçlara göre genişletilebilir.",
    sort_order: 5,
    is_published: true,
  },
  {
    section_slug: "consulting",
    section_en: "Consulting Services",
    section_tr: "Danışmanlık Hizmetleri",
    section_meta_en: "Scope-based",
    section_meta_tr: "Kapsama göre",
    title_en: "Focus areas",
    title_tr: "Odak alanları",
    description_en: "",
    description_tr: "",
    bullets: [
      {
        en: "Operational and strategic optimization",
        tr: "Operasyonel ve stratejik optimizasyon",
      },
      {
        en: "Game-theoretic strategy design",
        tr: "Oyun teorisi tabanlı strateji tasarımı",
      },
      {
        en: "AI-based forecasting and predictive analytics",
        tr: "YZ tabanlı tahminleme ve kestirimsel analitik",
      },
      {
        en: "Autonomous multi-agent system modeling",
        tr: "Otonom çok-etmenli sistem modelleme",
      },
      {
        en: "Supply chain & logistics optimization",
        tr: "Tedarik zinciri & lojistik optimizasyonu",
      },
      {
        en: "Energy planning, renewables, sustainability modelling",
        tr: "Enerji planlama, yenilenebilirler, sürdürülebilirlik modelleme",
      },
      {
        en: "E-commerce analytics and competitive dynamics",
        tr: "E-ticaret analitiği ve rekabet dinamikleri",
      },
      {
        en: "Custom algorithms, simulation, and model development",
        tr: "Kuruma özel algoritma, simülasyon ve model geliştirme",
      },
    ],
    badges: [],
    tags: [
      "Portfolio optimization",
      "Risk (VaR / CVaR)",
      "Coalition / Shapley analysis",
      "Resource allocation",
      "Policy & impact evaluation",
    ],
    note_en:
      "The list above is representative and not exhaustive. The scope is defined jointly based on objectives and feasibility.",
    note_tr:
      "Yukarıdaki liste örnek niteliğindedir ve sınırlayıcı değildir. Kapsam, hedefler ve yapılabilirlik doğrultusunda birlikte netleştirilir.",
    sort_order: 6,
    is_published: true,
  },
  {
    section_slug: "partnerships",
    section_en: "Tailored Programs & Partnerships",
    section_tr: "Kuruma Özel Programlar & İşbirlikleri",
    section_meta_en: "Institution-specific",
    section_meta_tr: "Kurum odaklı",
    title_en: "Approach",
    title_tr: "Yaklaşım",
    description_en:
      "Institution-specific programs can combine training, applied modeling, and evaluation. The final structure is set based on scope, timeline, data access, and confidentiality requirements.",
    description_tr:
      "Kuruma özel programlar; eğitim, uygulamalı modelleme ve değerlendirme bileşenlerini birleştirebilir. Nihai yapı; kapsam, zaman planı, veri erişimi ve gizlilik gereksinimlerine göre belirlenir.",
    bullets: [],
    badges: [
      { label: "Basis", value: "Scope / Timeline / Data / Confidentiality" },
    ],
    tags: [],
    note_en: "",
    note_tr: "",
    sort_order: 7,
    is_published: true,
  },
  {
    section_slug: "partnerships",
    section_en: "Tailored Programs & Partnerships",
    section_tr: "Kuruma Özel Programlar & İşbirlikleri",
    section_meta_en: "Institution-specific",
    section_meta_tr: "Kurum odaklı",
    title_en: "Typical deliverables",
    title_tr: "Tipik çıktılar",
    description_en: "",
    description_tr: "",
    bullets: [
      {
        en: "Program outline and measurable learning objectives",
        tr: "Program taslağı ve ölçülebilir öğrenme hedefleri",
      },
      {
        en: "Model prototypes and evaluation reports",
        tr: "Model prototipleri ve değerlendirme raporları",
      },
      {
        en: "Scenario library and decision-ready summaries",
        tr: "Senaryo kütüphanesi ve karar verilebilir özetler",
      },
      {
        en: "Documentation suitable for internal transfer",
        tr: "Kurum içi devre uygun dokümantasyon",
      },
    ],
    badges: [],
    tags: [
      "Model handover",
      "Reproducible workflows",
      "Performance tracking",
      "Governance",
      "Documentation",
    ],
    note_en:
      "The deliverables are representative and can be adapted based on institutional needs.",
    note_tr:
      "Çıktılar örnek niteliğindedir; kurumsal ihtiyaca göre uyarlanabilir.",
    sort_order: 8,
    is_published: true,
  },
];

export const SEED_HIGHLIGHTS: Array<Omit<HighlightItem, "id" | "cover_image"> & { cover_image?: string }> = [
  {
    section_slug: "recent",
    category: "output",
    year: 2025,
    date_iso: "2025-12-31",
    date_display: "Dec 2025 • Current Studies in Industrial Engineering I",
    title_en: "Book Chapter: Interactive Experience in B2C E-Commerce (Türkiye)",
    title_tr: "Kitap Bölümü: B2C E-Ticarette Etkileşimli Deneyim (Türkiye)",
    summary_en:
      "Chapter V examines how interactive experience (brand + peer interactions) shapes cognitive, emotional, and conative engagement, grounded in the Stimulus–Organism–Response (SOR) framework, with evidence from Türkiye.",
    summary_tr:
      "Bölüm V; etkileşimli deneyimin (marka + tüketici etkileşimleri) bilişsel, duygusal ve davranışsal (conative) katılımı nasıl etkilediğini, Uyarıcı–Organizma–Tepki (SOR) çerçevesiyle ve Türkiye bağlamında ele alır.",
    authors: "",
    tags: ["Book Chapter", "B2C E-Commerce", "SOR Framework"],
    links: [
      {
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: "/publications#y2025",
      },
      {
        label_en: "Book DOI",
        label_tr: "Kitap DOI",
        href: "https://doi.org/10.5281/zenodo.18109130",
        external: true,
      },
    ],
    is_featured: true,
    sort_order: 1,
    is_published: true,
  },
  {
    section_slug: "recent",
    category: "event",
    year: 2025,
    date_iso: "2025-12-21",
    date_display: "2025-12-21 · Italy",
    title_en:
      "Conference Presentation: Game Theory and AI-Enhanced Portfolio Optimization",
    title_tr:
      "Konferans Sunumu: Oyun Teorisi ve Yapay Zekâ Destekli Portföy Optimizasyonu",
    summary_en:
      "Our study titled “Comparison of Portfolio Performance Using Game Theory and AI-Enhanced Markowitz Approach for the Individual Pension System” was presented as an oral and technical presentation at the 4th International Colosseum Scientific Researches and Innovation Congress.",
    summary_tr:
      "“Bireysel Emeklilik Sistemi İçin Oyun Teorisi ve Yapay Zekâ Destekli Markowitz Yaklaşımı ile Portföy Performansının Karşılaştırılması” başlıklı çalışmamız, 4. International Colosseum Scientific Researches and Innovation Congress’te sözlü ve teknik sunum olarak sunulmuştur.",
    authors: "İsmail Dereli · Yunus Eroğlu",
    tags: ["Game Theory", "AI", "Portfolio Optimization", "BES"],
    links: [
      {
        label_en: "View publication",
        label_tr: "Yayına git",
        href: "/publications",
      },
    ],
    is_featured: false,
    sort_order: 2,
    is_published: true,
  },
  {
    section_slug: "recent",
    category: "event",
    year: 2025,
    date_iso: "2025-11-25",
    date_display: "2025-11-25 · Rome, Italy",
    title_en:
      "Conference Presentation (ITECX’25): Logistics Optimization in Smart Cities",
    title_tr:
      "Konferans Sunumu (ITECX’25): Akıllı Şehirlerde Lojistik Optimizasyonu",
    summary_en:
      "Our paper “Logistics Optimization in Smart Cities: Improving E-Commerce Delivery” was presented at ITECX’25 (Rome, Italy, 21–25 November 2025). The study focuses on route optimization for e-commerce deliveries under smart-city constraints.",
    summary_tr:
      "“Logistics Optimization in Smart Cities: Improving E-Commerce Delivery” başlıklı çalışmamız, ITECX’25 kapsamında (Roma, İtalya, 21–25 Kasım 2025) sunulmuştur. Çalışma, akıllı şehir kısıtları altında e-ticaret teslimatları için rota optimizasyonuna odaklanır.",
    authors: "Gizem Şahin · Yunus Eroğlu",
    tags: [
      "Smart Cities",
      "E-Commerce Logistics",
      "Route Optimization",
      "TSP",
    ],
    links: [
      {
        label_en: "View publication",
        label_tr: "Yayına git",
        href: "/publications#pub-itecx25",
      },
    ],
    is_featured: false,
    sort_order: 3,
    is_published: true,
  },
  {
    section_slug: "recent",
    category: "announcement",
    year: 2025,
    date_iso: "2025-10-15",
    date_display: "2025",
    title_en: "Editorial Role – Harran University Journal of Engineering",
    title_tr: "Editörlük Görevi – Harran University Journal of Engineering",
    summary_en:
      "Origemus founder Assist. Prof. Dr. Yunus Eroğlu undertook an editorial role for the Harran University Journal of Engineering (2025, Volume 10, Issue 4). The role included peer-review coordination, academic quality control, and publication management.",
    summary_tr:
      "Origemus kurucusu Dr. Öğr. Üyesi Yunus Eroğlu, Harran University Journal of Engineering dergisinin 2025 yılı Cilt 10, Sayı 4 sayısında editörlük görevini üstlenmiştir. Bu görev; hakemlik süreçlerinin koordinasyonu, akademik kalite değerlendirmesi ve yayın sürecinin yönetimini kapsamaktadır.",
    authors: "",
    tags: ["Editorial Service", "Academic Publishing"],
    links: [
      {
        label_en: "Journal issue",
        label_tr: "Dergi sayfası",
        href: "https://dergipark.org.tr/en/pub/humder/issue/100135",
        external: true,
      },
    ],
    is_featured: false,
    sort_order: 4,
    is_published: true,
  },
  {
    section_slug: "announcements",
    category: "announcement",
    year: 2024,
    date_iso: "2024-06-01",
    date_display: "2024",
    title_en: "Publications updated (2020+)",
    title_tr: "Yayınlar güncellendi (2020+)",
    summary_en:
      "Publication records were revised with categories including theses, conferences, books, and chapters.",
    summary_tr:
      "Yayın kayıtları; tezler, konferanslar, kitaplar ve kitap bölümleri kategorileriyle güncellendi.",
    authors: "",
    tags: ["Publications", "Thesis", "Conference"],
    links: [
      {
        label_en: "Open publications",
        label_tr: "Yayınları aç",
        href: "/publications",
      },
    ],
    is_featured: false,
    sort_order: 5,
    is_published: true,
  },
  {
    section_slug: "calls",
    category: "call",
    year: 2026,
    date_iso: "2026-01-01",
    date_display: "2026",
    title_en: "Call for Collaboration – 2026",
    title_tr: "2026 İşbirliği Çağrısı",
    summary_en:
      "During 2026, we are open to research collaboration, joint projects, and training/consulting partnerships focused on game theory, AI, and optimization.",
    summary_tr:
      "2026 boyunca; oyun teorisi, yapay zekâ ve optimizasyon odağında ortak araştırma, proje geliştirme ve eğitim/danışmanlık işbirliklerine açığız.",
    authors: "",
    tags: ["Collaboration", "Research", "Training"],
    links: [
      {
        label_en: "Contact",
        label_tr: "İletişime geç",
        href: "/contact",
      },
    ],
    is_featured: false,
    sort_order: 6,
    is_published: true,
  },
  {
    section_slug: "events",
    category: "event",
    year: 2025,
    date_iso: "",
    date_display: "2025-XX-XX",
    title_en: "Workshop / seminar",
    title_tr: "Atölye / seminer",
    summary_en: "Events will be announced",
    summary_tr: "Etkinlikler duyurulacaktır",
    authors: "",
    tags: ["Seminar", "Workshop"],
    links: [],
    is_featured: false,
    sort_order: 7,
    is_published: true,
  },
  {
    section_slug: "media",
    category: "media",
    year: 2024,
    date_iso: "",
    date_display: "2024",
    title_en: "Media item",
    title_tr: "Medya kaydı",
    summary_en: "Resources are under construction",
    summary_tr: "Kaynaklar hazırlanmaktadır",
    authors: "",
    tags: ["Media", "Outreach"],
    links: [],
    is_featured: false,
    sort_order: 8,
    is_published: true,
  },
];
