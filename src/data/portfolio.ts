export interface NavItem {
  label: string;
  href: string;
}

export interface AboutMetric {
  id: string;
  value: number;
  suffix?: string;
  label: string;
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  frameless?: boolean;
  fit?: 'cover' | 'contain';
  stageBackground?: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  category: string;
  subtitle: string;
  editorialHeadline: string;
  role: string;
  verificationStat: string;
  year: string;
  metricValue: string;
  metricLabel: string;
  highlight: string;
  summary: string;
  overview: string;
  boldOverview: string;
  challenge: string[];
  approach: string[];
  deliverablesSummary: string;
  deliverables: string[];
  outcome: string[];
  finalThoughts: string[];
  stack: string[];
  github: string;
  secondaryGithub?: { label: string; url: string };
  liveDemo?: string;
  previewLayout: 'desktop' | 'mobile-trio' | 'hybrid-iot';
  framelessStage?: boolean;
  screenshots: ProjectScreenshot[];
  architectureHighlights: string[];
  verificationNotes: string[];
}

export interface ExperienceTimelinePhase {
  id: string;
  stepLabel: string;
  timeframe: string;
  tocTitle: string;
  heading: string;
  roleSnapshot: string;
  focusArea: string;
  summary: string;
  highlights: string[];
  media: ProjectScreenshot;
}

export interface ExperienceLeadershipPillar {
  label: string;
  title: string;
  detail: string;
}

export interface ExperienceAchievementItem {
  id: string;
  indexLabel: string;
  kind:
    | 'Leadership & Portals'
    | 'Platform Delivery'
    | 'Leadership & Events'
    | '1st Place Wins'
    | 'Hackathon Podiums'
    | 'Published Patent';
  title: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  highlightMetric: string;
  summary: string;
  heroHeadline: string;
  heroLead: string;
  deliverables: string[];
  previewImage: ProjectScreenshot;
  timelinePhases: ExperienceTimelinePhase[];
  leadershipPillars: ExperienceLeadershipPillar[];
  links?: { label: string; url: string }[];
}

export type SkillCategoryId =
  | 'languages'
  | 'backend'
  | 'ai-ml'
  | 'frontend'
  | 'data-devops'
  | 'security-iot';

export interface SkillGroup {
  id: SkillCategoryId;
  indexLabel: string;
  category: string;
  posterTitle: string;
  posterThesis: string;
  posterAccentTag: string;
  posterTone: 'obsidian' | 'crimson';
  posterImage: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  featuredItems: readonly string[];
  items: readonly string[];
}

export type FooterChannelIconId =
  | 'github'
  | 'linkedin'
  | 'globe'
  | 'mail'
  | 'phone'
  | 'download';

export interface FooterLinkItem {
  label: string;
  meta?: string;
  to?: string;
  href?: string;
  external?: boolean;
  icon?: FooterChannelIconId;
}

export interface FooterColumn {
  id: 'explore' | 'connect';
  heading: string;
  mobileLabel: string;
  items: FooterLinkItem[];
}

export interface FooterConfig {
  headlineLines: readonly [string, string];
  lede: string;
  availabilityLabel: string;
  cardTaglineLines: readonly [string, string];
  cardProofLine: string;
  columns: FooterColumn[];
  locationMeta: string;
  copyright: string;
}

export type GalleryCategory = 'Hackathons' | 'Leadership' | 'Patent & IoT' | 'Systems';

export interface GalleryItem {
  id: string;
  indexLabel: string;
  title: string;
  eventContext: string;
  category: GalleryCategory;
  year: string;
  caption: string;
  detailRoute: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  tint: readonly [string, string, string, string];
}

export interface GalleryConfig {
  phrase: string;
  items: GalleryItem[];
}

export const PORTFOLIO = {
  brandMark: 'Venkata Sai.',
  depthWordmark: 'VENKAT',
  displayWordmark: 'VENKATA SAI',
  fullName: 'Ponaka Venkata Sai',
  yearStamp: '©2026',
  manifestoLines: [
    'FULL-STACK DEVELOPER',
    'BUILDING AI INTEGRATIONS,',
    'SECURITY APPLICATIONS, AND',
    'EMBEDDED IOT SYSTEMS.',
  ],
  letsTalkCard: {
    eyebrow: "Let's Talk",
    name: 'Ponaka Venkata Sai',
    subtitle: 'Full-Stack · AI · Security & IoT',
    href: '/contact',
  },
  navCta: {
    label: 'Contact',
    href: '/contact',
  },
  resume: {
    label: 'Download Resume',
    href: '/resume/Ponaka-Venkata-Sai-Resume.pdf',
    fileName: 'Ponaka-Venkata-Sai-Resume.pdf',
  },
  contact: {
    email: 'p.venkatasai07@gmail.com',
    mailto: 'mailto:p.venkatasai07@gmail.com',
    phone: '+91 7416186789',
    tel: 'tel:+917416186789',
    location: 'Nellore, Andhra Pradesh, India',
    availability:
      'Open to Software Engineering, Backend, Applied AI/LLM, Full-Stack, Embedded IoT & Cyber Security Internships (Remote or Hybrid across India)',
    github: 'https://github.com/Venkatasai6789',
    githubHandle: '@Venkatasai6789',
    linkedin: 'https://linkedin.com/in/ponaka-venkata-sai',
  },
  navItems: [
    { label: 'About', href: '#about' },
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'Skills', href: '#skills' },
    { label: 'Gallery', href: '#gallery' },
  ] satisfies NavItem[],
  aboutSummary:
    'Cyber Security undergraduate engineering resilient backends, guarded LLM agents, full-stack platforms, mobile security suites, and embedded IoT systems — built to ship cleanly from prototype to production.',
  aboutMetrics: [
    { id: 'builds', value: 55, suffix: '+', label: 'Projects Built' },
    { id: 'hackathons', value: 5, suffix: '+', label: 'Hackathon Wins' },
    { id: 'contributions', value: 968, suffix: '+', label: 'GitHub Contributions' },
  ] satisfies AboutMetric[],
  featuredProjects: [
    {
      id: 'incident-response',
      title: 'Incident Response AI',
      category: 'Applied AI · SRE',
      subtitle: 'Aurora SRE — autonomous alert triage & guarded remediation platform',
      editorialHeadline: 'Autonomous SRE alert triage and guarded remediation',
      role: 'AI & Backend Systems Developer',
      verificationStat: '84 pytest tests',
      year: '2026',
      metricValue: '84',
      metricLabel: 'pytest chaos, API & security tests',
      highlight: '22 FastAPI routes · 84 pytest chaos & security tests',
      summary:
        'Ingests Prometheus, Grafana, and Datadog alerts with SHA-256 deduplication, Gemini 2.5 Flash remediation planning, pgvector HNSW runbook RAG, and Telegram plus signed email 2FA gates.',
      overview:
        'Aurora SRE is an autonomous Site Reliability Engineering pipeline built across a 22-route FastAPI and WebSocket backend and a dual-theme React 19 operator console. Inbound alerts are fingerprinted with SHA-256, matched against 768-dimension pgvector HNSW runbook embeddings, triaged by Gemini 2.5 Flash under deterministic regex and subshell-injection guardrails, and gated behind interactive Telegram and HMAC-SHA256 email approvals before verified recovery and Markdown RCA archival.',
      boldOverview:
        'Aurora SRE pairs a 22-route FastAPI and WebSocket backend with a dual-theme React 19 console to fingerprint alerts, retrieve pgvector HNSW runbooks, and gate AI remediation behind deterministic policies and 2FA approvals.',
      challenge: [
        'Alerts from Prometheus Alertmanager, Grafana, and Datadog flood incident queues with duplicate noise, slow manual SOP runbook lookups, and high blast-radius risk whenever automated recovery touches live infrastructure.',
        'Introducing LLM-driven triage meant defending against adversarial prompt and command-substitution injections inside raw alert payloads, chained shell commands, and unapproved destructive mutations during production outages.',
      ],
      approach: [
        'Built an ingestion pipeline that normalizes multi-source webhooks and fingerprints alerts with SHA-256 deduplication before querying 768-dimension Gemini embeddings over PostgreSQL pgvector HNSW cosine indexing.',
        'Paired Gemini 2.5 Flash root-cause planning with a deterministic SafetyGuard (compound-command splitting, allowlist/blocklist regex rules, command-substitution blocking, and write budgets) plus dual human-in-the-loop Telegram 2FA and HMAC-SHA256 signed email approval gates.',
      ],
      deliverablesSummary:
        'End-to-end autonomous incident triage backend, deterministic policy engine, and dual-theme Aurora SRE operator console across two synced repositories:',
      deliverables: [
        '22-route FastAPI REST, webhook & WebSocket API',
        'SHA-256 alert fingerprinting & 5-scenario Chaos Lab',
        '768-dim PostgreSQL + pgvector HNSW SOP retrieval',
        'Compound-command SafetyGuard & write-budget engine',
        'Telegram 2FA bot gate & HMAC-SHA256 email approvals',
        'Dual-theme React 19 service mesh, MTTR & RCA console',
      ],
      outcome: [
        'Validated across 84 collected pytest tests spanning 10 suites: chaos stress harnesses, API v1 edge cases, prompt-injection defense, SMTP email dispatch, and end-to-end recovery verification.',
        'Shipped with a live Vercel operator dashboard and Supabase audit persistence featuring interactive service-mesh topology, 6-stage remediation steppers, SLO/MTTR charts, and automated Markdown RCA post-mortems.',
      ],
      finalThoughts: [
        'Autonomous operational tooling only earns production trust when deterministic constraints sit ahead of model execution — combining pgvector SOP retrieval, strict shell sanitization, and explicit 2FA operator gates keeps recovery fast without sacrificing control.',
      ],
      stack: ['Python', 'FastAPI', 'pgvector', 'Gemini 2.5', 'React 19', 'WebSockets'],
      github: 'https://github.com/Venkatasai6789/Ai_Driven_Incident_Response',
      secondaryGithub: {
        label: 'Frontend Repo',
        url: 'https://github.com/Venkatasai6789/Ai_driven_frontend',
      },
      liveDemo: 'https://ai-driven-incident-response.vercel.app',
      previewLayout: 'desktop',
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/aurora-sre-hero.png',
          alt: 'Aurora SRE Autonomous Incident Response platform displaying distributed service mesh topology and live Telegram 2FA approval gate',
          width: 1448,
          height: 1086,
          caption: 'Aurora SRE autonomous incident engine: live service mesh topology paired with Telegram 2FA approval',
          frameless: true,
        },
        {
          src: '/assets/projects/aurora-sre-observability.png',
          alt: 'Aurora SRE dual-theme Day and Night Observability views showing Light and Dark adaptive UI token parity',
          width: 1448,
          height: 1086,
          caption: 'Day and Night observability console with adaptive Light and Dark token parity across viewports',
          frameless: true,
        },
        {
          src: '/assets/projects/aurora-sre-recovery.png',
          alt: 'Aurora SRE Zero-Blast-Radius Engine displaying sub-2s AI triage, 6-stage remediation pipeline, and 1.4s MTTR SLO analytics',
          width: 1448,
          height: 1086,
          caption: 'Zero-blast-radius 6-stage remediation pipeline with pgvector SOP matching and MTTR telemetry',
          frameless: true,
        },
        {
          src: '/assets/projects/aurora-sre-guardrail.png',
          alt: 'Aurora SRE human-in-the-loop Telegram 2FA guardrail displaying Approve and Execute controls and container execution receipt',
          width: 1448,
          height: 1086,
          caption: 'Human-in-the-loop Telegram 2FA approval gate with audited terminal execution receipts',
          frameless: true,
        },
        {
          src: '/assets/projects/aurora-sre-postmortem.png',
          alt: 'Aurora SRE one-click HMAC-SHA256 email remediation alert and resolved Supabase RCA post-mortem dossier',
          width: 1448,
          height: 1086,
          caption: 'One-click signed email remediation dispatch and automated Supabase RCA post-mortem archival',
          frameless: true,
        },
      ],
      architectureHighlights: [
        'Multi-source alert ingestion (Prometheus, Grafana, Datadog) with SHA-256 deduplication and n8n automation workflows.',
        'Semantic SOP retrieval via 768-dim PostgreSQL + pgvector HNSW indexing paired with Gemini 2.5 Flash triage and RCA generation.',
        'Deterministic SafetyGuard regex allowlist/blocklist, command-substitution blocking, write budgets, and Telegram + HMAC email 2FA gates.',
      ],
      verificationNotes: [
        '84 pytest tests across 10 suites spanning chaos fault injection, API v1 edge cases, injection defense, and SMTP/Telegram approvals.',
        'Live React 19 operator dashboard hosted at ai-driven-incident-response.vercel.app.',
      ],
    },
    {
      id: 'aprixia',
      title: 'Aprixia',
      category: 'Clinical ML · IoT',
      subtitle: 'Speech disorder screening & ESP32 acoustic suite',
      editorialHeadline: 'Privacy-local speech screening with ESP32 acoustics',
      role: 'ML, Backend & Embedded IoT Developer',
      verificationStat: '94.48% LOSO accuracy',
      year: '2026',
      metricValue: '94.48%',
      metricLabel: 'LOSO balanced accuracy',
      highlight: '94.48% LOSO balanced accuracy · 86 backend tests',
      summary:
        'Privacy-local clinical screening platform fusing 88 openSMILE acoustic features and 768-dim HuBERT embeddings with a 30+ endpoint FastAPI API, React dashboard, and ESP32 I2S mic.',
      overview:
        'Aprixia bridges calibrated hardware speech capture and transformer acoustic representation learning for Childhood Apraxia of Speech screening. An ESP32 + INMP441 I2S MEMS microphone captures 16 kHz mono PCM speech locally, feeding an 856-dimension feature pipeline (openSMILE eGeMAPSv02 + HuBERT layer-9 embeddings) exposed over 30+ FastAPI endpoints to a clinical React 19 dashboard.',
      boldOverview:
        'Aprixia bridges calibrated ESP32 hardware voice capture and transformer acoustic representation learning to deliver Childhood Apraxia of Speech screening completely offline on clinical premises.',
      challenge: [
        'Pediatric speech disorder screening relies on sensitive voice recordings that cannot safely leave clinical premises for cloud inference, while consumer microphones introduce inconsistent gain and room artifacts.',
        'Identifying Childhood Apraxia of Speech accurately required combining prosodic, articulatory, and temporal acoustic biomarkers across unseen speakers without overfitting.',
      ],
      approach: [
        'Engineered an ESP32 + INMP441 I2S MEMS microphone node streaming calibrated 16 kHz mono PCM WAV over local Wi-Fi REST APIs directly into an air-gapped FastAPI and SQLAlchemy backend.',
        'Fused 88 openSMILE eGeMAPSv02 acoustic descriptors with 768-dimension HuBERT layer-9 embeddings into a calibrated 856-dimension Logistic Regression pipeline exposed to a React 19 clinical dashboard.',
      ],
      deliverablesSummary:
        'A vertically integrated clinical ML stack spanning custom embedded firmware, multimodal acoustic inference, and therapist analytics:',
      deliverables: [
        'ESP32 + INMP441 I2S 16 kHz PCM capture firmware',
        '856-dim openSMILE + HuBERT layer-9 feature pipeline',
        'Calibrated Logistic Regression CAS risk classifier',
        '30+ FastAPI & SQLAlchemy clinical endpoints',
        'React 19 3-domain radar & audio waveform lab',
        '100% air-gapped local inference execution',
      ],
      outcome: [
        'Achieved 94.48% leave-one-speaker-out (LOSO) cross-validation balanced accuracy across clinical voice assessments.',
        'Backed by 86 backend unit, integration, and contract tests alongside 18 ML parity checks and 10 Playwright end-to-end scenarios.',
      ],
      finalThoughts: [
        'Controlling the capture chain from I2S MEMS hardware all the way to layer-9 speech embeddings proved essential — reliable clinical AI begins with deterministic signal acquisition and privacy-preserving design.',
      ],
      stack: ['Python', 'PyTorch', 'HuBERT', 'FastAPI', 'React 19', 'ESP32 C++'],
      github: 'https://github.com/Venkatasai6789/Apraxia',
      previewLayout: 'desktop',
      screenshots: [
        {
          src: '/assets/projects/aprixia-dashboard.png',
          alt: 'Aprixia clinical overview dashboard displaying assessment metrics and recent patient evaluations',
          width: 1024,
          height: 640,
          caption: 'Clinical overview dashboard tracking screenings and elevated CAS flags',
        },
        {
          src: '/assets/projects/aprixia-results.png',
          alt: 'Aprixia acoustic assessment results view with clinical radar metrics and risk breakdown',
          width: 1024,
          height: 640,
          caption: 'Multimodal risk stratification & 3-domain acoustic radar breakdown',
        },
        {
          src: '/assets/projects/aprixia-audio.png',
          alt: 'Aprixia audio laboratory waveform inspection and ESP32 hardware capture interface',
          width: 1024,
          height: 640,
          caption: 'Audio laboratory waveform inspector and ESP32 I2S device gateway',
        },
      ],
      architectureHighlights: [
        '856-dim multimodal classifier combining 88 openSMILE acoustic descriptors and 768-dim HuBERT embeddings with calibrated Logistic Regression.',
        'Dedicated ESP32 + INMP441 I2S MEMS hardware recorder streaming 16 kHz PCM WAV over local Wi-Fi REST APIs.',
        '100% air-gapped local inference pipeline ensuring sensitive pediatric voice data never leaves clinical premises.',
      ],
      verificationNotes: [
        '94.48% leave-one-speaker-out (LOSO) cross-validation balanced accuracy.',
        '86 backend unit/integration/contract tests, 18 ML parity tests, and 10 Playwright E2E scenarios.',
      ],
    },
    {
      id: 'sentinel-forensics',
      title: 'Sentinel Forensics',
      category: 'Android Security · Edge AI',
      subtitle: 'On-device mobile forensics, deepfake pipeline & endpoint security suite',
      editorialHeadline: 'On-device mobile forensics and deepfake detection',
      role: 'Android Security & Edge-AI Developer',
      verificationStat: '16 modules · 12 TFLite',
      year: '2026',
      metricValue: '16',
      metricLabel: 'Kotlin modules · 12 TFLite models',
      highlight: '16 Kotlin modules · 12 on-device TFLite models',
      summary:
        'Native 16-module Clean MVVM Android security suite in Kotlin and Jetpack Compose running multi-domain deepfake video/audio analysis, ELA photo forensics, 14,850-signature malware scanning, and offline phishing link sandboxing.',
      overview:
        'Sentinel Forensics (com.deepfakeshield) is a 16-module Clean MVVM Android digital forensics and endpoint protection suite built with Jetpack Compose Material 3, Dagger Hilt, Room, CameraX, MediaCodec, ML Kit, and bundled TensorFlow Lite models targeting API 26–34. Running core inspection completely on-device with zero forced cloud uploads, it unifies multi-domain deepfake video analysis (dense 8-frame bursts, 3×3 SRM residuals, 8×8 2D DCT, YCbCr perimeter checks, CHROM rPPG pulse coherence, 16 kHz AV sync, and C2PA provenance scanning), Error Level Analysis + EXIF photo auditing, offline 14,850-signature YARA/APK malware scanning, sandboxed Punycode/OpenPhish link inspection, Call Shield screening, and an Android Keystore password entropy vault.',
      boldOverview:
        'Sentinel Forensics packs 16 Clean MVVM Kotlin modules and bundled TensorFlow Lite models into an offline Android suite for deepfake video analysis, photo ELA, phishing link sandboxing, and endpoint malware defense.',
      challenge: [
        'Mobile users encounter multi-vector threats — AI face-swapped videos, voice cloning, synthetic images, homoglyph phishing links, and sideloaded APKs — yet cloud scanners expose private media and fail offline.',
        'Executing two-stage MediaMetadataRetriever frame bursts, frequency/noise residual transforms, and neural inference across API 26–34 devices without server round-trips required tight modular isolation and memory discipline.',
      ],
      approach: [
        'Architected a 16-module Clean MVVM Kotlin and Jetpack Compose application (com.deepfakeshield) wired with Dagger Hilt, Room encryption, Android Keystore hardware crypto, and embedded Tor onion routing across 35+ navigation routes.',
        'Paired deterministic spatial, spectral, and temporal signals (3×3 SRM residuals, 8×8 2D DCT rolloff, rPPG pulse coherence, ELA, EXIF metadata, and Punycode/OpenPhish link heuristics) with bundled TensorFlow Lite interpreters and a 14,850-signature local antivirus engine.',
      ],
      deliverablesSummary:
        'Modular Android endpoint protection and forensic analysis pipeline built for zero-cloud execution:',
      deliverables: [
        '16-module Clean MVVM Kotlin & Material 3 Compose app',
        'Two-stage deepfake video, rPPG & 16 kHz AV-sync pipeline',
        'Photo ELA & AI-generated EXIF metadata auditor',
        'Sandboxed phishing link scanner (Punycode & OpenPhish)',
        '14,850-signature offline YARA / APK antivirus engine',
        'Real-time Call Shield & Keystore entropy password vault',
      ],
      outcome: [
        'Shipped with a universal prebuilt APK (assets/Sentinel-Forensics.apk) bundling 12 documented TensorFlow Lite models across 4 ABIs alongside zero forced cloud media uploads and HIBP k-Anonymity (5-char SHA-1) breach auditing.',
        'Verified across 21 unit test suites (113 test cases) including VideoForensicsPipelineTest, ImageForensicsEngineTest, MessageShieldAnalyzerTest, PasswordVaultViewModelTest, and SafeBrowserAndPhotoViewModelTest.',
      ],
      finalThoughts: [
        'Pairing deterministic spatial, spectral, and physiological transforms like SRM, 2D DCT, and rPPG with quantized edge models keeps mobile forensics transparent, responsive, and private offline.',
      ],
      stack: ['Kotlin', 'Jetpack Compose', 'TensorFlow Lite', 'Hilt', 'Room'],
      github: 'https://github.com/Venkatasai6789/Sentinel-Forensics',
      previewLayout: 'desktop',
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/sentinel-hero.png',
          alt: 'Sentinel Forensics Android security suite home dashboard displaying 100 protection score and six local quick-scan forensic modules',
          width: 1448,
          height: 1086,
          caption: 'On-device security dashboard uniting 100% posture monitoring with 6 offline forensic scan domains',
          frameless: true,
        },
        {
          src: '/assets/projects/sentinel-suite-guards.png',
          alt: 'Sentinel Forensics showcase featuring manipulated-media detection onboarding, real-time Call Shield scam screening, and 131.1-bit Password Vault strength auditor',
          width: 1448,
          height: 1086,
          caption: 'Manipulated-media detection onboarding paired with real-time Call Shield and 131.1-bit entropy Password Vault',
          frameless: true,
        },
        {
          src: '/assets/projects/sentinel-antivirus-photo.png',
          alt: 'Sentinel Forensics dual Android showcase pairing 14,850-signature Device Antivirus subsystem status with 92 percent confidence AI-Generated Photo Forensics EXIF analysis',
          width: 1448,
          height: 1086,
          caption: '14,850-signature offline device antivirus scanner alongside AI-generated EXIF and photo authenticity forensics',
          frameless: true,
        },
        {
          src: '/assets/projects/sentinel-deepfake-pipeline.png',
          alt: 'Deepfake Forensics showcase displaying multi-domain neural video authenticity analysis flagging facial inconsistencies, unnatural motion, and audio-visual mismatch',
          width: 1448,
          height: 1086,
          caption: 'Multi-domain neural deepfake pipeline flagging facial inconsistencies, unnatural motion, and 16 kHz AV-sync mismatch',
          frameless: true,
        },
        {
          src: '/assets/projects/sentinel-phishing-dashboard.png',
          alt: 'Sentinel Forensics Phishing Link Scan bento dashboard highlighting 16 modules, Punycode homoglyph detection, host obfuscation, and OpenPhish matching at 90 out of 100 risk',
          width: 1448,
          height: 1086,
          caption: 'Sandboxed phishing link scanner inspecting Punycode homographs, IP obfuscation, and OpenPhish signatures',
          frameless: true,
        },
      ],
      architectureHighlights: [
        '16-module Clean MVVM Android architecture targeting API 26–34 with Dagger Hilt DI, Android Keystore encryption, and Room storage.',
        'Multi-domain deepfake and image forensics combining 3×3 SRM noise residuals, 8×8 2D DCT spectral verification, YCbCr perimeter checks, CHROM rPPG pulse, and ELA.',
        'Bundled TensorFlow Lite interpreters paired with a 14,850-signature YARA/APK antivirus scanner, Call Shield, and Punycode/OpenPhish link sandboxing.',
      ],
      verificationNotes: [
        '113 unit test cases across 21 suites covering VideoForensicsPipeline, ImageForensicsEngine, MessageShieldAnalyzer, SafeBrowser, and PasswordVault.',
        'Universal APK built with 4 native ABIs and zero forced cloud media uploads.',
      ],
    },
    {
      id: 'klyro',
      title: 'Klyro',
      category: 'Desktop Systems · Security',
      subtitle: 'Tamper-resistant Windows examination kiosk browser',
      editorialHeadline: 'Tamper-resistant Windows kiosk exam browser',
      role: 'Desktop Systems & Security Developer',
      verificationStat: '285 automated tests',
      year: '2026',
      metricValue: '285',
      metricLabel: 'passing automated tests',
      highlight: '4 modular projects · 285 passing automated tests',
      summary:
        'Windows kiosk assessment browser built in C#/.NET 8, WinUI 3, and WebView2 featuring Dual-WebView isolation, OS-level security controls, 4-probe network monitoring, and remote-access detection.',
      overview:
        'Engineered to prevent code loss and proctoring evasion during high-stakes university coding exams, Klyro pairs a native WinUI 3 shell with a Dual-WebView Zero State-Loss architecture. If campus Wi-Fi drops or captive portals expire, student code remains isolated and preserved while a secondary WebView handles re-authentication and invigilator PIN authorization.',
      boldOverview:
        'Engineered for high-stakes university coding assessments, Klyro pairs a native WinUI 3 desktop shell with a Dual-WebView Zero State-Loss architecture that protects in-progress exam work across network drops.',
      challenge: [
        'Campus Wi-Fi dropouts and expiring captive portals routinely lock students out of single-window exam browsers, wiping unsaved code or forcing disruptive kiosk exits.',
        'Simultaneously, proctored university assessments demand strict OS-level lockdown, multi-layer remote-access/screen-capture detection, and reliable offline invigilator override controls.',
      ],
      approach: [
        'Built a 4-project modular C#/.NET 8 solution uniting WinUI 3 with Dual-WebView2 isolation so the primary coding workspace stays preserved in memory while a secondary WebView handles re-authentication.',
        'Implemented a deterministic 4-probe network health engine, 3-layer remote-access and screen-capture telemetry guards, and an offline invigilator PIN authorization modal.',
      ],
      deliverablesSummary:
        'Standalone Windows x64 assessment browser delivering resilient state preservation and OS security enforcement:',
      deliverables: [
        '4-project modular C# / .NET 8 desktop solution',
        'Dual-WebView2 Zero State-Loss exam isolation',
        '4-probe deterministic network connectivity engine',
        '3-layer remote-access & screen-capture guards',
        'Offline invigilator PIN authorization overlay',
        'Standalone Windows x64 installer (v1.2.0)',
      ],
      outcome: [
        'Passed 285 automated tests validating OS security guards, deterministic network probes, and Zero State-Loss recovery.',
        'Packaged and published as a standalone Windows x64 production installer under GitHub Releases v1.2.0.',
      ],
      finalThoughts: [
        'Exam security breaks down when reliability fails first — isolating authentication recovery from the active workspace turned real-world campus Wi-Fi failures into recoverable states without weakening proctoring guarantees.',
      ],
      stack: ['C#', '.NET 8', 'WinUI 3', 'WebView2'],
      github: 'https://github.com/Venkatasai6789/Klyro',
      previewLayout: 'desktop',
      screenshots: [
        {
          src: '/assets/projects/klyro-welcome.png',
          alt: 'Klyro startup diagnostic and welcome experience screen',
          width: 1514,
          height: 1013,
          caption: 'Pre-exam posture verification & diagnostic welcome interface',
        },
        {
          src: '/assets/projects/klyro-invigilator.png',
          alt: 'Klyro offline invigilator PIN authorization modal over WinUI 3 dark desktop shell',
          width: 1514,
          height: 1013,
          caption: 'Offline exam hall invigilator PIN authorization overlay',
        },
        {
          src: '/assets/projects/klyro-test.png',
          alt: 'Klyro isolated WebView2 secure coding assessment workspace',
          width: 1536,
          height: 1024,
          caption: 'Dual-WebView isolated assessment surface with OS kiosk enforcement',
        },
      ],
      architectureHighlights: [
        'Dual-WebView state isolation preventing loss of in-progress exam submissions during network re-authentication.',
        'Deterministic 4-probe network health engine paired with 3-layer remote-access and screen-capture detection.',
        'Clean 4-project .NET 8 solution packaged as a standalone Windows x64 installer (v1.2.0).',
      ],
      verificationNotes: [
        '285 passing automated tests covering OS security guards, network probes, and state recovery.',
        'Production Windows x64 installer published under GitHub Releases v1.2.0.',
      ],
    },
    {
      id: 'margaura',
      title: 'MARGAURA',
      category: 'Mobile · Civic Safety',
      subtitle: 'Civic road safety & semantic haptic navigation app',
      editorialHeadline: 'Civic road safety and semantic haptic navigation',
      role: 'Mobile & Backend Developer',
      verificationStat: '1st Place · Future 6.0',
      year: '2026',
      metricValue: '1st',
      metricLabel: 'Future 6.0 (CII Yi YUVA Finale)',
      highlight: '1st Place Future 6.0 · StartupTN Certificate',
      summary:
        'Cross-platform Flutter application backed by Node.js, Express, and PostgreSQL delivering color-coded route safety corridors, live hazard alerts, and eyes-free semantic haptic guidance.',
      overview:
        'MARGAURA transforms raw civic road hazard reports into actionable multi-modal navigation safety for walking, cycling, and driving. Built with Flutter, Node.js/Express, PostgreSQL, Google Maps, and Twilio Verify v2, it pairs risk-scored route corridors with a semantic haptic vibration engine and multilingual Indic support — earning 1st Place at Future 6.0 (CII Yi YUVA Finale).',
      boldOverview:
        'MARGAURA transforms crowdsourced road-hazard intelligence into multi-modal route safety corridors and eyes-free semantic haptic cues across walking, cycling, and driving modes.',
      challenge: [
        'Conventional navigation optimizes purely for travel speed, overlooking poorly lit stretches, faded crossings, and pothole clusters that put pedestrians and two-wheeler riders at risk.',
        'Delivering live hazard warnings safely meant designing eyes-free feedback that conveys urgency without pulling commuter attention toward the screen in traffic.',
      ],
      approach: [
        'Developed a cross-platform Flutter application connected to a Node.js, Express, and PostgreSQL spatial backend with Twilio Verify v2 OTP authentication and Google Maps corridor scoring.',
        'Built a semantic haptic diagnostics lab and vibration engine mapping distinct tactile cues to potholes, faded crossings, and high-risk road segments alongside multilingual Indic onboarding.',
      ],
      deliverablesSummary:
        'Full-stack civic navigation platform uniting spatial hazard modeling with tactile mobile guidance:',
      deliverables: [
        'Cross-platform Flutter client with Indic localization',
        'Mode-aware walking, cycling & driving risk scoring',
        'Eyes-free semantic haptic diagnostics & cues',
        'Node.js, Express & PostgreSQL spatial hazard API',
        'Intercity hazard corridor incident clustering',
        'Twilio Verify v2 OTP identity authentication',
      ],
      outcome: [
        'Awarded 1st Place at Future 6.0 (CII Yi YUVA Finale) along with official StartupTN Certificate recognition.',
        'Demonstrated end-to-end color-coded route corridors, intercity risk clustering, and real-time semantic haptic alerts across mobile builds.',
      ],
      finalThoughts: [
        'Designing safety navigation around human attention — moving urgent warnings from visual popups into unmistakable haptic patterns — makes hazard awareness practical when eyes need to stay on the road.',
      ],
      stack: ['Flutter', 'Dart', 'Node.js', 'Express', 'PostgreSQL'],
      github: 'https://github.com/Venkatasai6789/Margaura',
      previewLayout: 'mobile-trio',
      screenshots: [
        {
          src: '/assets/projects/margaura-nav.png',
          alt: 'MARGAURA live route safety navigation showing color-coded hazard corridors and risk summary',
          width: 1080,
          height: 2400,
          caption: 'Live multi-modal route safety scoring & pothole/crossing risk alerts',
        },
        {
          src: '/assets/projects/margaura-hazard.png',
          alt: 'MARGAURA intercity hazard corridor mapping across multiple road risk points',
          width: 1080,
          height: 2400,
          caption: 'Intercity hazard corridor visualization and active incident clustering',
        },
        {
          src: '/assets/projects/margaura-haptic.png',
          alt: 'MARGAURA semantic haptic diagnostics lab testing eyes-free vibration cues',
          width: 1080,
          height: 2400,
          caption: 'Semantic haptic diagnostics lab for eyes-free hazard cues',
        },
      ],
      architectureHighlights: [
        'Dynamic road-corridor safety scoring differentiating walking, cycling, and driving risk profiles.',
        'Eyes-free semantic haptic vibration engine signaling potholes, faded crossings, and high-risk stretches.',
        'Node.js + Express + PostgreSQL spatial hazard backend with Twilio Verify v2 OTP authentication.',
      ],
      verificationNotes: [
        '1st Place Winner at Future 6.0 (CII Yi YUVA Finale) with StartupTN recognition.',
        'Verified cross-platform Flutter client with multilingual Indic onboarding.',
      ],
    },
    {
      id: 'pulse',
      title: 'P.U.L.S.E.',
      category: 'Flutter · Embedded IoT',
      subtitle: 'Pollinator ecological monitoring & ESP32 sensor suite',
      editorialHeadline: 'Offline pollinator monitoring with ESP32 telemetry',
      role: 'Flutter & Embedded Firmware Developer',
      verificationStat: '144 tests · 600 ms sync',
      year: '2026',
      metricValue: '144',
      metricLabel: 'passing tests · 600 ms telemetry',
      highlight: '144 passing tests · 600 ms ESP32 SoftAP telemetry',
      summary:
        'Offline-first Flutter platform with SQLite + Firestore WriteBatch sync, 4-pillar PHI (0–100) scoring, Gemini multimodal advisory, and Onshape-housed ESP32 soil/DHT11 telemetry over mDNS and SoftAP.',
      overview:
        'P.U.L.S.E. (Pollinator Unified Landscape & Sustainability Ecosystem) pairs an offline-first Flutter mobile application with custom ESP32-D0WD-V3 PlatformIO firmware inside an Onshape-modeled 3-cell honeycomb bee enclosure wired to a capacitive soil probe (GPIO 34), DHT11 climate sensor (GPIO 32), and 16×2 I2C LCD. Field stewards pair over mDNS, subnet race, or SoftAP using a 6-digit LCD PIN handshake for 600 ms live telemetry, deterministic 4-pillar Pollinator Health Index (PHI 0–100) scoring, and advisory-only Google Gemini insights backed by SQLite and Cloud Firestore.',
      boldOverview:
        'P.U.L.S.E. pairs an offline-first Flutter field client with custom ESP32 PlatformIO sensor firmware and Onshape 3D-printed hardware to compute deterministic 4-pillar PHI scores and Gemini habitat advisories in remote sites.',
      challenge: [
        'Ecological field surveys span community gardens, schools, and rural sites with unreliable cellular connectivity, causing cloud-dependent telemetry tools to drop sensor readings and stall assessments.',
        'Delivering trustworthy pollinator diagnostics meant combining calibrated hardware acquisition (soil ADC noise filtering, DHT11 fault detection, and secure LAN/SoftAP pairing) with deterministic scoring that AI advisory layers cannot mutate.',
      ],
      approach: [
        'Engineered non-blocking ESP32-D0WD-V3 PlatformIO firmware inside a custom Onshape 3D-printed honeycomb enclosure streaming 12-sample EMA soil moisture and DHT11 climate readings every 600 ms via mDNS, TCP/80 subnet race, and SoftAP with 6-digit LCD PIN pairing.',
        'Built an offline-first Flutter client using Provider, go_router, SQLite v2 persistence, and atomic Cloud Firestore WriteBatch sync to drive a deterministic 4-pillar PHI (0–100) engine across 5 conservation tiers and a fallback-resilient Google Gemini advisory cascade.',
      ],
      deliverablesSummary:
        'Field-tested ecological IoT ecosystem connecting custom 3D-printed ESP32 hardware and Onshape CAD to offline-resilient mobile analytics:',
      deliverables: [
        'ESP32-D0WD-V3 + GPIO 34 soil + GPIO 32 DHT11 firmware',
        'Onshape 3D CAD 3-cell honeycomb field enclosure',
        'mDNS / SoftAP discovery & 6-digit LCD PIN bearer auth',
        'Deterministic 4-pillar PHI (0–100) v1.1-soil engine',
        'Offline-first Flutter client with SQLite v2 & Firestore sync',
        'Score-invariant Google Gemini multimodal & soil advisory',
      ],
      outcome: [
        'Verified across 144 passing Flutter unit and widget tests with 0 Dart analyzer issues spanning PHI/soil math, mDNS/SoftAP discovery, DHT11 auto-sync, and Firestore batch flows.',
        'Validated physical ESP32 hardware bench integration including live 16×2 I2C LCD rotating pages, 6-digit PIN pairing lockouts, and continuous 600 ms telemetry ingestion.',
      ],
      finalThoughts: [
        'Isolating deterministic ecological scoring and local SQLite capture from optional AI advisories and intermittent connectivity keeps field data scientifically repeatable regardless of network coverage.',
      ],
      stack: ['Flutter', 'Dart', 'ESP32', 'PlatformIO', 'SQLite', 'Gemini'],
      github: 'https://github.com/Venkatasai6789/Pulse',
      previewLayout: 'desktop',
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/pulse-hero.png',
          alt: 'P.U.L.S.E. Pollinator Habitat Intelligence showcase displaying five mobile views across field monitoring, PHI scoring, ESP32 telemetry, and Gemini AI insights',
          width: 1448,
          height: 1086,
          caption: 'Pollinator Habitat Intelligence ecosystem uniting Flutter mobile monitoring, ESP32 IoT, and Gemini AI',
          frameless: true,
        },
        {
          src: '/assets/projects/pulse-action-dashboard.png',
          alt: 'P.U.L.S.E. Habitat Action Dashboard displaying Home KPI cards, PHI gauge results, and Step 2 shelter and water assessment controls',
          width: 1448,
          height: 1086,
          caption: 'Field Data to Habitat Action: site KPI summary, Step 2 habitat inputs, and instant PHI classification',
          frameless: true,
        },
        {
          src: '/assets/projects/pulse-esp32-telemetry.png',
          alt: 'P.U.L.S.E. ESP32 Field Node Telemetry Showcase featuring Onshape 3D CAD enclosure renders, 3D-printed bee node, and live DHT11 and soil mobile screens',
          width: 1448,
          height: 1086,
          caption: 'Onshape 3D CAD and printed honeycomb ESP32 field node streaming live DHT11 and soil moisture telemetry',
          frameless: true,
        },
        {
          src: '/assets/projects/pulse-phi-diagnostics.png',
          alt: 'P.U.L.S.E. Instant PHI Diagnostics Showcase showing three fanned screens across Step 3 environment, Step 4 potential risks, and the 66 of 100 PHI gauge',
          width: 1448,
          height: 1086,
          caption: 'Instant PHI Diagnostics across 4 weighted field signals, risk checklists, and 5 conservation tiers',
          frameless: true,
        },
        {
          src: '/assets/projects/pulse-ai-assessment.png',
          alt: 'P.U.L.S.E. AI-Guided Habitat Assessment diagram detailing the 5 conservation tiers, PHI weighting formula, Gemini SQLite engine, telemetry, and trend actions',
          width: 1448,
          height: 1086,
          caption: 'Advisory-only Google Gemini habitat insights, weighted PHI architecture, local SQLite state, and trend tracking',
          frameless: true,
        },
      ],
      architectureHighlights: [
        'Non-blocking PlatformIO ESP32 firmware with mDNS, subnet race & SoftAP discovery streaming 12-sample EMA soil moisture and DHT11 telemetry every 600 ms.',
        'Deterministic 4-pillar PHI (0–100) ecological engine paired with a fallback-resilient Google Gemini multimodal and soil advisory cascade.',
        'Offline-first SQLite v2 persistence synchronized atomically with Firebase Auth and strict owner-scoped Cloud Firestore WriteBatch security rules.',
      ],
      verificationNotes: [
        '144 passing Flutter unit and widget tests with 0 Dart analyzer issues across PHI scoring, hardware telemetry, and UI audits.',
        'Verified physical 3D-printed ESP32 hardware enclosure, Onshape CAD integration, and 6-digit LCD PIN-pairing handshake.',
      ],
    },
    {
      id: 'netfuse',
      title: 'NetFuse',
      category: 'Android · Systems & Go',
      subtitle: 'Multi-link internet bonding, HTTP/torrent boost & Media3 streaming',
      editorialHeadline: 'Multi-link Wi-Fi and 5G bonding for Android',
      role: 'Flutter, Kotlin & Go Systems Developer',
      verificationStat: '122 tests · 422.4 Mbps',
      year: '2026',
      metricValue: '122',
      metricLabel: 'Dart, Kotlin & Go tests · 422.4 Mbps peak',
      highlight: '122 automated tests · 422.4 Mbps combined speed probe',
      summary:
        'Combines Wi-Fi, 5G/LTE, USB Ethernet, and Bluetooth on Android via simultaneous ConnectivityManager binding, on-device HTTP/BitTorrent chunk splitting, Media3 playback, and an encrypted Go/X25519 VPN tunnel.',
      overview:
        'NetFuse is an Android 10+ (API 29+) multi-link networking suite built across Flutter 3.50, Kotlin, and Go 1.24/1.26. It keeps Wi-Fi, cellular 5G/LTE, USB Ethernet, and Bluetooth PAN active simultaneously via ConnectivityManager.requestNetwork() and Network.bindSocket() across typed Pigeon bridges. Users switch seamlessly between No-VPS On-Device Boost (throughput-weighted HTTP range slicing, Go anacrolix/torrent streaming with moov atom prioritization, and Media3 MultiLinkMediaDataSource) and VPS/VPN bonding (BondVpnService + bondd over a 20-byte X25519/HKDF-SHA256 + ChaCha20-Poly1305 multipath protocol with automatic UDP-to-TCP/443 fallback).',
      boldOverview:
        'NetFuse unites a Flutter 3.50 Riverpod client, a 32-file Kotlin VpnService and socket-binding core, and dual Go engines for BitTorrent streaming and X25519/ChaCha20-Poly1305 bonding.',
      challenge: [
        'Android tears down secondary cellular or Wi-Fi interfaces as soon as another default route comes online, preventing phones from pooling radios or surviving handoffs without root.',
        'Merging heterogeneous links also triggers head-of-line blocking and carrier overages unless degraded links are demoted automatically and every interface enforces Aggregate, Backup-only, and daily budget guardrails.',
      ],
      approach: [
        'Engineered a 32-file Kotlin native networking core bridged via typed Pigeon APIs (BondApi and BoostApi) to Flutter Riverpod and Drift SQLite storage, binding concurrent radios inside MultiLinkHttpDownloader, MultipathScheduler, and Media3 MultiLinkMediaDataSource.',
        'Built an embedded Go anacrolix/torrent AAR engine alongside a self-hosted Go bondd server exposing 10 OpenAPI routes and a 20-byte X25519 + ChaCha20-Poly1305 wire protocol with a 2048-packet sliding replay window, adaptive reordering, and UDP-to-TCP/443 fallback.',
      ],
      deliverablesSummary:
        'End-to-end Android multi-link networking platform spanning Flutter UI, Kotlin native socket orchestration, and Go engines:',
      deliverables: [
        '32-file Kotlin VpnService & socket-binding core',
        'Flutter 3.50 Frost & Obsidian UI + Drift ledger',
        'On-device HTTP chunk slicer & Media3 stream player',
        'Go anacrolix/torrent AAR with moov prioritization',
        'X25519 + ChaCha20-Poly1305 Go bondd VPS server',
        'Aggregate, Backup-only & daily cellular budget rules',
      ],
      outcome: [
        'Verified on live Android hardware (vivo I2508, Wi-Fi + Airtel 5G): cut an 80 MB HTTP download from 23.67 s (27.0 Mbps Wi-Fi only) to 8.32 s (76.9 Mbps avg, 213.8 Mbps peak) and reached 422.4 Mbps down / 89.1 Mbps up on bound TLS speed probes.',
        'Backed by 122 automated tests across 33 suites (72 Dart unit, widget, and visual tests, 39 Kotlin JUnit tests including cross-language protocol vectors, and 11 Go engine and server tests).',
      ],
      finalThoughts: [
        'Pairing a zero-server On-Device Boost engine with an encrypted Go/X25519 multipath tunnel delivers immediate throughput and resilience gains while preserving strict per-link data budget control.',
      ],
      stack: ['Flutter', 'Kotlin', 'Go', 'Media3', 'X25519', 'Riverpod'],
      github: 'https://github.com/Venkatasai6789/NetFuse',
      previewLayout: 'desktop',
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/netfuse-hero.png',
          alt: 'NetFuse Light Theme Speed Dashboard held in hand displaying 159 Mbps bonded download, 32.7 Mbps upload, 28 ms latency, and live combined Wi-Fi plus Airtel 5G telemetry',
          width: 1448,
          height: 1086,
          caption: 'Live 159 Mbps bonded throughput combining Wi-Fi (75.6 Mbps) and 5G (83.3 Mbps) at 28 ms latency',
          frameless: true,
        },
        {
          src: '/assets/projects/netfuse-overview.png',
          alt: 'NetFuse Bond Your Connections showcase highlighting multi-link bonding, HTTP and torrent boost, Links speed test at 219 Mbps down, and Media3 4K multi-link video player',
          width: 1470,
          height: 1070,
          caption: 'Multi-link Wi-Fi + 5G bonding, HTTP/torrent chunk boost, and Media3 adaptive streaming buffer telemetry',
          frameless: true,
        },
        {
          src: '/assets/projects/netfuse-boost.png',
          alt: 'NetFuse Two Links One Speed three-screen elevation showing the 187 Mbps Frost Light dashboard, dual-link bonding core, and active 123.1 Mbps on-device Boost downloader',
          width: 1448,
          height: 1086,
          caption: 'On-Device vs VPS mode switching paired with dual-path HTTP/BitTorrent chunk downloading at 123.1 Mbps',
          frameless: true,
        },
        {
          src: '/assets/projects/netfuse-links.png',
          alt: 'NetFuse Frost Mode dual smartphone mockup showing Aggregate and Backup link controls, 219 Mbps merged speed probe, and daily 1 GB cellular data budget tracking',
          width: 1448,
          height: 1086,
          caption: 'Per-interface Aggregate, Backup-only, and daily cellular budget controls with individual link probing',
          frameless: true,
        },
        {
          src: '/assets/projects/netfuse-analytics.png',
          alt: 'NetFuse Speed Analytics Dashboard bento grid combining hand-held 187 Mbps live controls, 422.4 Mbps peak throughput line chart, and six radial KPI telemetry rings',
          width: 1448,
          height: 1086,
          caption: '422.4 Mbps peak bound speed analytics with per-interface share, Media3 buffer health, latency, and packet-loss rings',
          frameless: true,
        },
      ],
      architectureHighlights: [
        'Simultaneous Wi-Fi, 5G/LTE, USB Ethernet, and Bluetooth PAN orchestration via ConnectivityManager.requestNetwork() and Network.bindSocket() across typed Pigeon bridges.',
        'On-device throughput-weighted HTTP range slicer, Go anacrolix/torrent AAR engine with moov prioritization, and Media3 MultiLinkMediaDataSource without a VPS.',
        '20-byte X25519 + HKDF-SHA256 + ChaCha20-Poly1305 multipath protocol connecting Kotlin BondVpnService to Go bondd with sliding replay protection and TCP/443 fallback.',
      ],
      verificationNotes: [
        '122 passing tests across 33 files (72 Dart tests, 39 Kotlin JUnit tests with shared cross-language protocol test vectors, and 11 Go engine and server tests).',
        'Measured 422.4 Mbps down / 89.1 Mbps up combined bound TLS probe and 213.8 Mbps peak HTTP boost on vivo I2508 Wi-Fi + 5G hardware.',
      ],
    },
    {
      id: 'kicks',
      title: 'KICKS',
      category: 'UI/UX Design · Frontend',
      subtitle: '1st-place sneaker storefront with kinetic UI/UX & smooth motion',
      editorialHeadline: 'Editorial UI/UX and kinetic footwear storefront',
      role: 'UI/UX Designer & Frontend Developer',
      verificationStat: '1st Place · ₹7,000 Prize',
      year: '2026',
      metricValue: '1st',
      metricLabel: 'UI-DOPPELGANGER ’26 (₹7,000 Cash Prize)',
      highlight: '1st Place Champion · UI-DOPPELGANGER ’26 · kicks-drab-two.vercel.app',
      summary:
        '1st-place UI-DOPPELGANGER ’26 footwear storefront in React 19, TypeScript, Tailwind CSS v4, Motion, and Lenis inertia — uniting brutalist typography, custom difference cursor, 4K video theater, and slide-out cart state alongside GSAP ScrollTrigger case-study motion.',
      overview:
        'KICKS is an interactive high-performance footwear storefront engineered in React 19, TypeScript 5.8, Tailwind CSS v4, Motion, and Lenis smooth scroll for UI-DOPPELGANGER 2026 (organized by the GeeksforGeeks Campus Body at KARE on March 13, 2026), winning 1st Place Champion and a ₹7,000 cash prize. Spanning 14 modular components across dynamic home and /product/:id routes, it pairs split-word hero reveals, a low-latency mix-blend-difference cursor, a sticky scroll-linked horizontal shoe archive, interactive cart management, and live Vercel deployment at kicks-drab-two.vercel.app.',
      boldOverview:
        'KICKS pairs brutalist display typography, Lenis smooth scroll inertia, Motion choreography, and GSAP ScrollTrigger showcase depth into a 1st-place UI-DOPPELGANGER ’26 storefront.',
      challenge: [
        'Winning a timed frontend and UI/UX competition meant balancing Awwwards-inspired visual drama — masked hero typography, custom difference-blend cursor tracking, and horizontal sticky scroll archives — without breaking mobile responsiveness or frame rates.',
        'Coordinating cross-page product route transitions, auto-hiding 4K Cloudinary video controls, and global CartContext drawer updates required zero TypeScript errors and deterministic navigation state.',
      ],
      approach: [
        'Structured 14 single-responsibility React 19 components styled with Tailwind CSS v4 (@tailwindcss/vite), pairing Lenis wheel inertia with Motion spring cursors, useScroll/useTransform horizontal archive tracks, and GSAP ScrollTrigger showcase pacing in this case study.',
        'Implemented React Context CartContext with real-time navbar badge counts, interactive quantity steppers, dynamic /product/:id specs across curated Nike and street silhouettes, and a responsive mobile-to-desktop grid layout deployed on Vercel.',
      ],
      deliverablesSummary:
        'UI/UX architecture and production frontend build verified live on Vercel for UI-DOPPELGANGER ’26:',
      deliverables: [
        'Split-word masked Hero & infinite BUY 1, GIVE 1. marquee',
        'Physics-based mix-blend-difference CustomCursor & Loader',
        'Sticky useScroll / useTransform 001 // ARCHIVE horizontal rail',
        'Custom 4K Cloudinary VideoSection & Editorial sneaker story',
        'Dynamic /product/:id catalog routes & slide-out CartDrawer',
        'Vercel SPA routing & immutable asset cache configuration',
      ],
      outcome: [
        'Awarded 1st Place Champion and ₹7,000 cash prize at UI-DOPPELGANGER 2026 (GeeksforGeeks Campus Body, KARE) for UI/UX hierarchy, responsive layout craft, and fluid interaction design.',
        'Shipped publicly on Vercel at kicks-drab-two.vercel.app with zero TypeScript errors across tsc --noEmit and modular React 19 / Tailwind v4 bundling.',
      ],
      finalThoughts: [
        'Combining disciplined spacing grids, brutalist typographic contrast, and lightweight physics-driven motion delivers memorable editorial commerce without sacrificing instant interactivity.',
      ],
      stack: ['React 19', 'TypeScript', 'Tailwind v4', 'Motion', 'Lenis', 'UI/UX'],
      github: 'https://github.com/Venkatasai6789/Kicks',
      liveDemo: 'https://kicks-drab-two.vercel.app/',
      previewLayout: 'desktop',
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/kicks-hero.png',
          alt: 'KICKS First Prize Showcase presenting the desktop STEP INTO GREATNESS storefront beside the GFG Club UI Doppler 1st Place medal and 7,000 rupee prize award',
          width: 1448,
          height: 1086,
          caption: '1st Place UI-DOPPELGANGER ’26 winner showcase pairing the KICKS storefront with the ₹7,000 championship award',
          frameless: true,
        },
        {
          src: '/assets/projects/kicks-editorial.png',
          alt: 'KICKS Editorial Sneaker Showcase displaying STEP INTO GREATNESS hero, CURATED FOR THE BOLD drop grid, THE ART OF THE SNEAKER feature, 001 Archive rail, and Philosophy footer',
          width: 1448,
          height: 1086,
          caption: 'Editorial UI/UX hierarchy spanning STEP INTO GREATNESS, Curated Drops, The Art of the Sneaker, and 001 // Archive',
          frameless: true,
        },
        {
          src: '/assets/projects/kicks-collage.png',
          alt: 'KICKS diagonal screen exploration featuring the AIR MAX PULSE product detail view with BUY 1 GIVE 1 marquee and live slide-out CartDrawer at 150 dollars',
          width: 1448,
          height: 1086,
          caption: 'Product detail route (/product/:id) and interactive React Context CartDrawer synced across desktop navigation',
          frameless: true,
        },
        {
          src: '/assets/projects/kicks-responsive.png',
          alt: 'KICKS side-by-side responsive layout comparing the desktop curated drop grid against the complete top-to-bottom mobile storefront journey',
          width: 1187,
          height: 1326,
          caption: 'Full desktop hero and drop grid aligned beside the end-to-end mobile responsive storefront flow',
          frameless: true,
          fit: 'contain',
          stageBackground:
            'radial-gradient(54% 40% at 16% 5%, rgba(170, 165, 248, 0.96) 0%, rgba(190, 188, 240, 0.62) 44%, rgba(215, 218, 229, 0) 88%), linear-gradient(180deg, #d5d8e2 0%, #d9dce7 50%, #d2d5e0 100%)',
        },
        {
          src: '/assets/projects/kicks-prize.jpeg',
          alt: 'Stage prize and winner certificate distribution ceremony at Kalasalingam Academy of Research and Education Euphoria 26 DevCut event',
          width: 1600,
          height: 1204,
          caption: 'Official stage prize and certificate distribution at KARE Euphoria ’26 (UI-DOPPELGANGER / DevCut 1st Place)',
          frameless: true,
        },
      ],
      architectureHighlights: [
        '14 modular React 19 & TypeScript 5.8 components styled with Tailwind CSS v4 and deployed as a zero-404 SPA on Vercel.',
        'Fluid Lenis smooth scrolling paired with Motion scroll-linked horizontal archives, physics CustomCursor, and GSAP ScrollTrigger case-study motion.',
        'Global CartContext drawer state supporting real-time subtotal calculation, quantity adjustments, and dynamic /product/:id routes.',
      ],
      verificationNotes: [
        '1st Place Champion with ₹7,000 cash prize at UI-DOPPELGANGER 2026 (GFG Campus Body, KARE, March 13, 2026).',
        'Passes strict TypeScript checks (tsc --noEmit) and serves live at kicks-drab-two.vercel.app.',
      ],
    },
    {
      id: 'kalasalingam-radio',
      title: 'Kalasalingam Radio',
      category: 'Full-Stack · Broadcast Platform',
      subtitle: '88.4 MHz campus radio streaming, episode archive & admin CMS',
      editorialHeadline: 'Community broadcast platform for Kalasalingam 88.4 MHz',
      role: 'Full-Stack Developer & System Architect',
      verificationStat: '53 API Routes · Live on Render',
      year: '2026',
      metricValue: '53',
      metricLabel: 'FastAPI routes across 6 routers · 88.4 MHz',
      highlight: 'Kalasalingam Radio 88.4 MHz · radio.kalasalingam.ac.in',
      summary:
        'Full-stack digital platform for Kalasalingam Community Radio Station (88.4 MHz), pairing a Public Sans listener site, searchable episode archive, live show countdowns, Supabase media pipeline, Audience Hub email telemetry, and OTP 2FA FastAPI backend.',
      overview:
        'Kalasalingam Radio 88.4 MHz (KARE CRS) bridges traditional 88.4 MHz campus FM broadcasting with a modern web platform live at radio.kalasalingam.ac.in. Built with a zero-radius institutional design language in Public Sans (#025ba9 blue and #f48927 orange) atop a 53-route FastAPI + PostgreSQL/Alembic backend, it unites a persistent global audio player, filterable episode archive, Monday–Sunday show schedules, multi-step RJ recruitment, Supabase Storage uploads, and an Audience Hub campaign engine.',
      boldOverview:
        'Kalasalingam Radio unifies 88.4 MHz campus streaming, a 53-route FastAPI + PostgreSQL API, OTP 2FA admin governance, and tracked Audience Hub campaigns.',
      challenge: [
        'Traditional FM broadcasts alone lacked an accessible on-demand archive, live countdown schedule, and structured recruitment pipeline for students and faculty across Kalasalingam Academy of Research and Education.',
        'Giving station operators direct control over episode publishing, Supabase audio/thumbnail uploads, weekly schedules, and subscriber newsletters required strong administrative authentication and strict rate limiting.',
      ],
      approach: [
        'Designed a consistent Public Sans institutional system (#025ba9, #f48927, #f8f9fa) across the public listener experience (hero player, episode filters, Mon–Sun schedule countdown, RJ team profiles, and Join the Team flow) and dark-sidebar Admin Console.',
        'Architected a 53-endpoint FastAPI backend spanning 6 domain routers (audience, broadcasts, dashboard, public, schedule, staff) plus core auth/health routes — backed by SQLAlchemy + Alembic migrations, salted SHA-256 email OTP 2FA, HTTPOnly JWT sessions with jti revocation, SlowAPI throttling, Supabase Storage, and batched aiosmtplib campaign tracking.',
      ],
      deliverablesSummary:
        'End-to-end listener web application and hardened operations CMS deployed live at radio.kalasalingam.ac.in:',
      deliverables: [
        'Global persistent audio player & 88.4 MHz live stream resolution',
        'Category-filtered Episode Archive & Monday–Sunday Schedule Countdown',
        'Multi-step Join the Team intake with role assessments & demo uploads',
        'Broadcast Manager & Schedule Manager with Supabase Storage pipeline',
        'Audience Hub with 30-day growth charts, batched SMTP campaigns & open/click pixels',
        'Salted SHA-256 Email OTP 2FA, HTTPOnly JWT cookies, jti revocation & AuditLog',
      ],
      outcome: [
        'Deployed publicly at radio.kalasalingam.ac.in via Render Blueprint (Web Service + Static Site) with PWA service worker cache control and schema.org RadioStation metadata.',
        'Equipped station administrators with self-service broadcast publishing, applicant triage, real-time listener/visitor telemetry, and auditable subscriber campaign delivery.',
      ],
      finalThoughts: [
        'Pairing an approachable Public Sans broadcast interface with strict OTP-gated FastAPI workflows and Supabase media storage turns campus radio into a resilient digital publication pipeline.',
      ],
      stack: ['FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Supabase', 'Bootstrap 5', 'Public Sans'],
      github: 'https://github.com/Venkatasai6789/Kalasalingam_Radio_Station',
      liveDemo: 'https://radio.kalasalingam.ac.in/',
      previewLayout: 'desktop',
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/radio-hero.png',
          alt: 'Kalasalingam Radio 88.4 MHz Public Sans design system tokens (#025ba9, #f48927, #f8f9fa) paired with the hero header and Listen Now CTA',
          width: 1448,
          height: 1086,
          caption: 'Public Sans & #025ba9/#f48927 identity paired with the 88.4 MHz Voice of Kalasalingam University hero',
          frameless: true,
        },
        {
          src: '/assets/projects/radio-website-mockup.png',
          alt: 'Live Kalasalingam Radio public site (radio.kalasalingam.ac.in) highlighting 88.4 MHz coverage, station mission, RJ team profiles, and listener testimonials',
          width: 1448,
          height: 1086,
          caption: 'Public platform at radio.kalasalingam.ac.in presenting station mission, RJ voices behind the mic, and listener updates',
          frameless: true,
        },
        {
          src: '/assets/projects/radio-digital-showcase.png',
          alt: 'Kalasalingam Radio 2x2 platform matrix showing hero player, Campus Broadcasts category search, Broadcast Schedule live countdown, and 3 mobile responsive frames',
          width: 1448,
          height: 1086,
          caption: 'Episode Archive filter matrix, Monday–Sunday schedule countdown, and zero-overflow responsive mobile views',
          frameless: true,
        },
        {
          src: '/assets/projects/radio-broadcast-manager.png',
          alt: 'Admin Broadcast Manager laptop interface with New Broadcast creation modal for thumbnails, MP3 audio, live stream URLs, and draft or publish workflows',
          width: 1448,
          height: 1086,
          caption: 'Broadcast Manager CMS modal handling thumbnail uploads, MP3 audio, live stream or Spotify links, and draft publishing',
          frameless: true,
        },
        {
          src: '/assets/projects/radio-audience-hub.png',
          alt: 'Audience Hub admin telemetry dashboard tracking 30-day subscriber growth, open and click rates, campaign delivery batch status, and subscriber directory',
          width: 1448,
          height: 1086,
          caption: 'Audience Hub analytics tracking subscriber growth, batched email campaign open/click performance, and CSV subscriber export',
          frameless: true,
        },
      ],
      architectureHighlights: [
        '53 FastAPI endpoints organized across main.py and 6 domain APIRouters (audience, broadcasts, dashboard, public, schedule, staff) backed by PostgreSQL and Alembic.',
        'Salted SHA-256 email OTP 2FA with pre-auth tokens, HTTPOnly JWT cookies with RevokedToken jti tracking, bcrypt password hashing, and SlowAPI rate limits.',
        'Audience Hub engine dispatches tracked HTML campaigns in 5-recipient async batches via aiosmtplib with 2s throttling, open pixels, click redirects, and unsubscribe tokens.',
      ],
      verificationNotes: [
        'Serves live at radio.kalasalingam.ac.in through a dual-service Render Blueprint separating static frontend cache policies from the Gunicorn + Uvicorn FastAPI backend.',
        'Backed by PostgreSQL and Alembic schema integrity across 24 SQLAlchemy tables covering episodes, weekly schedules, multi-step RJ applicants, analytics sessions, and email events.',
      ],
    },
  ] satisfies ProjectSummary[],
  experienceAchievements: [
    {
      id: 'kare-acm-portals',
      indexLabel: '01',
      kind: 'Leadership & Portals',
      title: 'KARE ACM Portals',
      organization: 'KARE ACM Student Chapter',
      role: 'Webmaster & Technical Event Organizer',
      period: '2025 – 2026',
      location: 'Tamil Nadu, India',
      highlightMetric: '4 Hackathons · 2 Live Portals',
      summary:
        'Joined as Web Developer in 2025, organized campus events, then promoted to Webmaster in 2026 shipping two live portals.',
      heroHeadline: 'From chapter developer to Webmaster.',
      heroLead:
        'Joined KARE ACM Student Chapter as a Web Developer in 2025, ran campus hackathons and workshops, and stepped up as Webmaster in 2026 to engineer the chapter website and DSFRUTAR registration portal.',
      deliverables: [
        'Official KARE ACM Student Chapter web platform deployed on Vercel',
        'DSFRUTAR 2K26 hackathon registration forms, team onboarding & schedule portal',
        'Organized 4 campus hackathons and 2 hands-on technical workshops',
      ],
      previewImage: {
        src: '/assets/experience/kare-acm-portals/phase-4.jpg',
        alt: 'KARE ACM Student Chapter website and hackathon registration portal preview',
        width: 1280,
        height: 800,
        caption: 'ACM Chapter & Event Registration Portals',
      },
      timelinePhases: [
        {
          id: 'acm-2025-onboarding',
          stepLabel: '01',
          timeframe: '2025 · Joined Team',
          tocTitle: 'Web Developer',
          heading: 'Joined as Web Developer',
          roleSnapshot: 'Web Developer · KARE ACM',
          focusArea: 'Frontend & Chapter Tooling',
          summary:
            'Joined the KARE ACM Student Chapter technical wing in 2025, building reusable UI modules, event announcement pages, and student onboarding workflows.',
          highlights: [
            'Built modular React & Tailwind page sections for chapter announcements',
            'Streamlined member onboarding & digital event check-in sheets',
            'Collaborated with core chapter leads on technical program schedules',
          ],
          media: {
            src: '/assets/experience/kare-acm-portals/phase-1.jpg',
            alt: 'KARE ACM 2025 Web Developer onboarding and component architecture preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'acm-2025-events',
          stepLabel: '02',
          timeframe: '2025 · Event Ops',
          tocTitle: 'Campus Events',
          heading: 'Hackathon & Workshop Operations',
          roleSnapshot: 'Technical Event Organizer',
          focusArea: '4 Hackathons · 2 Workshops',
          summary:
            'Scaled chapter execution across technical workshops and hackathons—coordinating problem tracks, registration intake, mentoring desks, and judging rubrics.',
          highlights: [
            'Organized 4 campus hackathons supporting student engineering teams',
            'Delivered 2 hands-on workshops covering full-stack & applied AI workflows',
            'Automated participant registration validation and schedule updates',
          ],
          media: {
            src: '/assets/experience/kare-acm-portals/phase-2.jpg',
            alt: 'KARE ACM campus hackathon and technical workshop coordination dashboard',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'acm-2026-webmaster',
          stepLabel: '03',
          timeframe: '2026 · Promotion',
          tocTitle: 'Promoted to Webmaster',
          heading: 'Promoted to Webmaster',
          roleSnapshot: 'Webmaster · KARE ACM',
          focusArea: 'Architecture & Live Releases',
          summary:
            'Promoted to Chapter Webmaster in 2026, taking end-to-end ownership of web architecture, branding consistency, deployment pipelines, and event portals.',
          highlights: [
            'Led frontend architecture and CI/CD deployment on Vercel',
            'Standardized design tokens, responsive navigation, and mobile performance',
            'Mentored junior web developers contributing to event microsites',
          ],
          media: {
            src: '/assets/experience/kare-acm-portals/phase-3.jpg',
            alt: 'KARE ACM 2026 Webmaster chapter platform architecture showcase',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'acm-2026-portals',
          stepLabel: '04',
          timeframe: '2026 · Two Live Sites',
          tocTitle: 'Two Shipped Portals',
          heading: 'Chapter Site & DSFRUTAR 2K26',
          roleSnapshot: 'Lead Builder & Webmaster',
          focusArea: 'acm-website-kare · dsfrutar-2-k26',
          summary:
            'Shipped two live production websites: the official KARE ACM Student Chapter platform and the DSFRUTAR 2K26 hackathon registration forms and schedule portal.',
          highlights: [
            'Shipped acm-website-kare.vercel.app as the official chapter hub',
            'Launched dsfrutar-2-k26.vercel.app handling team registrations & forms',
            'Maintained high-traffic reliability during live campus event sign-ups',
          ],
          media: {
            src: '/assets/experience/kare-acm-portals/phase-4.jpg',
            alt: 'Live KARE ACM website and DSFRUTAR 2K26 registration portal showcase',
            width: 1280,
            height: 800,
          },
        },
      ],
      leadershipPillars: [
        {
          label: '01 · Role Progression',
          title: 'Developer → Webmaster',
          detail: 'Advanced from 2025 Web Developer to Chapter Webmaster in 2026 owning all web releases.',
        },
        {
          label: '02 · Events Led',
          title: '4 Hackathons · 2 Workshops',
          detail: 'Organized multi-track student hackathons and hands-on technical bootcamps across campus.',
        },
        {
          label: '03 · Sites Shipped',
          title: '2 Production Portals',
          detail: 'Delivered both the KARE ACM chapter site and the DSFRUTAR 2K26 registration portal.',
        },
        {
          label: '04 · Tech Stack',
          title: 'React · Tailwind · Vercel',
          detail: 'Built responsive, fast-loading event interfaces with clean form validation and open repos.',
        },
      ],
      links: [
        { label: 'Live Chapter Site', url: 'https://acm-website-kare.vercel.app' },
        { label: 'Registration Portal', url: 'https://dsfrutar-2-k26.vercel.app' },
        { label: 'Portal Repo', url: 'https://github.com/Venkatasai6789/DSFRUTAR-2K26' },
      ],
    },
    {
      id: 'kalasalingam-radio',
      indexLabel: '02',
      kind: 'Platform Delivery',
      title: 'Kalasalingam Radio',
      organization: 'University Radio Platform',
      role: 'Backend & Full-Stack Developer',
      period: '2026',
      location: 'Tamil Nadu, India',
      highlightMetric: '48 FastAPI Routes · OTP 2FA',
      summary:
        'University radio station platform with 48 FastAPI routes across 6 routers, email OTP 2FA, RBAC, and live streaming.',
      heroHeadline: 'Campus broadcast, engineered with 48 routes.',
      heroLead:
        'Architected and delivered the Kalasalingam Community Radio Station web platform—pairing a 6-router FastAPI backend, email OTP 2FA, and audit logging with live streaming and episode discovery.',
      deliverables: [
        '48 FastAPI route handlers organized across 6 domain routers',
        'Email OTP 2FA, JWT session lifecycle, RBAC & structured audit logging',
        'Live broadcast audio streaming, show schedules & episode archive discovery',
      ],
      previewImage: {
        src: '/assets/experience/kalasalingam-radio/phase-3.jpg',
        alt: 'Kalasalingam Community Radio Station streaming and episode discovery interface preview',
        width: 1280,
        height: 800,
        caption: '48 FastAPI Routes · Live Stream & Episodes',
      },
      timelinePhases: [
        {
          id: 'radio-auth-rbac',
          stepLabel: '01',
          timeframe: 'Phase 01 · Security',
          tocTitle: 'OTP 2FA & RBAC',
          heading: 'Identity, OTP 2FA & RBAC',
          roleSnapshot: 'Backend Security Lead',
          focusArea: 'Email OTP · JWT · RBAC',
          summary:
            'Established security-first authentication before opening broadcast endpoints—implementing email OTP two-factor verification, signed JWT sessions, and role-based permissions.',
          highlights: [
            'Email OTP 2FA verification flow with expiry and replay guards',
            'Role-based access control separating listeners, RJs, and station admins',
            'Stateless JWT session rotation and protected admin mutation gates',
          ],
          media: {
            src: '/assets/experience/kalasalingam-radio/phase-1.jpg',
            alt: 'Email OTP 2FA and RBAC authentication flow preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'radio-fastapi-core',
          stepLabel: '02',
          timeframe: 'Phase 02 · Backend',
          tocTitle: '48 FastAPI Routes',
          heading: '6-Router FastAPI Core',
          roleSnapshot: 'API Systems Architect',
          focusArea: '48 Route Handlers · 6 Routers',
          summary:
            'Structured the backend into six clean FastAPI domain routers covering auth, shows, episodes, live streams, moderation, and analytics—totalling 48 documented routes.',
          highlights: [
            '48 FastAPI endpoints cleanly separated across 6 domain routers',
            'Pydantic schema validation and typed error contracts across endpoints',
            'Modular service layer decoupling business rules from database queries',
          ],
          media: {
            src: '/assets/experience/kalasalingam-radio/phase-2.jpg',
            alt: '48 FastAPI routes across 6 routers architecture preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'radio-streaming-ui',
          stepLabel: '03',
          timeframe: 'Phase 03 · Streaming',
          tocTitle: 'Live Stream & UI',
          heading: 'Live Broadcast & Episode Discovery',
          roleSnapshot: 'Full-Stack Developer',
          focusArea: 'Audio Stream · Show Queue',
          summary:
            'Built the listener-facing radio web interface supporting live campus broadcasts, real-time show schedules, episode playback queues, and campus podcast search.',
          highlights: [
            'Continuous live broadcast player with active show metadata',
            'Searchable episode archive and category-filtered show schedules',
            'Responsive dark-mode player controls tailored for desktop and mobile',
          ],
          media: {
            src: '/assets/experience/kalasalingam-radio/phase-3.jpg',
            alt: 'Kalasalingam Community Radio Station live player and episode queue UI',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'radio-audit-ops',
          stepLabel: '04',
          timeframe: 'Phase 04 · Audit',
          tocTitle: 'Audit & Delivery',
          heading: 'Audit Logging & Station Ops',
          roleSnapshot: 'Full-Stack & Security Engineer',
          focusArea: 'Structured Audit Trail',
          summary:
            'Hardened station operations with structured audit logging on sensitive administrative actions, ensuring full accountability across broadcast scheduling and user management.',
          highlights: [
            'Immutable audit logs tracking admin schedule edits & role changes',
            'Clean operator workflows for uploading episodes and managing live slots',
            'Published full source architecture on GitHub for campus handover',
          ],
          media: {
            src: '/assets/experience/kalasalingam-radio/phase-4.jpg',
            alt: 'Broadcast audit log and live stream telemetry console preview',
            width: 1280,
            height: 800,
          },
        },
      ],
      leadershipPillars: [
        {
          label: '01 · Ownership',
          title: 'End-to-End Platform',
          detail: 'Sole backend and full-stack builder taking the university station from schema to live UI.',
        },
        {
          label: '02 · API Scale',
          title: '48 Routes · 6 Routers',
          detail: 'Clean modular FastAPI architecture across auth, schedules, streams, episodes, and audit.',
        },
        {
          label: '03 · Security First',
          title: 'OTP 2FA & Audit Logs',
          detail: 'Protected campus broadcast controls with email OTP 2FA, JWT sessions, and RBAC.',
        },
        {
          label: '04 · Tech Stack',
          title: 'FastAPI · Python · Web UI',
          detail: 'High-throughput REST services paired with live broadcast playback and episode indexing.',
        },
      ],
      links: [
        {
          label: 'GitHub Repository',
          url: 'https://github.com/Venkatasai6789/Kalasalingam_Radio_Station',
        },
      ],
    },
    {
      id: 'scorecraft-club',
      indexLabel: '03',
      kind: 'Leadership & Events',
      title: 'Scorecraft Club',
      organization: 'Scorecraft Club',
      role: 'Secretary',
      period: '2024 – Present',
      location: 'Tamil Nadu, India',
      highlightMetric: '2 Hackathons · 2 GATE Exams',
      summary:
        'Secretary leading 2 hackathons, 2 technical workshops, and 2 competitive GATE mock examinations for student builders.',
      heroHeadline: 'Leading peer engineering at Scorecraft.',
      heroLead:
        'Served as Secretary of Scorecraft Club, scaling peer technical culture across campus through competitive hackathons, hands-on engineering workshops, and structured GATE mock examinations.',
      deliverables: [
        'Coordinated 2 competitive hackathons with full participant registration & support',
        'Delivered 2 hands-on technical workshops for undergraduate engineering cohorts',
        'Conducted 2 competitive GATE mock examinations and technical review sessions',
      ],
      previewImage: {
        src: '/assets/experience/scorecraft-club/phase-4.jpg',
        alt: 'Scorecraft Club technical workshops and competitive hackathon operations preview',
        width: 1280,
        height: 800,
        caption: 'Secretary · Hackathons, Workshops & GATE',
      },
      timelinePhases: [
        {
          id: 'scorecraft-2024-foundation',
          stepLabel: '01',
          timeframe: '2024 · Core Team',
          tocTitle: 'Club Onboarding',
          heading: 'Joined Core Operations',
          roleSnapshot: 'Technical Coordinator',
          focusArea: 'Peer Learning Cadence',
          summary:
            'Joined Scorecraft Club in 2024 to structure peer-led coding sessions, technical event logistics, and student community engagement.',
          highlights: [
            'Established recurring peer programming and problem-solving sessions',
            'Designed clear participant registration and scoring workflows',
            'Aligned semester calendar around practical engineering deliverables',
          ],
          media: {
            src: '/assets/experience/scorecraft-club/phase-1.jpg',
            alt: 'Scorecraft Club peer engineering onboarding preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'scorecraft-secretary',
          stepLabel: '02',
          timeframe: '2025 · Leadership',
          tocTitle: 'Appointed Secretary',
          heading: 'Served as Club Secretary',
          roleSnapshot: 'Secretary · Scorecraft Club',
          focusArea: 'Program Direction & Ops',
          summary:
            'Took charge as Club Secretary, overseeing cross-year volunteer teams, faculty coordination, event budgeting, and technical quality control.',
          highlights: [
            'Managed volunteer teams across registration, logistics, and evaluation',
            'Coordinated technical speakers, problem statements, and judging panels',
            'Maintained active participation across multiple engineering departments',
          ],
          media: {
            src: '/assets/experience/scorecraft-club/phase-2.jpg',
            alt: 'Scorecraft Club Secretary operations and team coordination view',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'scorecraft-workshops',
          stepLabel: '03',
          timeframe: '2025 – 2026 · Build',
          tocTitle: 'Workshops & Hackathons',
          heading: '2 Hackathons & 2 Workshops',
          roleSnapshot: 'Secretary & Lead Organizer',
          focusArea: 'Hands-On Engineering Sprints',
          summary:
            'Organized two campus hackathons and two technical workshops focused on turning classroom fundamentals into working, demo-ready applications.',
          highlights: [
            'Executed 2 full-cycle hackathons with team brackets and live demos',
            'Ran 2 interactive technical workshops for undergraduate builders',
            'Provided direct participant troubleshooting and technical support',
          ],
          media: {
            src: '/assets/experience/scorecraft-club/phase-3.jpg',
            alt: 'Scorecraft Club technical workshops and hackathon bracket interface',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'scorecraft-gate',
          stepLabel: '04',
          timeframe: '2026 · Competitive Prep',
          tocTitle: '2 GATE Mock Exams',
          heading: 'Competitive GATE Examinations',
          roleSnapshot: 'Secretary & Exam Coordinator',
          focusArea: '2 Full-Length GATE Mocks',
          summary:
            'Organized two competitive GATE mock examinations with structured scoring and post-exam review sessions to strengthen core CS fundamentals.',
          highlights: [
            'Conducted 2 timed competitive GATE mock exams under exam discipline',
            'Tracked subject mastery across core Computer Science fundamentals',
            'Hosted peer breakdown sessions reviewing key algorithmic problems',
          ],
          media: {
            src: '/assets/experience/scorecraft-club/phase-4.jpg',
            alt: 'Scorecraft Club GATE mock exam analytics and hackathon leaderboard UI',
            width: 1280,
            height: 800,
          },
        },
      ],
      leadershipPillars: [
        {
          label: '01 · Office Held',
          title: 'Club Secretary',
          detail: 'Directed operational planning, volunteer coordination, and event execution at Scorecraft.',
        },
        {
          label: '02 · Competitive Sprints',
          title: '2 Hackathons Run',
          detail: 'Managed registration, live troubleshooting, and judging flow across two campus hackathons.',
        },
        {
          label: '03 · Skill Building',
          title: '2 Technical Workshops',
          detail: 'Facilitated hands-on workshops helping students ship full-stack and applied projects.',
        },
        {
          label: '04 · Academic Rigor',
          title: '2 GATE Mock Exams',
          detail: 'Organized competitive GATE-style assessments and post-exam technical reviews.',
        },
      ],
    },
    {
      id: 'hackathons-first-place',
      indexLabel: '04',
      kind: '1st Place Wins',
      title: '1st Place Hackathons',
      organization: 'CII Yi YUVA Finale · StartupTN · UI-DOPPELGANGER',
      role: 'Lead Mobile & Frontend Engineer',
      period: '2026',
      location: 'India',
      highlightMetric: 'Two 1st Place Trophies',
      summary:
        '1st Place at Future 6.0 (MARGAURA + StartupTN Certificate) and 1st Place at UI-DOPPELGANGER ’26 (KICKS).',
      heroHeadline: 'Two 1st-place finishes under pressure.',
      heroLead:
        'Captured two 1st-place trophies in 2026: winning the Future 6.0 CII Yi YUVA Finale with MARGAURA (receiving a StartupTN Certificate) and taking 1st Place at UI-DOPPELGANGER 2026 with KICKS.',
      deliverables: [
        'Future 6.0 1st Place & StartupTN Certificate — MARGAURA Flutter road-safety platform',
        'UI-DOPPELGANGER 2026 1st Place — KICKS React 19 + Tailwind CSS interactive storefront',
        'Rapid prototype-to-pitch execution under live finale judging constraints',
      ],
      previewImage: {
        src: '/assets/experience/hackathons-first-place/phase-4.jpg',
        alt: 'First place hackathon showcase for MARGAURA and KICKS interactive storefront',
        width: 1280,
        height: 800,
        caption: 'Two 1st Place Finishes · StartupTN Certified',
      },
      timelinePhases: [
        {
          id: 'first-margaura-safety',
          stepLabel: '01',
          timeframe: '2026 · Future 6.0',
          tocTitle: 'MARGAURA Routing',
          heading: 'Civic Road Safety Intelligence',
          roleSnapshot: 'Mobile & Backend Lead',
          focusArea: 'Flutter · Node.js · PostgreSQL',
          summary:
            'Designed MARGAURA for Future 6.0 to score road segments dynamically by safety risk and provide mode-specific guidance for walking, cycling, and driving.',
          highlights: [
            'Built color-coded safety risk segment maps in cross-platform Flutter',
            'Integrated Node.js/Express and PostgreSQL spatial safety persistence',
            'Tailored route alerts across walking, cycling, and driving modes',
          ],
          media: {
            src: '/assets/experience/hackathons-first-place/phase-1.jpg',
            alt: 'MARGAURA mobile road safety navigation and haptic guidance screens',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'first-margaura-win',
          stepLabel: '02',
          timeframe: '2026 · CII Yi Finale',
          tocTitle: 'Future 6.0 1st Place',
          heading: '1st Place & StartupTN Certificate',
          roleSnapshot: '1st Place Winner',
          focusArea: 'Semantic Haptics · Live Pitch',
          summary:
            'Added semantic haptic patterns for eyes-free hazard alerts and won 1st Place at the CII Yi YUVA Future 6.0 Finale along with official StartupTN recognition.',
          highlights: [
            'Won 1st Place at Future 6.0 (CII Yi YUVA Finale — Road Safety)',
            'Awarded StartupTN Certificate recognizing civic innovation impact',
            'Demonstrated live hazard reporting and haptic guidance to finale jury',
          ],
          media: {
            src: '/assets/experience/hackathons-first-place/phase-2.jpg',
            alt: 'MARGAURA live hazard detection and road safety mobile screens',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'first-kicks-craft',
          stepLabel: '03',
          timeframe: '2026 · UI-DOPPELGANGER',
          tocTitle: 'KICKS Storefront',
          heading: 'High-Craft Motion E-Commerce',
          roleSnapshot: 'Frontend Developer',
          focusArea: 'React 19 · TypeScript · Tailwind',
          summary:
            'Engineered KICKS for UI-DOPPELGANGER 2026—a responsive footwear storefront prioritizing crisp visual hierarchy, fluid micro-interactions, and global cart state.',
          highlights: [
            'Built pixel-accurate responsive storefront in React 19 & TypeScript',
            'Implemented animated product transitions and persistent cart drawer',
            'Delivered zero-lag tactile controls across desktop and mobile viewports',
          ],
          media: {
            src: '/assets/experience/hackathons-first-place/phase-3.jpg',
            alt: 'KICKS interactive sneaker e-commerce storefront UI showcase',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'first-kicks-trophy',
          stepLabel: '04',
          timeframe: '2026 · Winner Ship',
          tocTitle: 'UI-DOPPELGANGER 1st',
          heading: '1st Place & Live Deployment',
          roleSnapshot: '1st Place Winner',
          focusArea: 'kicks-drab-two.vercel.app',
          summary:
            'Secured 1st Place at UI-DOPPELGANGER 2026 and shipped KICKS publicly on Vercel as a live interactive frontend showcase.',
          highlights: [
            'Won 1st Place at UI-DOPPELGANGER 2026 against competing UI teams',
            'Deployed live production storefront at kicks-drab-two.vercel.app',
            'Open-sourced full frontend codebase on GitHub',
          ],
          media: {
            src: '/assets/experience/hackathons-first-place/phase-4.jpg',
            alt: 'Dual 1st-place hackathon showcase for MARGAURA and KICKS',
            width: 1280,
            height: 800,
          },
        },
      ],
      leadershipPillars: [
        {
          label: '01 · Future 6.0',
          title: '1st Place + StartupTN',
          detail: 'Top prize at CII Yi YUVA Finale for MARGAURA civic road safety with StartupTN certificate.',
        },
        {
          label: '02 · UI-DOPPELGANGER',
          title: '1st Place Storefront',
          detail: 'Won 1st Place in 2026 building KICKS with React 19, TypeScript, and fluid UI motion.',
        },
        {
          label: '03 · Build Speed',
          title: 'Prototype to Live Pitch',
          detail: 'Led mobile, backend, and frontend execution from architecture to live jury demo.',
        },
        {
          label: '04 · Tech Stack',
          title: 'Flutter · React 19 · Node',
          detail: 'Combined cross-platform mobile haptics, PostgreSQL APIs, and modern web animation.',
        },
      ],
      links: [
        { label: 'KICKS Live Demo', url: 'https://kicks-drab-two.vercel.app' },
        { label: 'MARGAURA Repo', url: 'https://github.com/Venkatasai6789/Margaura' },
      ],
    },
    {
      id: 'hackathons-podiums',
      indexLabel: '05',
      kind: 'Hackathon Podiums',
      title: 'National Podiums',
      organization: 'Karunya University · CHRONOVERSE ’26',
      role: 'Full-Stack & Computer Vision Developer',
      period: '2026',
      location: 'India',
      highlightMetric: '2nd & 3rd Place Prizes',
      summary:
        '2nd Prize at INNOVATRON ’26 for MediConnect and 3rd Place at CHRONOVERSE ’26 for Smart AI Parking.',
      heroHeadline: 'Clinical ops & real-time CV on national podiums.',
      heroLead:
        'Earned 2nd Prize at INNOVATRON 2026 (Karunya University) for MediConnect and 3rd Place at CHRONOVERSE ’26 for Smart AI-Powered Parking Management—each backed by automated tests and live telemetry.',
      deliverables: [
        'INNOVATRON 2026 (2nd Prize) — MediConnect with Leaflet maps, Recharts & Supabase RLS',
        'CHRONOVERSE ’26 (3rd Place) — 675-feature SVM parking classifier + 8 FastAPI endpoints',
        'Verified with Jest/Supertest suites and live WebSocket slot conflict handling',
      ],
      previewImage: {
        src: '/assets/experience/hackathons-podiums/phase-2.jpg',
        alt: 'MediConnect clinical operations and Smart AI Parking WebSocket dashboard preview',
        width: 1280,
        height: 800,
        caption: 'MediConnect (2nd) & Smart AI Parking (3rd)',
      },
      timelinePhases: [
        {
          id: 'podium-mediconnect-arch',
          stepLabel: '01',
          timeframe: '2026 · INNOVATRON',
          tocTitle: 'Clinical RBAC',
          heading: '3-Role Clinical Architecture',
          roleSnapshot: 'Full-Stack Developer',
          focusArea: 'Supabase RLS · React 18',
          summary:
            'Architected MediConnect around strict Patient, Doctor, and Admin isolation using Supabase Postgres Row-Level Security and an Express API layer.',
          highlights: [
            '3-role clinical portal enforcing Supabase Postgres RLS policies',
            'English & Tamil i18n accessibility for regional hospital operators',
            'Interactive clinic maps via Leaflet and operational Recharts analytics',
          ],
          media: {
            src: '/assets/experience/hackathons-podiums/phase-1.jpg',
            alt: 'MediConnect 3-role clinical RBAC and Supabase RLS dashboard preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'podium-innovatron-win',
          stepLabel: '02',
          timeframe: '2026 · 2nd Prize',
          tocTitle: 'INNOVATRON ’26',
          heading: '2nd Prize at Karunya University',
          roleSnapshot: '2nd Prize Winner',
          focusArea: 'Jest · Supertest · Clinical UI',
          summary:
            'Validated the MediConnect API surface with Jest and Supertest suites and won 2nd Prize at INNOVATRON 2026, Karunya University.',
          highlights: [
            'Secured 2nd Prize at INNOVATRON 2026, Karunya University',
            'Automated API integration tests verified via Jest and Supertest',
            'Delivered unified clinical triage and hospital capacity visibility',
          ],
          media: {
            src: '/assets/experience/hackathons-podiums/phase-2.jpg',
            alt: 'INNOVATRON 2026 and CHRONOVERSE 26 national podium builds collage',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'podium-parking-cv',
          stepLabel: '03',
          timeframe: '2026 · CHRONOVERSE',
          tocTitle: 'CV Slot Classifier',
          heading: '675-Feature SVM Occupancy Engine',
          roleSnapshot: 'Computer Vision Developer',
          focusArea: 'OpenCV · scikit-learn · FastAPI',
          summary:
            'Built a real-time parking occupancy classifier extracting 675 visual features per parking slot fed into a calibrated SVM over 8 FastAPI endpoints.',
          highlights: [
            '675 image features extracted per slot for SVM occupancy classification',
            '8 FastAPI REST endpoints managing lot state and slot reservations',
            'Zero-conflict booking checks guarding simultaneous driver claims',
          ],
          media: {
            src: '/assets/experience/hackathons-podiums/phase-3.jpg',
            alt: 'Smart AI Parking 675-feature computer vision slot detection pipeline preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'podium-chronoverse-win',
          stepLabel: '04',
          timeframe: '2026 · 3rd Place',
          tocTitle: 'CHRONOVERSE ’26',
          heading: '3rd Place Live WebSocket Grid',
          roleSnapshot: '3rd Place Winner',
          focusArea: 'WebSockets · Conflict Handling',
          summary:
            'Streamed live parking slot transitions over WebSockets to an operator map and won 3rd Place at CHRONOVERSE ’26.',
          highlights: [
            'Won 3rd Place at CHRONOVERSE ’26 national hackathon',
            'Real-time WebSocket map updating occupied and available bays live',
            'Published complete CV and FastAPI codebase on GitHub',
          ],
          media: {
            src: '/assets/experience/hackathons-podiums/phase-4.jpg',
            alt: 'Live WebSocket smart parking slot grid dashboard preview',
            width: 1280,
            height: 800,
          },
        },
      ],
      leadershipPillars: [
        {
          label: '01 · INNOVATRON ’26',
          title: '2nd Prize (Karunya)',
          detail: 'Awarded 2nd Prize for MediConnect clinical operations with English/Tamil i18n.',
        },
        {
          label: '02 · CHRONOVERSE ’26',
          title: '3rd Place (AI Parking)',
          detail: 'Won 3rd Place combining a 675-feature SVM classifier with live WebSocket slot mapping.',
        },
        {
          label: '03 · Verification',
          title: 'Jest & FastAPI Tested',
          detail: 'Backed clinical routes with Jest/Supertest and parking slots with conflict handling.',
        },
        {
          label: '04 · Tech Stack',
          title: 'React · Supabase · OpenCV',
          detail: 'Bridged full-stack web dashboards with real-time computer vision inference.',
        },
      ],
      links: [
        { label: 'MediConnect Repo', url: 'https://github.com/Venkatasai6789/MediConnect' },
        { label: 'Smart Parking Repo', url: 'https://github.com/Venkatasai6789/Smart-Parking-Slot' },
      ],
    },
    {
      id: 'smart-ir-patent',
      indexLabel: '06',
      kind: 'Published Patent',
      title: 'Smart IR Patent',
      organization: 'Indian Patent Office',
      role: 'Co-Inventor & Systems Architect',
      period: '2025',
      location: 'India',
      highlightMetric: 'No. 202541057483 A',
      summary:
        'Published Indian Patent Application No. 202541057483 A for the Smart IR Hub hardware-automation system.',
      heroHeadline: 'Hardware automation, published as patent.',
      heroLead:
        'Co-invented the Smart IR Hub architecture bridging embedded infrared control with networked automation, culminating in official publication by the Indian Patent Office (Application No. 202541057483 A).',
      deliverables: [
        'Official publication in the Indian Patent Journal (Application No. 202541057483 A)',
        'Hardware-software architecture for low-latency infrared device orchestration',
      ],
      previewImage: {
        src: '/assets/experience/smart-ir-patent/phase-2.jpg',
        alt: 'Smart IR Hub Indian Patent Application 202541057483 A technical showcase preview',
        width: 1280,
        height: 800,
        caption: 'Indian Patent Office · No. 202541057483 A',
      },
      timelinePhases: [
        {
          id: 'patent-problem-framing',
          stepLabel: '01',
          timeframe: 'Phase 01 · Research',
          tocTitle: 'IR Control Gap',
          heading: 'Legacy Infrared Fragmentation',
          roleSnapshot: 'Systems Researcher',
          focusArea: 'Legacy Appliance Telemetry',
          summary:
            'Identified the interoperability gap between standalone infrared-controlled appliances and modern networked automation without requiring expensive appliance replacement.',
          highlights: [
            'Analyzed multi-protocol IR carrier frequencies and line-of-sight limits',
            'Designed a unified hub concept bridging legacy IR receivers with IP control',
            'Defined low-latency command dispatch requirements for multi-device rooms',
          ],
          media: {
            src: '/assets/experience/smart-ir-patent/phase-1.jpg',
            alt: 'Smart IR Hub infrared signal mapping and architectural schematic preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'patent-hub-architecture',
          stepLabel: '02',
          timeframe: 'Phase 02 · Architecture',
          tocTitle: 'Smart IR Hub',
          heading: 'Embedded Hub Architecture',
          roleSnapshot: 'Co-Inventor & Architect',
          focusArea: 'Embedded IoT · IR Matrix',
          summary:
            'Architected the Smart IR Hub hardware-software stack combining compact omnidirectional infrared emission with deterministic command scheduling.',
          highlights: [
            '360-degree infrared emitter array housing for reliable room coverage',
            'Deterministic signal encoding and command queuing across appliances',
            'Modular firmware interface built for smart campus and home automation',
          ],
          media: {
            src: '/assets/experience/smart-ir-patent/phase-2.jpg',
            alt: 'Smart IR Hub hardware unit and exploded schematic blueprint render',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'patent-claims-filing',
          stepLabel: '03',
          timeframe: 'Phase 03 · Filing',
          tocTitle: 'Claims & Drafting',
          heading: 'Specification & Claim Drafting',
          roleSnapshot: 'Co-Inventor',
          focusArea: 'Technical Drawings & Claims',
          summary:
            'Authored technical system diagrams, operational flow specifications, and novelty claims detailing the Smart IR Hub control architecture for patent examination.',
          highlights: [
            'Documented hardware topology, block diagrams, and signal flow states',
            'Structured independent and dependent claims covering hub orchestration',
            'Submitted complete patent application to the Indian Patent Office',
          ],
          media: {
            src: '/assets/experience/smart-ir-patent/phase-3.jpg',
            alt: 'Patent specification diagram and technical claims blueprint preview',
            width: 1280,
            height: 800,
          },
        },
        {
          id: 'patent-journal-published',
          stepLabel: '04',
          timeframe: '2025 · Published',
          tocTitle: 'Patent Published',
          heading: 'Published · No. 202541057483 A',
          roleSnapshot: 'Published Co-Inventor',
          focusArea: 'Indian Patent Office',
          summary:
            'Officially published in the Indian Patent Journal under Application/Publication No. 202541057483 A, validating the Smart IR Hub technical contribution.',
          highlights: [
            'Official Indian Patent Journal Publication No. 202541057483 A',
            'Verified public record of hardware-software IoT systems invention',
            'Complements hands-on ESP32 and embedded firmware portfolio builds',
          ],
          media: {
            src: '/assets/experience/smart-ir-patent/phase-4.jpg',
            alt: 'Indian Patent Journal publication record showcase for 202541057483 A',
            width: 1280,
            height: 800,
          },
        },
      ],
      leadershipPillars: [
        {
          label: '01 · Publication No.',
          title: '202541057483 A',
          detail: 'Published in the official Indian Patent Office Journal for Smart IR Hub.',
        },
        {
          label: '02 · Contribution',
          title: 'Co-Inventor & Architect',
          detail: 'Co-designed the hardware-software architecture, signal flow, and technical claims.',
        },
        {
          label: '03 · Domain',
          title: 'Embedded IR Automation',
          detail: 'Bridges legacy infrared hardware with low-latency networked orchestration.',
        },
        {
          label: '04 · Continuity',
          title: 'Hardware to Cloud',
          detail: 'Pairs directly with ESP32 I2S/I2C firmware builds in Aprixia and P.U.L.S.E.',
        },
      ],
    },
  ] satisfies ExperienceAchievementItem[],
  skills: [
    {
      id: 'languages',
      indexLabel: '01',
      category: 'Languages',
      posterTitle: 'Polyglot Core',
      posterThesis: 'Strongly typed systems, async APIs, and cross-platform native logic.',
      posterAccentTag: '8 Core Languages',
      posterTone: 'obsidian',
      posterImage: {
        src: '/assets/skills/languages.webp',
        alt: 'Sculptural matte stone architectural code brackets sliced by an ember laser line on obsidian',
        width: 960,
        height: 1200,
      },
      featuredItems: ['Python', 'TypeScript', 'C#', 'Kotlin'],
      items: ['Python', 'TypeScript', 'JavaScript (ES6+)', 'C#', 'C++', 'Kotlin', 'Dart', 'SQL'],
    },
    {
      id: 'backend',
      indexLabel: '02',
      category: 'Backend & APIs',
      posterTitle: 'Resilient APIs',
      posterThesis: 'Tested FastAPI, Django & Node services built with strict auth and real-time streams.',
      posterAccentTag: 'REST · WebSockets · Auth',
      posterTone: 'crimson',
      posterImage: {
        src: '/assets/skills/backend.webp',
        alt: 'Minimalist plaster modular server node blocks and conduit channels on deep crimson',
        width: 960,
        height: 1200,
      },
      featuredItems: ['FastAPI', 'Django / DRF', 'WebSockets', 'Argon2id'],
      items: [
        'FastAPI',
        'Django / DRF',
        'Node.js',
        'Express',
        'Flask',
        'WebSockets',
        'SQLAlchemy',
        'Pydantic',
        'RBAC & JWT',
        'Argon2id',
      ],
    },
    {
      id: 'ai-ml',
      indexLabel: '03',
      category: 'AI, LLM & ML',
      posterTitle: 'Guarded Intelligence',
      posterThesis: 'RAG retrieval, acoustic transformers, vision tracking, and quantized edge models.',
      posterAccentTag: 'RAG · Vision · Edge AI',
      posterTone: 'obsidian',
      posterImage: {
        src: '/assets/skills/ai-ml.webp',
        alt: 'Sculptural matte plaster neural tensor prism intersected by a glowing vermilion scan plane on obsidian',
        width: 960,
        height: 1200,
      },
      featuredItems: ['RAG Pipelines', 'pgvector', 'PyTorch', 'TensorFlow Lite'],
      items: [
        'RAG Pipelines',
        'LLM Agents',
        'pgvector',
        'FAISS',
        'Gemini API',
        'PyTorch',
        'OpenCV',
        'YOLOv4 / YOLO11',
        'HuBERT',
        'TensorFlow Lite',
      ],
    },
    {
      id: 'frontend',
      indexLabel: '04',
      category: 'Frontend, UI & Motion',
      posterTitle: 'Kinetic Interfaces',
      posterThesis: 'Accessible React, Next.js & mobile UI paired with hardware-accelerated GSAP motion.',
      posterAccentTag: 'Web · Flutter · Android',
      posterTone: 'crimson',
      posterImage: {
        src: '/assets/skills/frontend-motion.webp',
        alt: 'Layered floating plaster UI viewport frames and smoked glass motion panels on deep crimson',
        width: 960,
        height: 1200,
      },
      featuredItems: ['React 19', 'Tailwind CSS', 'Flutter', 'GSAP'],
      items: [
        'React 19',
        'Next.js',
        'Tailwind CSS',
        'Vite',
        'Flutter',
        'Jetpack Compose',
        'GSAP',
        'Framer Motion',
        'Radix / Shadcn UI',
      ],
    },
    {
      id: 'data-devops',
      indexLabel: '05',
      category: 'Databases, DevOps & Testing',
      posterTitle: 'Verified Delivery',
      posterThesis: 'Relational & offline-first stores backed by containerized CI and automated test suites.',
      posterAccentTag: 'Data · CI/CD · QA',
      posterTone: 'obsidian',
      posterImage: {
        src: '/assets/skills/databases-devops.webp',
        alt: 'Stacked sculptural stone database cylinder discs and modular container blocks on obsidian',
        width: 960,
        height: 1200,
      },
      featuredItems: ['PostgreSQL', 'Docker', 'pytest', 'Playwright'],
      items: [
        'PostgreSQL',
        'Redis',
        'Supabase',
        'Firebase / Firestore',
        'SQLite',
        'MongoDB',
        'Docker',
        'GitHub Actions',
        'pytest',
        'Playwright',
      ],
    },
    {
      id: 'security-iot',
      indexLabel: '06',
      category: 'Security & Embedded IoT',
      posterTitle: 'Silicon To Guardrails',
      posterThesis: 'Forensics tooling, OS kiosk isolation, prompt defense, and ESP32 I2S/I2C firmware.',
      posterAccentTag: 'Forensics · Kiosk · ESP32',
      posterTone: 'crimson',
      posterImage: {
        src: '/assets/skills/security-iot.webp',
        alt: 'Tactile ceramic cryptographic shield monolith beside precision copper microcontroller pins on deep crimson',
        width: 960,
        height: 1200,
      },
      featuredItems: ['Prompt-Injection Guardrails', 'Ghidra', '.NET 8 / WinUI 3', 'ESP32 / PlatformIO'],
      items: [
        'Prompt-Injection Guardrails',
        'AES-256 Encryption',
        'Ghidra',
        'Wireshark',
        'Autopsy',
        '.NET 8 / WinUI 3',
        'ESP32 / PlatformIO',
        'I2S / I2C / SoftAP',
      ],
    },
  ] satisfies SkillGroup[],
  footer: {
    headlineLines: [
      'Systems Engineered',
      'From Silicon To Cloud.',
    ],
    lede: 'B.Tech Cyber Security undergraduate building tested Python/FastAPI backends, guarded LLM agents, Android forensics, and ESP32 IoT hardware — built to ship cleanly from prototype to production.',
    availabilityLabel: 'Open to SWE, Backend, Applied AI & Security Internships · India',
    cardTaglineLines: [
      'Engineering Guarded AI,',
      'Security & IoT Systems.',
    ],
    cardProofLine: '55+ Builds · 5+ Hackathon Wins · Indian Patent 202541057483 A',
    columns: [
      {
        id: 'explore',
        heading: 'Navigate',
        mobileLabel: 'Navigate',
        items: [
          { label: 'About', meta: '01', href: '/#about' },
          { label: 'Selected Projects', meta: '02', href: '/#projects' },
          { label: 'Experience & Awards', meta: '03', href: '/#experience' },
          { label: 'Technical Skills', meta: '04', href: '/#skills' },
          { label: 'Gallery Archive', meta: '05', href: '/#gallery' },
        ],
      },
      {
        id: 'connect',
        heading: 'Connect',
        mobileLabel: 'Connect',
        items: [
          {
            label: 'GitHub',
            meta: '@Venkatasai6789',
            href: 'https://github.com/Venkatasai6789',
            external: true,
            icon: 'github',
          },
          {
            label: 'LinkedIn',
            meta: 'ponaka-venkata-sai',
            href: 'https://linkedin.com/in/ponaka-venkata-sai',
            external: true,
            icon: 'linkedin',
          },
          {
            label: 'Email',
            meta: 'p.venkatasai07@gmail.com',
            href: 'mailto:p.venkatasai07@gmail.com',
            icon: 'mail',
          },
          {
            label: 'Phone',
            meta: '+91 7416186789',
            href: 'tel:+917416186789',
            icon: 'phone',
          },
        ],
      },
    ],
    locationMeta: 'Nellore, Andhra Pradesh, India · B.Tech Cyber Security',
    copyright: '©2026 Ponaka Venkata Sai. All rights reserved.',
  } satisfies FooterConfig,
  gallery: {
    phrase: 'Every event and build is a chance to explore, lead and ship.',
    items: [
      {
        id: 'gal-future-60',
        indexLabel: '01',
        title: 'Future 6.0 · 1st Place',
        eventContext: 'CII Yi YUVA Finale · StartupTN',
        category: 'Hackathons',
        year: '2026',
        caption:
          'Awarded 1st Place and official StartupTN Certificate for MARGAURA civic road-safety routing and eyes-free semantic haptics.',
        detailRoute: '/experience/hackathons-first-place',
        image: {
          src: '/assets/experience/hackathons-first-place.jpg',
          alt: 'First place hackathon trophy showcase featuring MARGAURA mobile navigation and KICKS storefront',
          width: 1280,
          height: 800,
        },
        tint: ['#161110', '#4c0f06', '#b71102', '#211917'],
      },
      {
        id: 'gal-kare-acm-portals',
        indexLabel: '02',
        title: 'KARE ACM Live Portals',
        eventContext: 'KARE ACM Student Chapter · Webmaster',
        category: 'Leadership',
        year: '2026',
        caption:
          'Promoted from Web Developer to Webmaster—shipping the official KARE ACM chapter hub and DSFRUTAR 2K26 registration portal.',
        detailRoute: '/experience/kare-acm-portals',
        image: {
          src: '/assets/experience/kare-acm-portals/phase-4.jpg',
          alt: 'Official KARE ACM chapter platform and DSFRUTAR 2K26 registration portal screens',
          width: 1280,
          height: 800,
        },
        tint: ['#0d0b0b', '#2b0a07', '#6a0c03', '#161110'],
      },
      {
        id: 'gal-national-podiums',
        indexLabel: '03',
        title: 'INNOVATRON & CHRONOVERSE',
        eventContext: 'Karunya University · National Podiums',
        category: 'Hackathons',
        year: '2026',
        caption:
          'Secured 2nd Prize at INNOVATRON 2026 (MediConnect) and 3rd Place at CHRONOVERSE ’26 (Smart AI Parking) with verified test suites.',
        detailRoute: '/experience/hackathons-podiums',
        image: {
          src: '/assets/experience/hackathons-podiums/phase-2.jpg',
          alt: 'INNOVATRON 2026 and CHRONOVERSE 26 national hackathon podium showcase',
          width: 1280,
          height: 800,
        },
        tint: ['#161110', '#6a0c03', '#e04412', '#211917'],
      },
      {
        id: 'gal-smart-ir-patent',
        indexLabel: '04',
        title: 'Smart IR Hub Patent',
        eventContext: 'Indian Patent Office · No. 202541057483 A',
        category: 'Patent & IoT',
        year: '2025',
        caption:
          'Published Indian Patent Application No. 202541057483 A bridging omnidirectional embedded infrared arrays with networked automation.',
        detailRoute: '/experience/smart-ir-patent',
        image: {
          src: '/assets/experience/smart-ir-patent/phase-2.jpg',
          alt: 'Smart IR Hub embedded hardware architecture and technical patent render',
          width: 1280,
          height: 800,
        },
        tint: ['#0a0808', '#4c0f06', '#b82909', '#161110'],
      },
      {
        id: 'gal-incident-response',
        indexLabel: '05',
        title: 'Incident Response AI',
        eventContext: 'Autonomous SRE & Guardrails',
        category: 'Systems',
        year: '2026',
        caption:
          '20-route FastAPI + pgvector HNSW RAG pipeline with Gemini 2.5 Flash triage, Telegram approvals, and 59 pytest chaos/security tests.',
        detailRoute: '/projects/incident-response',
        image: {
          src: '/assets/projects/incident-response-live.png',
          alt: 'Incident Response AI distributed service mesh topology and live fault-injection console',
          width: 1440,
          height: 900,
        },
        tint: ['#0d0b0b', '#6a0c03', '#ec4107', '#161110'],
      },
      {
        id: 'gal-scorecraft-workshops',
        indexLabel: '06',
        title: 'Scorecraft Workshops',
        eventContext: 'Scorecraft Club · Secretary',
        category: 'Leadership',
        year: '2025',
        caption:
          'Coordinated 2 competitive hackathons and 2 hands-on engineering workshops helping undergraduate teams turn classroom theory into demos.',
        detailRoute: '/experience/scorecraft-club',
        image: {
          src: '/assets/experience/scorecraft-club/phase-3.jpg',
          alt: 'Scorecraft Club competitive build sprints and technical workshop portal',
          width: 1280,
          height: 800,
        },
        tint: ['#161110', '#4c0f06', '#e41802', '#0d0b0b'],
      },
      {
        id: 'gal-aprixia-clinical',
        indexLabel: '07',
        title: 'Aprixia Acoustic ML',
        eventContext: '94.48% LOSO Balanced Accuracy',
        category: 'Systems',
        year: '2026',
        caption:
          'Air-gapped Childhood Apraxia of Speech screening uniting ESP32 I2S capture, openSMILE, and HuBERT embeddings across 86 backend tests.',
        detailRoute: '/projects/aprixia',
        image: {
          src: '/assets/projects/aprixia-dashboard.png',
          alt: 'Aprixia clinical dashboard tracking speech risk evaluations and acoustic metrics',
          width: 1024,
          height: 640,
        },
        tint: ['#0a0808', '#2b0a07', '#b71102', '#161110'],
      },
      {
        id: 'gal-kalasalingam-radio',
        indexLabel: '08',
        title: 'Kalasalingam Radio',
        eventContext: '48 FastAPI Routes · OTP 2FA',
        category: 'Leadership',
        year: '2026',
        caption:
          'University community radio web platform engineered with 6 FastAPI routers, email OTP 2FA, RBAC, audit logs, and live audio streaming.',
        detailRoute: '/experience/kalasalingam-radio',
        image: {
          src: '/assets/experience/kalasalingam-radio/phase-3.jpg',
          alt: 'Kalasalingam Community Radio live streaming interface and episode queue',
          width: 1280,
          height: 800,
        },
        tint: ['#161110', '#4c0f06', '#f67624', '#0d0b0b'],
      },
      {
        id: 'gal-sentinel-forensics',
        indexLabel: '09',
        title: 'Sentinel Forensics',
        eventContext: '16 Kotlin Modules · 12 TFLite',
        category: 'Systems',
        year: '2026',
        caption:
          'Zero-cloud Android digital forensics suite running SRM noise residuals, 2D DCT checks, and 12 quantized TFLite models offline.',
        detailRoute: '/projects/sentinel-forensics',
        image: {
          src: '/assets/projects/sentinel-dashboard.png',
          alt: 'Sentinel Forensics Android security hub and offline quick-scan modules',
          width: 1080,
          height: 2400,
        },
        tint: ['#0d0b0b', '#6a0c03', '#b82909', '#161110'],
      },
      {
        id: 'gal-ui-doppelganger',
        indexLabel: '10',
        title: 'UI-DOPPELGANGER 1st',
        eventContext: 'KICKS Storefront · 2026',
        category: 'Hackathons',
        year: '2026',
        caption:
          'Captured 1st Place at UI-DOPPELGANGER 2026 by crafting an interactive React 19 & Tailwind CSS footwear storefront under finale time limits.',
        detailRoute: '/experience/hackathons-first-place',
        image: {
          src: '/assets/experience/hackathons-first-place/phase-3.jpg',
          alt: 'KICKS interactive sneaker storefront awarded 1st place at UI-DOPPELGANGER 2026',
          width: 1280,
          height: 800,
        },
        tint: ['#161110', '#4c0f06', '#e04412', '#211917'],
      },
      {
        id: 'gal-klyro-kiosk',
        indexLabel: '11',
        title: 'Klyro Exam Kiosk',
        eventContext: 'WinUI 3 · 285 Passing Tests',
        category: 'Systems',
        year: '2026',
        caption:
          'Tamper-resistant Windows assessment browser with Dual-WebView Zero State-Loss recovery, 4-probe network health, and offline invigilator PIN.',
        detailRoute: '/projects/klyro',
        image: {
          src: '/assets/projects/klyro-invigilator.png',
          alt: 'Klyro offline invigilator PIN authorization overlay inside WinUI 3 kiosk browser',
          width: 1514,
          height: 1013,
        },
        tint: ['#0a0808', '#2b0a07', '#6a0c03', '#161110'],
      },
      {
        id: 'gal-pulse-iot',
        indexLabel: '12',
        title: 'P.U.L.S.E. IoT Bench',
        eventContext: 'ESP32-D0WD-V3 · 600 ms Telemetry',
        category: 'Patent & IoT',
        year: '2026',
        caption:
          'Physical ESP32 capacitive soil and DHT11 hardware node streaming 600 ms telemetry via SoftAP/mDNS to an offline-first Flutter client.',
        detailRoute: '/projects/pulse',
        image: {
          src: '/assets/projects/pulse-hardware.jpg',
          alt: 'Physical ESP32 hardware prototype showing live soil moisture status on 16x2 I2C LCD',
          width: 1280,
          height: 960,
        },
        tint: ['#161110', '#4c0f06', '#ec4107', '#0d0b0b'],
      },
      {
        id: 'gal-acm-event-ops',
        indexLabel: '13',
        title: 'ACM Campus Hackathons',
        eventContext: '4 Hackathons · 2 Workshops',
        category: 'Leadership',
        year: '2025',
        caption:
          'Organized four campus hackathons and two technical bootcamps—coordinating participant check-ins, mentoring desks, and judging tracks.',
        detailRoute: '/experience/kare-acm-portals',
        image: {
          src: '/assets/experience/kare-acm-portals/phase-2.jpg',
          alt: 'Campus hackathon and workshop check-in operations dashboard',
          width: 1280,
          height: 800,
        },
        tint: ['#0d0b0b', '#6a0c03', '#e41802', '#161110'],
      },
      {
        id: 'gal-scorecraft-gate',
        indexLabel: '14',
        title: 'Scorecraft GATE Exams',
        eventContext: 'Competitive CS Rigor · 2026',
        category: 'Leadership',
        year: '2026',
        caption:
          'Conducted two full-length competitive GATE mock examinations and peer problem-breakdown sessions across core Computer Science fundamentals.',
        detailRoute: '/experience/scorecraft-club',
        image: {
          src: '/assets/experience/scorecraft-club/phase-4.jpg',
          alt: 'Scorecraft Club GATE mock examination analytics and review interface',
          width: 1280,
          height: 800,
        },
        tint: ['#161110', '#2b0a07', '#b71102', '#0a0808'],
      },
    ],
  } satisfies GalleryConfig,
} as const;
