export interface NavItem {
  label: string;
  href: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  role: string;
  year: string;
  highlight: string;
  summary: string;
  stack: string[];
  github: string;
  liveDemo?: string;
}

export interface ExperienceItem {
  organization: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  links?: { label: string; url: string }[];
}

export interface SkillGroup {
  category: string;
  items: string[];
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
    'B.Tech Cyber Security undergraduate (CGPA 8.86/10, expected 2028) at Kalasalingam Academy of Research and Education building tested Python/FastAPI backends, RAG & LLM agent pipelines with safety guardrails, mobile & web apps, desktop security tools, and ESP32 IoT hardware systems.',
  proofPoints: [
    { value: '8.86 / 10', label: 'B.Tech Cyber Security CGPA' },
    { value: '4 Prizes', label: 'Hackathon Wins (Two 1st Places)' },
    { value: '1 Patent', label: 'Published Indian Patent (202541057483 A)' },
    { value: '13 Builds', label: 'AI, Security, Full-Stack & IoT Systems' },
  ],
  featuredProjects: [
    {
      id: 'incident-response',
      title: 'AI-Driven Incident Response System',
      role: 'AI & Backend Systems Developer',
      year: '2026',
      highlight: '20 FastAPI routes · 59 pytest chaos & security tests',
      summary:
        'Autonomous SRE agent pipeline ingesting Prometheus, Grafana, and Datadog alerts with SHA-256 deduplication, Gemini 2.5 Flash remediation, pgvector HNSW RAG runbook search, and Telegram human-in-the-loop approvals.',
      stack: ['Python', 'FastAPI', 'pgvector', 'Gemini', 'React 19', 'WebSockets'],
      github: 'https://github.com/Venkatasai6789/Ai_Driven_Incident_Response',
      liveDemo: 'https://ai-driven-incident-response.vercel.app',
    },
    {
      id: 'aprixia',
      title: 'Aprixia — Speech Disorder Screening',
      role: 'ML, Backend & Embedded IoT Developer',
      year: '2026',
      highlight: '94.48% LOSO balanced accuracy · 86 backend tests',
      summary:
        'Privacy-local clinical screening platform fusing 88 openSMILE acoustic features and 768-dim HuBERT embeddings with a 30+ endpoint FastAPI API, React dashboard, and ESP32 I2S audio capture firmware.',
      stack: ['Python', 'PyTorch', 'HuBERT', 'FastAPI', 'React', 'ESP32 C++'],
      github: 'https://github.com/Venkatasai6789/Apraxia',
    },
    {
      id: 'sentinel-forensics',
      title: 'Sentinel Forensics',
      role: 'Android Security & Edge-AI Developer',
      year: '2026',
      highlight: '16 Kotlin modules · 12 on-device TFLite models',
      summary:
        'Native Android digital forensics and endpoint security suite in Kotlin and Jetpack Compose for offline deepfake, phishing URL, scam message, and malicious APK analysis.',
      stack: ['Kotlin', 'Jetpack Compose', 'TensorFlow Lite', 'Hilt', 'Room'],
      github: 'https://github.com/Venkatasai6789/Sentinel-Forensics',
    },
    {
      id: 'klyro',
      title: 'Klyro — Secure Assessment Browser',
      role: 'Desktop Systems & Security Developer',
      year: '2026',
      highlight: '4 modular projects · 285 passing automated tests',
      summary:
        'Windows kiosk assessment browser built in C#/.NET 8, WinUI 3, and WebView2 featuring OS-level security controls, 4-probe network monitoring, and 3-layer remote-access detection.',
      stack: ['C#', '.NET 8', 'WinUI 3', 'WebView2'],
      github: 'https://github.com/Venkatasai6789/Klyro',
    },
    {
      id: 'flowsense-ai',
      title: 'FlowSense-AI — Adaptive Traffic Control',
      role: 'Computer Vision & Full-Stack Developer',
      year: '2026',
      highlight: '~50 ms/frame (40× CPU speedup) · 10 Hz stream',
      summary:
        'Real-time adaptive traffic signal pipeline combining YOLOv4-tiny detection, ByteTrack multi-object tracking, a pytest-verified safety FSM, and a 10 Hz React 19 WebSocket console.',
      stack: ['Python', 'OpenCV', 'YOLOv4-tiny', 'ByteTrack', 'FastAPI', 'React 19'],
      github: 'https://github.com/Venkatasai6789/FlowSense-AI',
    },
    {
      id: 'pulse',
      title: 'Pulse — Pollinator IoT & Mobile App',
      role: 'Flutter & Embedded Firmware Developer',
      year: '2026',
      highlight: '78 Dart files · 600 ms ESP32 SoftAP telemetry',
      summary:
        'Offline-first Flutter application with custom mobile UI, SQLite + Firebase sync, and Gemini multimodal advisory paired with ESP32 PlatformIO sensor firmware streaming over mDNS/SoftAP.',
      stack: ['Flutter', 'Dart', 'ESP32', 'PlatformIO', 'SQLite', 'Gemini'],
      github: 'https://github.com/Venkatasai6789/Pulse',
    },
  ] satisfies ProjectSummary[],
  experience: [
    {
      organization: 'KARE ACM Student Chapter',
      role: 'Webmaster & Technical Event Organizer',
      period: '2024 – Present',
      location: 'Tamil Nadu, India',
      summary:
        'Organized 4 hackathons and 2 technical workshops supporting student innovation; engineered and shipped the official chapter platform and hackathon portal.',
      links: [
        { label: 'Chapter Site', url: 'https://acm-website-kare.vercel.app' },
        { label: 'Hackathon Portal', url: 'https://dsfrutar-2-k26.vercel.app' },
      ],
    },
    {
      organization: 'Scorecraft Club',
      role: 'Secretary',
      period: '2024 – Present',
      location: 'Tamil Nadu, India',
      summary:
        'Organized 2 hackathons, 2 technical workshops, and 2 competitive GATE mock examinations fostering peer engineering collaboration.',
    },
  ] satisfies ExperienceItem[],
  skills: [
    {
      category: 'Languages',
      items: ['Python', 'TypeScript', 'JavaScript', 'C#', 'C++', 'Kotlin', 'Dart', 'SQL'],
    },
    {
      category: 'Backend & APIs',
      items: ['FastAPI', 'Django / DRF', 'Node.js', 'Express', 'WebSockets', 'SQLAlchemy', 'RBAC', 'Argon2id'],
    },
    {
      category: 'AI, LLM & ML',
      items: ['RAG Pipelines', 'LLM Agents', 'pgvector', 'FAISS', 'Gemini API', 'PyTorch', 'OpenCV', 'TensorFlow Lite'],
    },
    {
      category: 'Frontend & Mobile',
      items: ['React 19', 'Next.js', 'Tailwind CSS', 'Vite', 'Flutter', 'Jetpack Compose', 'Framer Motion', 'GSAP'],
    },
    {
      category: 'Security & Embedded IoT',
      items: ['Prompt-Injection Guardrails', 'AES-256', 'Ghidra', 'Wireshark', 'Autopsy', '.NET 8 / WinUI 3', 'ESP32 / PlatformIO', 'I2S / I2C / SoftAP'],
    },
  ] satisfies SkillGroup[],
  galleryHighlights: [
    {
      title: 'Smart IR Hub — Published Patent',
      meta: 'Indian Patent Office · No. 202541057483 A',
      detail: 'Hardware & IoT automation architecture published in the Indian Patent Journal.',
    },
    {
      title: '1st Place — Future 6.0 (CII Yi YUVA Finale)',
      meta: 'MARGAURA Civic Road Safety · StartupTN Certificate',
      detail: 'Cross-platform Flutter mobile interface with dynamic safety routing and semantic haptic alerts.',
    },
    {
      title: '1st Place — UI-DOPPELGANGER 2026',
      meta: 'KICKS Interactive Storefront',
      detail: 'High-craft React 19 + TypeScript + Tailwind CSS storefront with fluid motion.',
    },
    {
      title: '2nd Prize — INNOVATRON 2026 & 3rd — CHRONOVERSE ’26',
      meta: 'MediConnect & Smart AI Parking',
      detail: 'Clinical operations platform with English/Tamil i18n and real-time CV parking slot mapping.',
    },
  ],
} as const;
