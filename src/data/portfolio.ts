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

export interface MilestoneLogo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface MelonMilestoneItem {
  id: string;
  title: string;
  summary: string;
  period: string;
  logo: MilestoneLogo;
}

export type SkillCategoryId =
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'ai-llm'
  | 'iot'
  | 'tools';

export interface SkillGroup {
  id: SkillCategoryId;
  indexLabel: string;
  category: string;
  posterTitle: string;
  posterThesis: string;
  posterAccentTag: string;
  posterTone: 'obsidian' | 'crimson' | 'alabaster';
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
  to?: string;
  href?: string;
  download?: string;
  external?: boolean;
  ariaLabel?: string;
  icon?: FooterChannelIconId;
  meta?: string;
}

export interface FooterSocialItem {
  label: string;
  href: string;
  ariaLabel?: string;
}

export interface FooterColumn {
  id: 'explore' | 'connect';
  heading: string;
  items: FooterLinkItem[];
}

export interface FooterConfig {
  columns: FooterColumn[];
  socials: FooterSocialItem[];
  copyright: string;
}

export type GalleryProjectId =
  | 'incident-response'
  | 'prosoda'
  | 'sentinel-forensics'
  | 'pulse'
  | 'netfuse'
  | 'kicks'
  | 'kalasalingam-radio';

export type GalleryCategory =
  | 'Incident Response AI'
  | 'Prosoda'
  | 'Sentinel Forensics'
  | 'P.U.L.S.E.'
  | 'NetFuse'
  | 'KICKS'
  | 'Kalasalingam Radio';

export interface GalleryProjectFilter {
  id: 'all' | GalleryProjectId;
  label: string;
  count: string;
}

export interface GalleryItem {
  id: string;
  indexLabel: string;
  projectId: GalleryProjectId;
  projectTitle: GalleryCategory;
  title: string;
  eventContext: string;
  category: GalleryCategory;
  year: string;
  caption: string;
  detailRoute: string;
  thumbSrc: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  tint: readonly [string, string, string, string];
}

export interface GalleryConfig {
  phraseLines: readonly [string, string];
  phrase: string;
  projects: readonly GalleryProjectFilter[];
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
    instagram: 'https://www.instagram.com/venkata_sai6789?evlk=MXFxM3BhbmZldG10dA==',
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
      id: 'prosoda',
      title: 'Prosoda',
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
        'Prosoda bridges calibrated hardware speech capture and transformer acoustic representation learning for Childhood Apraxia of Speech screening. An ESP32 + INMP441 I2S MEMS microphone captures 16 kHz mono PCM speech locally, feeding an 856-dimension feature pipeline (openSMILE eGeMAPSv02 + HuBERT layer-9 embeddings) exposed over 30+ FastAPI endpoints to a clinical React 19 dashboard.',
      boldOverview:
        'Prosoda bridges calibrated ESP32 hardware voice capture and transformer acoustic representation learning to deliver Childhood Apraxia of Speech screening completely offline on clinical premises.',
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
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/prosoda-clinical-overview.png',
          alt: 'Prosoda clinical overview studio poster displaying pediatric speech screening metrics and recent assessments',
          width: 2400,
          height: 1800,
          caption: 'Clinical overview dashboard tracking screenings and elevated CAS flags',
          frameless: true,
        },
        {
          src: '/assets/projects/prosoda-macbook-mockup.png',
          alt: 'Prosoda clinical interface presented on a Space Black MacBook Pro studio hardware mockup',
          width: 2400,
          height: 1800,
          caption: 'Prosoda clinical workstation interface in studio hardware context',
          frameless: true,
        },
        {
          src: '/assets/projects/prosoda-acoustic-laboratory.png',
          alt: 'Prosoda acoustic laboratory displaying synchronized waveform, 64-band Log-Mel spectrogram, and pYIN F0 pitch contour',
          width: 2400,
          height: 1800,
          caption: 'Acoustic laboratory waveform, Log-Mel spectrogram, and pYIN pitch contour',
          frameless: true,
        },
        {
          src: '/assets/projects/prosoda-case-study-hero.png',
          alt: 'Prosoda editorial case study cover featuring floating frosted clinical interface over cerulean horizon',
          width: 2400,
          height: 1800,
          caption: 'Editorial case study showcase and frosted clinical interface framing',
          frameless: true,
        },
        {
          src: '/assets/projects/prosoda-modular-bento.png',
          alt: 'Prosoda modular detail bento showcasing Assessment Volume and Pitch / Prosody radar comparison',
          width: 2400,
          height: 1800,
          caption: 'Modular detail system with Assessment Volume and Pitch / Prosody radar comparison',
          frameless: true,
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
      framelessStage: true,
      screenshots: [
        {
          src: '/assets/projects/klyro-welcome.png',
          alt: 'Klyro startup diagnostic and welcome experience screen',
          width: 1514,
          height: 1013,
          caption: 'Pre-exam posture verification & diagnostic welcome interface',
          frameless: true,
        },
        {
          src: '/assets/projects/klyro-invigilator.png',
          alt: 'Klyro offline invigilator PIN authorization modal over WinUI 3 dark desktop shell',
          width: 1514,
          height: 1013,
          caption: 'Offline exam hall invigilator PIN authorization overlay',
          frameless: true,
        },
        {
          src: '/assets/projects/klyro-test.png',
          alt: 'Klyro isolated WebView2 secure coding assessment workspace',
          width: 1536,
          height: 1024,
          caption: 'Dual-WebView isolated assessment surface with OS kiosk enforcement',
          frameless: true,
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
  experiences: [
    {
      id: 'kare-acm',
      title: 'KARE ACM Student Chapter',
      summary: 'Web Developer → Webmaster · Conducted 4 hackathons & 2 workshops',
      period: 'Nov 2025 – Present',
      logo: {
        src: '/assets/experience/logos/kare-acm.png',
        alt: 'KARE ACM Student Chapter logo',
        width: 300,
        height: 300,
      },
    },
    {
      id: 'scorecraft-club',
      title: 'Scorecraft Club',
      summary: 'UI/UX Designer · Organized 1 hackathon & 2 competitive GATE exams',
      period: 'Sep 2025 – Jul 2026',
      logo: {
        src: '/assets/experience/logos/scorecraft.png',
        alt: 'Scorecraft Club logo',
        width: 256,
        height: 256,
      },
    },
    {
      id: 'kalasalingam-radio',
      title: 'Kalasalingam Community Radio',
      summary: 'Full-Stack Developer · Built 88.4 MHz campus radio platform & FastAPI CMS',
      period: '2026',
      logo: {
        src: '/assets/experience/logos/kalasalingam-radio.png',
        alt: 'Kalasalingam Community Radio 88.4 MHz logo',
        width: 256,
        height: 256,
      },
    },
  ] satisfies MelonMilestoneItem[],
  achievements: [
    {
      id: 'future-6-national',
      title: 'Future 6.0 National Hackathon',
      summary: '1st Place Winner · National hackathon in Hosur (MARGAURA road safety)',
      period: '2026',
      logo: {
        src: '/assets/experience/logos/future-6.jpg',
        alt: 'YUVA Future 6.0 logo',
        width: 512,
        height: 512,
      },
    },
    {
      id: 'karunya-innovatron',
      title: 'Karunya University, Coimbatore',
      summary: '2nd Prize (₹5,000 Cash Prize) · INNOVATRON ’26 healthcare platform',
      period: '2026',
      logo: {
        src: '/assets/experience/logos/karunya.png',
        alt: 'Karunya University emblem',
        width: 512,
        height: 512,
      },
    },
    {
      id: 'kare-internal-hackathons',
      title: 'Kalasalingam University (KARE)',
      summary: '3× Internal Hackathon Winner · Campus engineering competition podiums',
      period: '2025 – 2026',
      logo: {
        src: '/assets/experience/logos/kare-university.png',
        alt: 'Kalasalingam Academy of Research and Education emblem',
        width: 256,
        height: 256,
      },
    },
    {
      id: 'smart-ir-patent',
      title: 'Smart IR Hub — Indian Patent',
      summary: 'Published Co-Inventor · Indian Patent Application No. 202541057483 A',
      period: '2025',
      logo: {
        src: '/assets/experience/logos/ipindia-patents.png',
        alt: 'Intellectual Property India Patents emblem',
        width: 256,
        height: 256,
      },
    },
  ] satisfies MelonMilestoneItem[],
  skills: [
    {
      id: 'frontend',
      indexLabel: '01',
      category: 'Frontend, Mobile & Motion',
      posterTitle: 'Kinetic Interfaces',
      posterThesis: 'Responsive web and Flutter UI paired with component systems and smooth motion.',
      posterAccentTag: 'Web · Flutter · Motion',
      posterTone: 'alabaster',
      posterImage: {
        src: '/assets/skills/frontend-motion-v2.webp',
        alt: 'Obsidian desktop display, smartphone mockup, and frosted cubic-bezier UI tiles orbited by a crimson motion spline overlapping bold MOTION typography on warm alabaster',
        width: 960,
        height: 1200,
      },
      featuredItems: ['React', 'Flutter', 'GSAP', 'shadcn/ui'],
      items: [
        'HTML',
        'CSS',
        'JavaScript',
        'React',
        'shadcn/ui',
        'GSAP',
        'Framer Motion',
        'Flutter',
        'ingotUI',
      ],
    },
    {
      id: 'backend',
      indexLabel: '02',
      category: 'Backend & Load Balancing',
      posterTitle: 'Resilient APIs',
      posterThesis: 'Python APIs, real-time WebSockets, ML app interfaces, and Nginx load balancing.',
      posterAccentTag: 'APIs · WebSockets · Nginx',
      posterTone: 'obsidian',
      posterImage: {
        src: '/assets/skills/backend-v2.webp',
        alt: 'Balanced obsidian beam supporting a crimson API gateway monolith, queue modules, and warm-titanium server blades linked by glowing red routing arcs overlapping bold BALANCING typography on obsidian',
        width: 960,
        height: 1200,
      },
      featuredItems: ['FastAPI', 'Flask', 'WebSockets', 'Nginx'],
      items: [
        'FastAPI',
        'Flask',
        'WebSockets',
        'Gradio',
        'Nginx',
      ],
    },
    {
      id: 'databases',
      indexLabel: '03',
      category: 'Databases & Vector Stores',
      posterTitle: 'Structured & Vector Data',
      posterThesis: 'Relational, document, cloud-synced, and vector databases for apps and RAG.',
      posterAccentTag: 'SQL · NoSQL · Vector DB',
      posterTone: 'alabaster',
      posterImage: {
        src: '/assets/skills/databases-devops-v2.webp',
        alt: 'Stacked obsidian and warm-titanium database discs orbited by a continuous crimson ring linking vector cubes, an octahedron, diamond nodes, and a smoked-glass record card below bold VECTORS typography on warm alabaster',
        width: 960,
        height: 1200,
      },
      featuredItems: ['SQL', 'MongoDB', 'Supabase', 'ChromaDB'],
      items: [
        'SQL',
        'MongoDB',
        'Supabase',
        'Firebase',
        'ChromaDB',
      ],
    },
    {
      id: 'ai-llm',
      indexLabel: '04',
      category: 'LLMs & Applied AI',
      posterTitle: 'Grounded Intelligence',
      posterThesis: 'Retrieval-augmented workflows, semantic embeddings, and reusable agentic skills.',
      posterAccentTag: 'RAG · LangChain · Agents',
      posterTone: 'obsidian',
      posterImage: {
        src: '/assets/skills/ai-ml-v2.webp',
        alt: 'Human hand reaching toward a matte-obsidian robotic hand across a glowing crimson diamond node surrounded by bokeh dark-glass LangChain, Embeddings, RAG, and Agentic Skills icon tiles below bold APPLIED AI typography',
        width: 960,
        height: 1200,
      },
      featuredItems: ['RAG', 'Embeddings', 'LangChain', 'Agentic Skills Builder'],
      items: [
        'RAG',
        'Embeddings',
        'LangChain',
        'Agentic Skills Builder',
      ],
    },
    {
      id: 'iot',
      indexLabel: '05',
      category: 'Embedded Systems & IoT',
      posterTitle: 'Hardware To Software',
      posterThesis: 'Direct ESP and Arduino Uno integration with local communication and Blynk control.',
      posterAccentTag: 'ESP · Uno · Integration',
      posterTone: 'alabaster',
      posterImage: {
        src: '/assets/skills/security-iot-v2.webp',
        alt: 'Matte-obsidian robotic hand holding a custom black ESP32 microcontroller board with crimson wireless telemetry arcs linked through a diamond node to a smoked-glass sensor card beside bold IoT SYSTEMS typography on warm alabaster',
        width: 960,
        height: 1200,
      },
      featuredItems: ['ESP32 / ESP Boards', 'Arduino Uno', 'Blynk'],
      items: [
        'ESP32 / ESP Boards',
        'Arduino Uno',
        'Direct Hardware–Software Integration',
        'Local REST / SoftAP Telemetry',
        'Blynk',
      ],
    },
    {
      id: 'tools',
      indexLabel: '06',
      category: 'Tools & Design Workflow',
      posterTitle: 'Build & Design Stack',
      posterThesis: 'Version control, AI-assisted coding environments, and rapid UI design tools.',
      posterAccentTag: 'Dev · AI · Design',
      posterTone: 'obsidian',
      posterImage: {
        src: '/assets/skills/languages-v2.webp',
        alt: 'Classical warm-alabaster marble thinker behind an open obsidian laptop linked through a crimson diamond node to bokeh Git, Figma, code, and AI terminal icon tiles overlapping bold WORKFLOW typography on obsidian',
        width: 960,
        height: 1200,
      },
      featuredItems: ['Git', 'VS Code', 'Figma', 'Google Stitch'],
      items: [
        'Git',
        'VS Code',
        'Antigravity',
        'Codex',
        'Figma',
        'Google Stitch',
        'Canva',
      ],
    },
  ] satisfies SkillGroup[],
  footer: {
    columns: [
      {
        id: 'explore',
        heading: 'EXPLORE',
        items: [
          { label: 'About', href: '/#about' },
          { label: 'Projects', href: '/#projects' },
          { label: 'Experience', href: '/#experience' },
          { label: 'Skills', href: '/#skills' },
          { label: 'Gallery', href: '/#gallery' },
        ],
      },
      {
        id: 'connect',
        heading: 'CONNECT',
        items: [
          { label: 'Contact', to: '/contact' },
          {
            label: 'Resume',
            href: '/resume/Ponaka-Venkata-Sai-Resume.pdf',
            download: 'Ponaka-Venkata-Sai-Resume.pdf',
            ariaLabel: 'Download Resume PDF',
          },
          {
            label: 'Email',
            href: 'mailto:p.venkatasai07@gmail.com',
            ariaLabel: 'Email p.venkatasai07@gmail.com',
          },
          {
            label: 'Phone',
            href: 'tel:+917416186789',
            ariaLabel: 'Call +91 7416186789',
          },
        ],
      },
    ],
    socials: [
      {
        label: 'GitHub',
        href: 'https://github.com/Venkatasai6789',
        ariaLabel: 'GitHub profile',
      },
      {
        label: 'LinkedIn',
        href: 'https://linkedin.com/in/ponaka-venkata-sai',
        ariaLabel: 'LinkedIn profile',
      },
      {
        label: 'Instagram',
        href: 'https://www.instagram.com/venkata_sai6789?evlk=MXFxM3BhbmZldG10dA==',
        ariaLabel: 'Instagram profile',
      },
    ],
    copyright: '© Ponaka Venkata Sai, 2026',
  } satisfies FooterConfig,
  gallery: {
    phraseLines: [
      'Every event and build is a',
      'chance to explore, lead and ship.',
    ],
    phrase: 'Every event and build is a chance to explore, lead and ship.',
    projects: [
      { id: 'all', label: 'All Posters', count: '35' },
      { id: 'incident-response', label: 'Incident Response AI', count: '05' },
      { id: 'prosoda', label: 'Prosoda', count: '05' },
      { id: 'sentinel-forensics', label: 'Sentinel Forensics', count: '05' },
      { id: 'pulse', label: 'P.U.L.S.E.', count: '05' },
      { id: 'netfuse', label: 'NetFuse', count: '05' },
      { id: 'kicks', label: 'KICKS', count: '05' },
      { id: 'kalasalingam-radio', label: 'Kalasalingam Radio', count: '05' },
    ],
    items: [
      // Wave 1 — Hero Posters (01–06)
      {
        id: 'gal-aurora-hero',
        indexLabel: '01',
        projectId: 'incident-response',
        projectTitle: 'Incident Response AI',
        title: 'Aurora SRE Mesh',
        eventContext: 'Autonomous Alert Triage · Telegram 2FA',
        category: 'Incident Response AI',
        year: '2026',
        caption:
          'Aurora SRE autonomous incident engine uniting live distributed service mesh topology with human-in-the-loop Telegram 2FA remediation approval.',
        detailRoute: '/projects/incident-response',
        thumbSrc: '/assets/gallery/aurora-sre-hero.webp',
        image: {
          src: '/assets/projects/aurora-sre-hero.png',
          alt: 'Aurora SRE Autonomous Incident Response platform displaying distributed service mesh topology and live Telegram 2FA approval gate',
          width: 1448,
          height: 1086,
        },
        tint: ['#132528', '#0f2c32', '#0f3435', '#153742'],
      },
      {
        id: 'gal-sentinel-hero',
        indexLabel: '02',
        projectId: 'sentinel-forensics',
        projectTitle: 'Sentinel Forensics',
        title: 'Security Suite Hub',
        eventContext: '16 Kotlin Modules · Offline TFLite',
        category: 'Sentinel Forensics',
        year: '2026',
        caption:
          'On-device Android security dashboard uniting 100% posture monitoring with six offline forensic scan domains and zero forced cloud uploads.',
        detailRoute: '/projects/sentinel-forensics',
        thumbSrc: '/assets/gallery/sentinel-hero.webp',
        image: {
          src: '/assets/projects/sentinel-hero.png',
          alt: 'Sentinel Forensics Android security suite home dashboard displaying 100 protection score and six local quick-scan forensic modules',
          width: 1448,
          height: 1086,
        },
        tint: ['#dce2f2', '#dde3f2', '#dee3f3', '#dbe2f2'],
      },
      {
        id: 'gal-pulse-hero',
        indexLabel: '03',
        projectId: 'pulse',
        projectTitle: 'P.U.L.S.E.',
        title: 'Habitat Intelligence',
        eventContext: 'Flutter · ESP32 · Gemini Advisory',
        category: 'P.U.L.S.E.',
        year: '2026',
        caption:
          'Pollinator Habitat Intelligence ecosystem uniting offline-first Flutter field monitoring, ESP32 sensor telemetry, and advisory-only Gemini insights.',
        detailRoute: '/projects/pulse',
        thumbSrc: '/assets/gallery/pulse-hero.webp',
        image: {
          src: '/assets/projects/pulse-hero.png',
          alt: 'P.U.L.S.E. Pollinator Habitat Intelligence showcase displaying five mobile views across field monitoring, PHI scoring, ESP32 telemetry, and Gemini AI insights',
          width: 1448,
          height: 1086,
        },
        tint: ['#dcdbcd', '#e9e6dd', '#c4c9b6', '#d2d6ca'],
      },
      {
        id: 'gal-netfuse-hero',
        indexLabel: '04',
        projectId: 'netfuse',
        projectTitle: 'NetFuse',
        title: 'Bonded Speed Gauge',
        eventContext: '159 Mbps · Wi-Fi + 5G Live Probe',
        category: 'NetFuse',
        year: '2026',
        caption:
          'Live 159 Mbps bonded throughput combining Wi-Fi (75.6 Mbps) and Airtel 5G (83.3 Mbps) at 28 ms latency inside the Frost Light client.',
        detailRoute: '/projects/netfuse',
        thumbSrc: '/assets/gallery/netfuse-hero.webp',
        image: {
          src: '/assets/projects/netfuse-hero.png',
          alt: 'NetFuse Light Theme Speed Dashboard held in hand displaying 159 Mbps bonded download, 32.7 Mbps upload, 28 ms latency, and live combined Wi-Fi plus Airtel 5G telemetry',
          width: 1448,
          height: 1086,
        },
        tint: ['#d7dcef', '#e3e6f4', '#93959c', '#d9dce6'],
      },
      {
        id: 'gal-kicks-hero',
        indexLabel: '05',
        projectId: 'kicks',
        projectTitle: 'KICKS',
        title: '1st Place Showcase',
        eventContext: 'UI-DOPPELGANGER ’26 · ₹7,000 Prize',
        category: 'KICKS',
        year: '2026',
        caption:
          '1st Place Champion UI-DOPPELGANGER ’26 winner showcase pairing the KICKS kinetic storefront with the ₹7,000 championship award.',
        detailRoute: '/projects/kicks',
        thumbSrc: '/assets/gallery/kicks-hero.webp',
        image: {
          src: '/assets/projects/kicks-hero.png',
          alt: 'KICKS First Prize Showcase presenting the desktop STEP INTO GREATNESS storefront beside the GFG Club UI Doppler 1st Place medal and 7,000 rupee prize award',
          width: 1448,
          height: 1086,
        },
        tint: ['#2d2f4f', '#322b34', '#474660', '#46374b'],
      },
      {
        id: 'gal-radio-hero',
        indexLabel: '06',
        projectId: 'kalasalingam-radio',
        projectTitle: 'Kalasalingam Radio',
        title: '88.4 MHz Identity',
        eventContext: 'Public Sans · Community Radio',
        category: 'Kalasalingam Radio',
        year: '2026',
        caption:
          'Public Sans and #025ba9/#f48927 institutional identity paired with the 88.4 MHz Voice of Kalasalingam University hero experience.',
        detailRoute: '/projects/kalasalingam-radio',
        thumbSrc: '/assets/gallery/radio-hero.webp',
        image: {
          src: '/assets/projects/radio-hero.png',
          alt: 'Kalasalingam Radio 88.4 MHz Public Sans design system tokens (#025ba9, #f48927, #f8f9fa) paired with the hero header and Listen Now CTA',
          width: 1448,
          height: 1086,
        },
        tint: ['#d28d53', '#cfa481', '#477091', '#316693'],
      },
      // Wave 2 — Core Experience Posters (07–12)
      {
        id: 'gal-aurora-observability',
        indexLabel: '07',
        projectId: 'incident-response',
        projectTitle: 'Incident Response AI',
        title: 'Day & Night Console',
        eventContext: 'Dual-Theme Token Parity',
        category: 'Incident Response AI',
        year: '2026',
        caption:
          'Adaptive Light and Dark observability console built in React 19 with synchronized SLO, alert noise, and service-mesh state.',
        detailRoute: '/projects/incident-response',
        thumbSrc: '/assets/gallery/aurora-sre-observability.webp',
        image: {
          src: '/assets/projects/aurora-sre-observability.png',
          alt: 'Aurora SRE dual-theme Day and Night Observability views showing Light and Dark adaptive UI token parity',
          width: 1448,
          height: 1086,
        },
        tint: ['#798385', '#2a4244', '#2a4245', '#0b272d'],
      },
      {
        id: 'gal-sentinel-guards',
        indexLabel: '08',
        projectId: 'sentinel-forensics',
        projectTitle: 'Sentinel Forensics',
        title: 'Call Shield & Vault',
        eventContext: '131.1-Bit Entropy Protection',
        category: 'Sentinel Forensics',
        year: '2026',
        caption:
          'Manipulated-media detection onboarding paired with real-time Call Shield scam screening and an Android Keystore password vault.',
        detailRoute: '/projects/sentinel-forensics',
        thumbSrc: '/assets/gallery/sentinel-suite-guards.webp',
        image: {
          src: '/assets/projects/sentinel-suite-guards.png',
          alt: 'Sentinel Forensics showcase featuring manipulated-media detection onboarding, real-time Call Shield scam screening, and 131.1-bit Password Vault strength auditor',
          width: 1448,
          height: 1086,
        },
        tint: ['#a9b9db', '#c1cdea', '#b6c3de', '#a0b0d6'],
      },
      {
        id: 'gal-pulse-dashboard',
        indexLabel: '09',
        projectId: 'pulse',
        projectTitle: 'P.U.L.S.E.',
        title: 'Action Dashboard',
        eventContext: 'Site KPIs & PHI Classification',
        category: 'P.U.L.S.E.',
        year: '2026',
        caption:
          'Field data to habitat action: site KPI summary, Step 2 shelter and water assessment controls, and instant PHI classification.',
        detailRoute: '/projects/pulse',
        thumbSrc: '/assets/gallery/pulse-action-dashboard.webp',
        image: {
          src: '/assets/projects/pulse-action-dashboard.png',
          alt: 'P.U.L.S.E. Habitat Action Dashboard displaying Home KPI cards, PHI gauge results, and Step 2 shelter and water assessment controls',
          width: 1448,
          height: 1086,
        },
        tint: ['#ddd8cc', '#e6e5d6', '#a8a88b', '#d5d7ca'],
      },
      {
        id: 'gal-netfuse-overview',
        indexLabel: '10',
        projectId: 'netfuse',
        projectTitle: 'NetFuse',
        title: 'Connection Bonding',
        eventContext: 'HTTP Boost · Media3 Player',
        category: 'NetFuse',
        year: '2026',
        caption:
          'Multi-link Wi-Fi and 5G bonding, HTTP/BitTorrent chunk boost, 219 Mbps link probing, and adaptive Media3 buffer telemetry.',
        detailRoute: '/projects/netfuse',
        thumbSrc: '/assets/gallery/netfuse-overview.webp',
        image: {
          src: '/assets/projects/netfuse-overview.png',
          alt: 'NetFuse Bond Your Connections showcase highlighting multi-link bonding, HTTP and torrent boost, Links speed test at 219 Mbps down, and Media3 4K multi-link video player',
          width: 1470,
          height: 1070,
        },
        tint: ['#d6daf0', '#d4dae0', '#e6e9f8', '#e7eaf7'],
      },
      {
        id: 'gal-kicks-editorial',
        indexLabel: '11',
        projectId: 'kicks',
        projectTitle: 'KICKS',
        title: 'Editorial Hierarchy',
        eventContext: 'STEP INTO GREATNESS · Archive',
        category: 'KICKS',
        year: '2026',
        caption:
          'Brutalist editorial UI hierarchy spanning STEP INTO GREATNESS hero, Curated Drops, The Art of the Sneaker, and 001 // Archive rail.',
        detailRoute: '/projects/kicks',
        thumbSrc: '/assets/gallery/kicks-editorial.webp',
        image: {
          src: '/assets/projects/kicks-editorial.png',
          alt: 'KICKS Editorial Sneaker Showcase displaying STEP INTO GREATNESS hero, CURATED FOR THE BOLD drop grid, THE ART OF THE SNEAKER feature, 001 Archive rail, and Philosophy footer',
          width: 1448,
          height: 1086,
        },
        tint: ['#474c58', '#6c5d4d', '#5d252d', '#636364'],
      },
      {
        id: 'gal-radio-website',
        indexLabel: '12',
        projectId: 'kalasalingam-radio',
        projectTitle: 'Kalasalingam Radio',
        title: 'Public Broadcast Site',
        eventContext: 'radio.kalasalingam.ac.in',
        category: 'Kalasalingam Radio',
        year: '2026',
        caption:
          'Live campus radio web platform presenting station mission, 88.4 MHz coverage, RJ voices behind the mic, and listener updates.',
        detailRoute: '/projects/kalasalingam-radio',
        thumbSrc: '/assets/gallery/radio-website-mockup.webp',
        image: {
          src: '/assets/projects/radio-website-mockup.png',
          alt: 'Live Kalasalingam Radio public site (radio.kalasalingam.ac.in) highlighting 88.4 MHz coverage, station mission, RJ team profiles, and listener testimonials',
          width: 1448,
          height: 1086,
        },
        tint: ['#939395', '#a7aab3', '#adaeb2', '#c6c0bf'],
      },
      // Wave 3 — Deep Technical Showcase Posters (13–18)
      {
        id: 'gal-aurora-recovery',
        indexLabel: '13',
        projectId: 'incident-response',
        projectTitle: 'Incident Response AI',
        title: 'Zero-Blast Recovery',
        eventContext: '6-Stage Pipeline · 1.4s MTTR',
        category: 'Incident Response AI',
        year: '2026',
        caption:
          'Zero-blast-radius 6-stage remediation pipeline pairing pgvector HNSW SOP retrieval with sub-2s Gemini triage and MTTR analytics.',
        detailRoute: '/projects/incident-response',
        thumbSrc: '/assets/gallery/aurora-sre-recovery.webp',
        image: {
          src: '/assets/projects/aurora-sre-recovery.png',
          alt: 'Aurora SRE Zero-Blast-Radius Engine displaying sub-2s AI triage, 6-stage remediation pipeline, and 1.4s MTTR SLO analytics',
          width: 1448,
          height: 1086,
        },
        tint: ['#162a2b', '#0f262c', '#1b423d', '#122329'],
      },
      {
        id: 'gal-sentinel-antivirus',
        indexLabel: '14',
        projectId: 'sentinel-forensics',
        projectTitle: 'Sentinel Forensics',
        title: 'Antivirus & Photo ELA',
        eventContext: '14,850 Signatures · EXIF Audit',
        category: 'Sentinel Forensics',
        year: '2026',
        caption:
          'Offline 14,850-signature device antivirus scanner paired with 92%-confidence AI-generated photo forensics and EXIF analysis.',
        detailRoute: '/projects/sentinel-forensics',
        thumbSrc: '/assets/gallery/sentinel-antivirus-photo.webp',
        image: {
          src: '/assets/projects/sentinel-antivirus-photo.png',
          alt: 'Sentinel Forensics dual Android showcase pairing 14,850-signature Device Antivirus subsystem status with 92 percent confidence AI-Generated Photo Forensics EXIF analysis',
          width: 1448,
          height: 1086,
        },
        tint: ['#dbdfeb', '#d6d8e9', '#d8dde9', '#dbdbe9'],
      },
      {
        id: 'gal-pulse-esp32',
        indexLabel: '15',
        projectId: 'pulse',
        projectTitle: 'P.U.L.S.E.',
        title: 'ESP32 Honeycomb Node',
        eventContext: 'Onshape CAD · 600 ms Telemetry',
        category: 'P.U.L.S.E.',
        year: '2026',
        caption:
          'Onshape 3D CAD and printed honeycomb ESP32 field node streaming live DHT11 climate and capacitive soil moisture telemetry.',
        detailRoute: '/projects/pulse',
        thumbSrc: '/assets/gallery/pulse-esp32-telemetry.webp',
        image: {
          src: '/assets/projects/pulse-esp32-telemetry.png',
          alt: 'P.U.L.S.E. ESP32 Field Node Telemetry Showcase featuring Onshape 3D CAD enclosure renders, 3D-printed bee node, and live DHT11 and soil mobile screens',
          width: 1448,
          height: 1086,
        },
        tint: ['#4c4b42', '#c1beb4', '#a6a095', '#afaea3'],
      },
      {
        id: 'gal-netfuse-boost',
        indexLabel: '16',
        projectId: 'netfuse',
        projectTitle: 'NetFuse',
        title: 'Two Links One Speed',
        eventContext: '123.1 Mbps On-Device Boost',
        category: 'NetFuse',
        year: '2026',
        caption:
          'Seamless On-Device vs VPS switching paired with throughput-weighted dual-path HTTP and BitTorrent chunk downloading.',
        detailRoute: '/projects/netfuse',
        thumbSrc: '/assets/gallery/netfuse-boost.webp',
        image: {
          src: '/assets/projects/netfuse-boost.png',
          alt: 'NetFuse Two Links One Speed three-screen elevation showing the 187 Mbps Frost Light dashboard, dual-link bonding core, and active 123.1 Mbps on-device Boost downloader',
          width: 1448,
          height: 1086,
        },
        tint: ['#cddaeb', '#cedcee', '#ced5e2', '#ced6e3'],
      },
      {
        id: 'gal-kicks-collage',
        indexLabel: '17',
        projectId: 'kicks',
        projectTitle: 'KICKS',
        title: 'Product & Cart Flow',
        eventContext: 'Dynamic Route · Slide-Out Cart',
        category: 'KICKS',
        year: '2026',
        caption:
          'Diagonal screen exploration showcasing /product/:id detail view, infinite marquee, and live React Context CartDrawer sync.',
        detailRoute: '/projects/kicks',
        thumbSrc: '/assets/gallery/kicks-collage.webp',
        image: {
          src: '/assets/projects/kicks-collage.png',
          alt: 'KICKS diagonal screen exploration featuring the AIR MAX PULSE product detail view with BUY 1 GIVE 1 marquee and live slide-out CartDrawer at 150 dollars',
          width: 1448,
          height: 1086,
        },
        tint: ['#60636d', '#6e483a', '#69424c', '#4f2329'],
      },
      {
        id: 'gal-radio-showcase',
        indexLabel: '18',
        projectId: 'kalasalingam-radio',
        projectTitle: 'Kalasalingam Radio',
        title: 'Digital Matrix',
        eventContext: 'Episode Archive · Live Countdown',
        category: 'Kalasalingam Radio',
        year: '2026',
        caption:
          'Category-filtered Campus Broadcasts archive, Monday–Sunday live schedule countdown, and zero-overflow responsive mobile frames.',
        detailRoute: '/projects/kalasalingam-radio',
        thumbSrc: '/assets/gallery/radio-digital-showcase.webp',
        image: {
          src: '/assets/projects/radio-digital-showcase.png',
          alt: 'Kalasalingam Radio 2x2 platform matrix showing hero player, Campus Broadcasts category search, Broadcast Schedule live countdown, and 3 mobile responsive frames',
          width: 1448,
          height: 1086,
        },
        tint: ['#637a8f', '#d0b5a3', '#d4cecb', '#c4bdba'],
      },
      // Wave 4 — Pipeline & System Architecture Posters (19–24)
      {
        id: 'gal-aurora-guardrail',
        indexLabel: '19',
        projectId: 'incident-response',
        projectTitle: 'Incident Response AI',
        title: '2FA Guardrail Gate',
        eventContext: 'Approve & Execute Receipts',
        category: 'Incident Response AI',
        year: '2026',
        caption:
          'Deterministic SafetyGuard and Telegram 2FA operator approval gate printing audited container execution receipts.',
        detailRoute: '/projects/incident-response',
        thumbSrc: '/assets/gallery/aurora-sre-guardrail.webp',
        image: {
          src: '/assets/projects/aurora-sre-guardrail.png',
          alt: 'Aurora SRE human-in-the-loop Telegram 2FA guardrail displaying Approve and Execute controls and container execution receipt',
          width: 1448,
          height: 1086,
        },
        tint: ['#263435', '#1d3437', '#1a3b38', '#16282e'],
      },
      {
        id: 'gal-sentinel-deepfake',
        indexLabel: '20',
        projectId: 'sentinel-forensics',
        projectTitle: 'Sentinel Forensics',
        title: 'Deepfake Pipeline',
        eventContext: 'SRM · 2D DCT · rPPG · AV Sync',
        category: 'Sentinel Forensics',
        year: '2026',
        caption:
          'Multi-domain neural deepfake video analysis flagging facial inconsistencies, unnatural motion, and 16 kHz AV-sync mismatch.',
        detailRoute: '/projects/sentinel-forensics',
        thumbSrc: '/assets/gallery/sentinel-deepfake-pipeline.webp',
        image: {
          src: '/assets/projects/sentinel-deepfake-pipeline.png',
          alt: 'Deepfake Forensics showcase displaying multi-domain neural video authenticity analysis flagging facial inconsistencies, unnatural motion, and audio-visual mismatch',
          width: 1448,
          height: 1086,
        },
        tint: ['#5a5f6e', '#575c6b', '#7a7c83', '#5c5a62'],
      },
      {
        id: 'gal-pulse-phi',
        indexLabel: '21',
        projectId: 'pulse',
        projectTitle: 'P.U.L.S.E.',
        title: 'PHI Diagnostics',
        eventContext: '4-Pillar Scoring · 5 Tiers',
        category: 'P.U.L.S.E.',
        year: '2026',
        caption:
          'Instant Pollinator Health Index diagnostics across four weighted field signals, risk checklists, and five conservation tiers.',
        detailRoute: '/projects/pulse',
        thumbSrc: '/assets/gallery/pulse-phi-diagnostics.webp',
        image: {
          src: '/assets/projects/pulse-phi-diagnostics.png',
          alt: 'P.U.L.S.E. Instant PHI Diagnostics Showcase showing three fanned screens across Step 3 environment, Step 4 potential risks, and the 66 of 100 PHI gauge',
          width: 1448,
          height: 1086,
        },
        tint: ['#5a5d55', '#5a5e57', '#999b92', '#9a9d94'],
      },
      {
        id: 'gal-netfuse-links',
        indexLabel: '22',
        projectId: 'netfuse',
        projectTitle: 'NetFuse',
        title: 'Link Policy Controls',
        eventContext: 'Aggregate · Backup · Daily Cap',
        category: 'NetFuse',
        year: '2026',
        caption:
          'Per-interface Aggregate, Backup-only, and daily 1 GB cellular budget controls with independent link throughput probing.',
        detailRoute: '/projects/netfuse',
        thumbSrc: '/assets/gallery/netfuse-links.webp',
        image: {
          src: '/assets/projects/netfuse-links.png',
          alt: 'NetFuse Frost Mode dual smartphone mockup showing Aggregate and Backup link controls, 219 Mbps merged speed probe, and daily 1 GB cellular data budget tracking',
          width: 1448,
          height: 1086,
        },
        tint: ['#e2e6f0', '#e1e5ee', '#d9dde9', '#e2e5f0'],
      },
      {
        id: 'gal-kicks-responsive',
        indexLabel: '23',
        projectId: 'kicks',
        projectTitle: 'KICKS',
        title: 'Responsive Flow',
        eventContext: 'Desktop & Mobile Storefront',
        category: 'KICKS',
        year: '2026',
        caption:
          'Full desktop hero and curated drop grid aligned beside the end-to-end mobile responsive storefront journey.',
        detailRoute: '/projects/kicks',
        thumbSrc: '/assets/gallery/kicks-responsive.webp',
        image: {
          src: '/assets/projects/kicks-responsive.png',
          alt: 'KICKS side-by-side responsive layout comparing the desktop curated drop grid against the complete top-to-bottom mobile storefront journey',
          width: 1187,
          height: 1326,
        },
        tint: ['#6a6d80', '#6c6c73', '#825e64', '#787577'],
      },
      {
        id: 'gal-radio-cms',
        indexLabel: '24',
        projectId: 'kalasalingam-radio',
        projectTitle: 'Kalasalingam Radio',
        title: 'Broadcast Manager',
        eventContext: 'Supabase Pipeline · Draft CMS',
        category: 'Kalasalingam Radio',
        year: '2026',
        caption:
          'Admin Broadcast Manager handling thumbnail uploads, MP3 audio, live stream URLs, and draft-to-publish editorial workflows.',
        detailRoute: '/projects/kalasalingam-radio',
        thumbSrc: '/assets/gallery/radio-broadcast-manager.webp',
        image: {
          src: '/assets/projects/radio-broadcast-manager.png',
          alt: 'Admin Broadcast Manager laptop interface with New Broadcast creation modal for thumbnails, MP3 audio, live stream URLs, and draft or publish workflows',
          width: 1448,
          height: 1086,
        },
        tint: ['#9a7e66', '#baa391', '#877567', '#90837a'],
      },
      // Wave 5 — Final Telemetry, Recognition & Audit Posters (25–30)
      {
        id: 'gal-aurora-postmortem',
        indexLabel: '25',
        projectId: 'incident-response',
        projectTitle: 'Incident Response AI',
        title: 'RCA Post-Mortem',
        eventContext: 'HMAC-SHA256 · Supabase Archive',
        category: 'Incident Response AI',
        year: '2026',
        caption:
          'One-click HMAC-SHA256 signed email remediation dispatch paired with automated Supabase RCA post-mortem dossier archival.',
        detailRoute: '/projects/incident-response',
        thumbSrc: '/assets/gallery/aurora-sre-postmortem.webp',
        image: {
          src: '/assets/projects/aurora-sre-postmortem.png',
          alt: 'Aurora SRE one-click HMAC-SHA256 email remediation alert and resolved Supabase RCA post-mortem dossier',
          width: 1448,
          height: 1086,
        },
        tint: ['#1b2b32', '#0f2f34', '#163c3f', '#093641'],
      },
      {
        id: 'gal-sentinel-phishing',
        indexLabel: '26',
        projectId: 'sentinel-forensics',
        projectTitle: 'Sentinel Forensics',
        title: 'Phishing Link Scan',
        eventContext: 'Punycode & OpenPhish Sandbox',
        category: 'Sentinel Forensics',
        year: '2026',
        caption:
          'Sandboxed phishing link scanner inspecting Punycode homographs, host obfuscation, and OpenPhish signatures at 90/100 risk.',
        detailRoute: '/projects/sentinel-forensics',
        thumbSrc: '/assets/gallery/sentinel-phishing-dashboard.webp',
        image: {
          src: '/assets/projects/sentinel-phishing-dashboard.png',
          alt: 'Sentinel Forensics Phishing Link Scan bento dashboard highlighting 16 modules, Punycode homoglyph detection, host obfuscation, and OpenPhish matching at 90 out of 100 risk',
          width: 1448,
          height: 1086,
        },
        tint: ['#577bdf', '#dadae2', '#8e9cd5', '#d4d6e3'],
      },
      {
        id: 'gal-pulse-ai',
        indexLabel: '27',
        projectId: 'pulse',
        projectTitle: 'P.U.L.S.E.',
        title: 'AI Habitat Advisory',
        eventContext: 'SQLite v2 · Gemini Architecture',
        category: 'P.U.L.S.E.',
        year: '2026',
        caption:
          'Score-invariant Google Gemini habitat advisory architecture layered over weighted PHI math, local SQLite state, and trend logs.',
        detailRoute: '/projects/pulse',
        thumbSrc: '/assets/gallery/pulse-ai-assessment.webp',
        image: {
          src: '/assets/projects/pulse-ai-assessment.png',
          alt: 'P.U.L.S.E. AI-Guided Habitat Assessment diagram detailing the 5 conservation tiers, PHI weighting formula, Gemini SQLite engine, telemetry, and trend actions',
          width: 1448,
          height: 1086,
        },
        tint: ['#e3e3d4', '#ece1d6', '#e9e8df', '#dee1d6'],
      },
      {
        id: 'gal-netfuse-analytics',
        indexLabel: '28',
        projectId: 'netfuse',
        projectTitle: 'NetFuse',
        title: '422.4 Mbps Analytics',
        eventContext: 'Peak Bound Probe · 6 KPI Rings',
        category: 'NetFuse',
        year: '2026',
        caption:
          'Peak 422.4 Mbps combined speed analytics combining per-interface share, Media3 buffer health, latency, and packet-loss rings.',
        detailRoute: '/projects/netfuse',
        thumbSrc: '/assets/gallery/netfuse-analytics.webp',
        image: {
          src: '/assets/projects/netfuse-analytics.png',
          alt: 'NetFuse Speed Analytics Dashboard bento grid combining hand-held 187 Mbps live controls, 422.4 Mbps peak throughput line chart, and six radial KPI telemetry rings',
          width: 1448,
          height: 1086,
        },
        tint: ['#dbdde8', '#dde7f5', '#c1bcbf', '#e0eaf4'],
      },
      {
        id: 'gal-kicks-prize',
        indexLabel: '29',
        projectId: 'kicks',
        projectTitle: 'KICKS',
        title: 'Euphoria ’26 Ceremony',
        eventContext: 'KARE · Official 1st Place Award',
        category: 'KICKS',
        year: '2026',
        caption:
          'Official stage prize and certificate distribution ceremony at KARE Euphoria ’26 honoring UI-DOPPELGANGER / DevCut 1st Place.',
        detailRoute: '/projects/kicks',
        thumbSrc: '/assets/gallery/kicks-prize.webp',
        image: {
          src: '/assets/projects/kicks-prize.jpeg',
          alt: 'Stage prize and winner certificate distribution ceremony at Kalasalingam Academy of Research and Education Euphoria 26 DevCut event',
          width: 1600,
          height: 1204,
        },
        tint: ['#8c8f97', '#8c8d95', '#626364', '#756256'],
      },
      {
        id: 'gal-radio-audience',
        indexLabel: '30',
        projectId: 'kalasalingam-radio',
        projectTitle: 'Kalasalingam Radio',
        title: 'Audience Hub',
        eventContext: '53 FastAPI Routes · SMTP Telemetry',
        category: 'Kalasalingam Radio',
        year: '2026',
        caption:
          'Audience Hub telemetry tracking 30-day subscriber growth, batched SMTP campaign open/click performance, and CSV export.',
        detailRoute: '/projects/kalasalingam-radio',
        thumbSrc: '/assets/gallery/radio-audience-hub.webp',
        image: {
          src: '/assets/projects/radio-audience-hub.png',
          alt: 'Audience Hub admin telemetry dashboard tracking 30-day subscriber growth, open and click rates, campaign delivery batch status, and subscriber directory',
          width: 1448,
          height: 1086,
        },
        tint: ['#b9a18c', '#dec7b4', '#918075', '#aaa199'],
      },
      // Wave 6 — Prosoda Clinical & Acoustic Posters (31–35)
      {
        id: 'gal-prosoda-clinical-overview',
        indexLabel: '31',
        projectId: 'prosoda',
        projectTitle: 'Prosoda',
        title: 'Clinical Overview',
        eventContext: '94.48% LOSO · Privacy-Local Screening',
        category: 'Prosoda',
        year: '2026',
        caption:
          'Prosoda clinical overview studio poster displaying pediatric speech screening metrics, active evaluations, and elevated CAS flags.',
        detailRoute: '/projects/prosoda',
        thumbSrc: '/assets/gallery/prosoda-clinical-overview.webp',
        image: {
          src: '/assets/projects/prosoda-clinical-overview.png',
          alt: 'Prosoda clinical overview studio poster displaying pediatric speech screening metrics and recent assessments',
          width: 2400,
          height: 1800,
        },
        tint: ['#0e3469', '#0f3d7a', '#a5d5f8', '#e9f2fc'],
      },
      {
        id: 'gal-prosoda-macbook-mockup',
        indexLabel: '32',
        projectId: 'prosoda',
        projectTitle: 'Prosoda',
        title: 'Studio Hardware Mockup',
        eventContext: 'React 19 · FastAPI · ESP32 I2S',
        category: 'Prosoda',
        year: '2026',
        caption:
          'Prosoda clinical workstation interface seated pixel-for-pixel inside a Space Black MacBook Pro studio frame.',
        detailRoute: '/projects/prosoda',
        thumbSrc: '/assets/gallery/prosoda-macbook-mockup.webp',
        image: {
          src: '/assets/projects/prosoda-macbook-mockup.png',
          alt: 'Prosoda clinical interface presented on a Space Black MacBook Pro studio hardware mockup',
          width: 2400,
          height: 1800,
        },
        tint: ['#022d58', '#032e5b', '#5b493b', '#625141'],
      },
      {
        id: 'gal-prosoda-acoustic-laboratory',
        indexLabel: '33',
        projectId: 'prosoda',
        projectTitle: 'Prosoda',
        title: 'Acoustic Laboratory',
        eventContext: '856-Dim openSMILE + HuBERT',
        category: 'Prosoda',
        year: '2026',
        caption:
          'Synchronized Waveform, 64-band Log-Mel Spectrogram, and pYIN F0 pitch contour analysis inside the Prosoda Acoustic Laboratory.',
        detailRoute: '/projects/prosoda',
        thumbSrc: '/assets/gallery/prosoda-acoustic-laboratory.webp',
        image: {
          src: '/assets/projects/prosoda-acoustic-laboratory.png',
          alt: 'Prosoda acoustic laboratory displaying synchronized waveform, 64-band Log-Mel spectrogram, and pYIN F0 pitch contour',
          width: 2400,
          height: 1800,
        },
        tint: ['#0f3c79', '#0e3468', '#e9f2fc', '#a3d5f8'],
      },
      {
        id: 'gal-prosoda-case-study-hero',
        indexLabel: '34',
        projectId: 'prosoda',
        projectTitle: 'Prosoda',
        title: 'Editorial Horizon',
        eventContext: 'Clinical Atmosphere · Air-Gapped ML',
        category: 'Prosoda',
        year: '2026',
        caption:
          'Flagship Prosoda editorial cover pairing luminous cerulean morning air with the floating frosted clinical interface.',
        detailRoute: '/projects/prosoda',
        thumbSrc: '/assets/gallery/prosoda-case-study-hero.webp',
        image: {
          src: '/assets/projects/prosoda-case-study-hero.png',
          alt: 'Prosoda editorial case study cover featuring floating frosted clinical interface over cerulean horizon',
          width: 2400,
          height: 1800,
        },
        tint: ['#215d8e', '#044f8a', '#332f21', '#302e17'],
      },
      {
        id: 'gal-prosoda-modular-bento',
        indexLabel: '35',
        projectId: 'prosoda',
        projectTitle: 'Prosoda',
        title: 'Modular Detail Bento',
        eventContext: 'Assessment Volume · Prosody Radar',
        category: 'Prosoda',
        year: '2026',
        caption:
          'Sky-ice triptych isolating Assessment Volume and Pitch / Prosody radar comparison modules alongside the offset dashboard frame.',
        detailRoute: '/projects/prosoda',
        thumbSrc: '/assets/gallery/prosoda-modular-bento.webp',
        image: {
          src: '/assets/projects/prosoda-modular-bento.png',
          alt: 'Prosoda modular detail bento showcasing Assessment Volume and Pitch / Prosody radar comparison',
          width: 2400,
          height: 1800,
        },
        tint: ['#93cffb', '#c6e4fc', '#f4f8ff', '#c7e3fd'],
      },
    ],
  } satisfies GalleryConfig,
} as const;
