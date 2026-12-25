import type { SiteContent } from '../types/site';
import { OFFICIAL_POLICIES } from './officialPolicies';

export const ASSET_IMAGES = {
  heroConstruction: '/assets/optimized/hero-home.webp',
  aboutEngineers: '/assets/optimized/about-engineers.webp',
  serviceBuilding: '/assets/optimized/service-building.webp',
  serviceCivilInfra: '/assets/optimized/service-civil.webp',
  serviceProjectMgmt: '/assets/optimized/service-project-mgmt.webp',
  showcaseResidential: '/assets/optimized/showcase-residential.webp',
  servicePreconstruction: '/assets/optimized/service-preconstruction.webp',
  serviceDesignBim: '/assets/optimized/service-design-bim.webp',
  serviceMaintenance: '/assets/optimized/service-maintenance.webp',
  serviceMep: '/assets/optimized/service-mep.webp',
  serviceProcurement: '/assets/optimized/service-procurement.webp',
  serviceHse: '/assets/optimized/service-hse.webp',
} as const;

export const STORAGE_KEY = 'esthman_site_content_v1';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    companyLabel: 'Esthman Integrated Services',
    headline: 'Building More Than Structures. Building Confidence, Progress and Lasting Value.',
    supportingText:
      'Delivering high-quality building, civil engineering and project management solutions through professionalism, innovation and excellence.',
    tagline: 'Civil Engineering and Project Management.',
    imageUrl: ASSET_IMAGES.heroConstruction,
    primaryCtaLabel: 'Explore Our Services',
    secondaryCtaLabel: 'Discuss Your Project',
  },
  company: {
    name: 'Esthman Integrated Services',
    domain: 'https://esthman.ng',
    tagline: 'Civil Engineering and Project Management.',
    positioningQuote:
      'At Esthman Integrated Services, we build more than structures — we build confidence, progress, and lasting value.',
    overviewParagraphs: [
      'Esthman Integrated Services is a forward-thinking construction and infrastructure development company in Nigeria, committed to delivering high-quality building, civil engineering, and project management solutions that stand the test of time.',
      'We bring disciplined technical oversight, practical construction capability, and transparent client coordination to every stage of a development — from early planning and structural works through final handover.',
    ],
    whoWeAre:
      'Esthman Integrated Services operates at the intersection of building construction, civil engineering, and professional project management in Nigeria. Our focus is straightforward: deliver well-engineered work that reflects sound technical judgement, dependable coordination, and respect for every client objective. Replace or expand this section via the Admin Dashboard with verified founding details and corporate milestones.',
    mission:
      'To deliver durable, high-quality building, civil engineering, and project management solutions that create lasting value for clients and communities across Nigeria.',
    vision:
      'To be a trusted construction and infrastructure development partner recognised for technical discipline, reliability, and engineering excellence.',
    approach:
      'Every commission begins with a clear understanding of scope, site conditions, schedule expectations, and quality standards. We coordinate design reviews, procurement, site execution, and progress reporting so stakeholders maintain full visibility from mobilization to completion.',
    qualityCommitment:
      'Quality is built into every phase of our work rather than checked solely at handover. Material verification, disciplined workmanship, and methodical site inspections underpin how we protect the longevity of every structure and civil asset.',
    professionalStandards:
      'We operate in alignment with sound civil engineering practices, Nigerian building regulations, and responsible site safety principles. Official registration numbers, regulatory licences, and ISO or industry certifications should be added in the Admin Dashboard once verified.',
    coreValues: [
      {
        id: 'integrity',
        title: 'Integrity & Accountability',
        description:
          'Honest communication, clear documentation, and responsible stewardship across every project relationship.',
      },
      {
        id: 'engineering',
        title: 'Engineering Discipline',
        description:
          'Technical rigour, proper structural planning, and practical execution designed to stand the test of time.',
      },
      {
        id: 'quality',
        title: 'Commitment to Quality',
        description:
          'Consistent workmanship, verified materials, and attentive supervision at each construction milestone.',
      },
      {
        id: 'safety',
        title: 'Safety & Reliability',
        description:
          'Protecting personnel, visitors, and surrounding communities through organised site practices.',
      },
      {
        id: 'innovation',
        title: 'Forward-Thinking Delivery',
        description:
          'Applying modern project coordination practices and efficient construction methods where they add real value.',
      },
      {
        id: 'client',
        title: 'Client Satisfaction',
        description:
          'Listening closely to stakeholder requirements and shaping solutions around operational purpose and budget.',
      },
    ],
    aboutImageUrl: ASSET_IMAGES.aboutEngineers,
  },
  services: [
    {
      id: 'pre-construction-advisory',
      index: '01',
      title: 'Pre-Construction & Advisory Services',
      shortDescription:
        'Feasibility studies, site investigations, constructability reviews, budgeting, and regulatory approval support.',
      detailedDescription:
        'Feasibility studies, geotechnical analysis coordination, budgeting, value engineering, risk assessment, and approvals support before mobilization.',
      imageUrl: ASSET_IMAGES.servicePreconstruction,
      scope: [
        'Feasibility studies and project viability assessments',
        'Site investigations and soil geotechnical analysis coordination',
        'Concept development and constructability reviews',
        'Cost estimation, budgeting, and value engineering',
        'Risk assessment and mitigation planning',
        'Regulatory approvals and documentation support',
      ],
      benefits: [],
    },
    {
      id: 'building-construction',
      index: '02',
      title: 'Building Construction Services',
      shortDescription:
        'Residential, commercial, industrial, educational, healthcare, hospitality, and mixed-use building delivery.',
      detailedDescription:
        'Residential, commercial, industrial, educational, healthcare, hospitality, and mixed-use building construction executed with structural soundness.',
      imageUrl: ASSET_IMAGES.serviceBuilding,
      scope: [
        'Residential building construction (villas, estates, apartments, high-rise buildings)',
        'Commercial and office complex construction',
        'Industrial buildings and warehouses',
        'Educational facilities (schools, laboratories, training centers)',
        'Healthcare facilities (clinics, hospitals, medical centers)',
        'Hospitality projects (hotels, guest houses, resorts)',
        'Mixed-use developments',
      ],
      benefits: [],
    },
    {
      id: 'civil-engineering',
      index: '03',
      title: 'Civil Engineering & Infrastructure Development',
      shortDescription:
        'Roads, highways, drainage, bridges, water supply, sewer networks, flood control, and earthworks.',
      detailedDescription:
        'Comprehensive civil engineering and infrastructure works supporting mobility, water management, erosion protection, and land development.',
      imageUrl: ASSET_IMAGES.serviceCivilInfra,
      scope: [
        'Road construction and rehabilitation',
        'Highway and rural access roads development',
        'Drainage systems and stormwater management',
        'Bridges, culverts, and underpasses',
        'Water supply infrastructure (pipes, storage tanks, pumping stations)',
        'Sewer networks and wastewater treatment structures',
        'Flood control and erosion protection works',
        'Earthworks, grading, and land reclamation',
        'Dams, embankments, and retaining structures',
      ],
      benefits: [],
    },
    {
      id: 'project-management',
      index: '04',
      title: 'Project Management Services',
      shortDescription:
        'End-to-end planning, cost control, contractor coordination, quality assurance, and contract administration.',
      detailedDescription:
        'Structured end-to-end planning, scheduling, budgeting, risk management, monitoring, and close-out across construction and infrastructure programmes.',
      imageUrl: ASSET_IMAGES.serviceProjectMgmt,
      scope: [
        'End-to-end project planning and scheduling',
        'Budget development and cost control',
        'Resource allocation and workforce planning',
        'Contractor and subcontractor coordination',
        'Progress monitoring and performance reporting',
        'Quality assurance and quality control management',
        'Risk, safety, and compliance management',
        'Claims management and dispute resolution support',
        'Procurement and contract administration',
      ],
      benefits: [],
    },
    {
      id: 'design-engineering-support',
      index: '05',
      title: 'Design & Engineering Support',
      shortDescription:
        'Structural, architectural, and MEP design coordination alongside shop drawings and BIM support.',
      detailedDescription:
        'Multidisciplinary design coordination, technical documentation, and Building Information Modeling (BIM) support from concept through as-built handover.',
      imageUrl: ASSET_IMAGES.serviceDesignBim,
      scope: [
        'Structural design coordination',
        'Architectural design coordination',
        'Mechanical, Electrical, and Plumbing (MEP) engineering coordination',
        'Shop drawings and as-built documentation',
        'Building Information Modeling (BIM) support and coordination',
      ],
      benefits: [],
    },
    {
      id: 'infrastructure-maintenance',
      index: '06',
      title: 'Infrastructure Maintenance & Rehabilitation',
      shortDescription:
        'Road maintenance, bridge inspection, building renovation, concrete strengthening, and drainage restoration.',
      detailedDescription:
        'Preventive and corrective maintenance, structural rehabilitation, and asset refurbishment to extend infrastructure lifespan and safety.',
      imageUrl: ASSET_IMAGES.serviceMaintenance,
      scope: [
        'Road and pavement maintenance',
        'Bridge inspection and structural repairs',
        'Building renovation and refurbishment',
        'Concrete repair and strengthening works',
        'Drainage desilting and restoration',
        'Preventive and corrective infrastructure maintenance',
      ],
      benefits: [],
    },
    {
      id: 'mep-services',
      index: '07',
      title: 'Mechanical, Electrical & Plumbing (MEP) Services',
      shortDescription:
        'Power distribution, standby generators, solar/hybrid systems, plumbing, firefighting, and HVAC works.',
      detailedDescription:
        'Integrated mechanical, electrical, plumbing, fire protection, and renewable energy systems installation and maintenance.',
      imageUrl: ASSET_IMAGES.serviceMep,
      scope: [
        'Electrical power distribution and lighting systems installation',
        'Standby power systems and generators installation',
        'Renewable energy systems coordination (solar and hybrid systems)',
        'Plumbing and sanitary installations',
        'Fire protection and firefighting systems',
        'HVAC systems installation and maintenance',
      ],
      benefits: [],
    },
    {
      id: 'procurement-supply-chain',
      index: '08',
      title: 'Procurement & Supply Chain Services',
      shortDescription:
        'Construction material sourcing, equipment leasing, vendor evaluation, and site material logistics.',
      detailedDescription:
        'Reliable sourcing, quality compliance verification, machinery management, and logistics coordination supporting uninterrupted site delivery.',
      imageUrl: ASSET_IMAGES.serviceProcurement,
      scope: [
        'Sourcing and supply of construction materials',
        'Equipment and machinery leasing and management',
        'Vendor evaluation and materials compliance verification',
        'Logistics and site material handling',
      ],
      benefits: [],
    },
    {
      id: 'hse-services',
      index: '09',
      title: 'Health, Safety & Environmental (HSE) Services',
      shortDescription:
        'Project-specific HSE plans, safety audits, environmental monitoring, waste management, and emergency training.',
      detailedDescription:
        'Practical health, safety, and environmental programmes safeguarding workers, communities, and project compliance across every site.',
      imageUrl: ASSET_IMAGES.serviceHse,
      scope: [
        'Development and implementation of project-specific HSE plans',
        'Site safety audits and risk assessments',
        'Environmental impact monitoring and compliance',
        'Waste management and sustainability practices',
        'Emergency response planning and training',
      ],
      benefits: [],
    },
    {
      id: 'specialized-construction',
      index: '10',
      title: 'Specialized Construction Services',
      shortDescription:
        'Foundation and piling, precast concrete, steel erection, marine works, and external landscaping.',
      detailedDescription:
        'Technical foundation, structural steel, precast/post-tensioned concrete, marine, and external works delivered with precision.',
      imageUrl: ASSET_IMAGES.heroConstruction,
      scope: [
        'Foundation and piling works',
        'Precast and post-tensioned concrete works',
        'Steel structure fabrication and erection',
        'Marine and waterfront construction works',
        'Landscaping and external works',
      ],
      benefits: [],
    },
  ],
  whyChoose: [
    {
      id: 'expertise',
      title: 'Professional Expertise',
      description:
        'Grounded civil engineering and building capabilities directed toward practical, buildable solutions.',
    },
    {
      id: 'workmanship',
      title: 'Quality Workmanship',
      description:
        'Careful attention to structural detail, material integrity, and clean finishing across every trade.',
    },
    {
      id: 'management',
      title: 'Effective Project Management',
      description:
        'Disciplined planning, coordinated workflows, and clear progress reporting from mobilization to handover.',
    },
    {
      id: 'delivery',
      title: 'Commitment to Delivery',
      description:
        'Respect for agreed scopes, realistic programmes, and proactive resolution of on-site challenges.',
    },
    {
      id: 'client-focus',
      title: 'Client-Focused Solutions',
      description:
        'Responsive communication and project decisions aligned with each client’s long-term objectives.',
    },
    {
      id: 'safety-standards',
      title: 'Safety & Operational Standards',
      description:
        'Structured site organisation focused on safe working practices and responsible environmental stewardship.',
    },
  ],
  projects: [
    {
      id: 'slot-commercial-build',
      title: 'Commercial Office Structure (Portfolio Slot 01)',
      category: 'Building Construction',
      location: 'Location — Update in Admin',
      description:
        'Illustrative showcase slot reserved for a verified Esthman Integrated Services commercial or institutional building project.',
      details:
        'Use the Admin Dashboard to replace this illustrative photograph, title, location, scope summary, and project notes with an authentic completed or ongoing Esthman Integrated Services building project.',
      imageUrl: ASSET_IMAGES.serviceBuilding,
      galleryImages: [ASSET_IMAGES.serviceBuilding, ASSET_IMAGES.heroConstruction],
      statusLabel: 'Illustrative Showcase',
      isIllustrative: true,
    },
    {
      id: 'slot-civil-infrastructure',
      title: 'Road & Drainage Infrastructure (Portfolio Slot 02)',
      category: 'Civil Engineering',
      location: 'Location — Update in Admin',
      description:
        'Illustrative showcase slot reserved for a verified roadworks, bridge, or stormwater drainage civil engineering commission.',
      details:
        'Use the Admin Dashboard to replace this illustrative placeholder with verified Esthman Integrated Services civil infrastructure photographs, project scope, and location details.',
      imageUrl: ASSET_IMAGES.serviceCivilInfra,
      galleryImages: [ASSET_IMAGES.serviceCivilInfra],
      statusLabel: 'Illustrative Showcase',
      isIllustrative: true,
    },
    {
      id: 'slot-residential-development',
      title: 'Residential Estate Development (Portfolio Slot 03)',
      category: 'Building Construction',
      location: 'Location — Update in Admin',
      description:
        'Illustrative showcase slot reserved for a verified multi-unit residential or private housing development delivered by Esthman.',
      details:
        'Update this entry via the Admin Dashboard with verified residential project documentation, real site photos, and approved client-safe descriptions.',
      imageUrl: ASSET_IMAGES.showcaseResidential,
      galleryImages: [ASSET_IMAGES.showcaseResidential],
      statusLabel: 'Illustrative Showcase',
      isIllustrative: true,
    },
    {
      id: 'slot-project-oversight',
      title: 'Site Engineering & Supervision (Portfolio Slot 04)',
      category: 'Project Management',
      location: 'Location — Update in Admin',
      description:
        'Illustrative showcase slot reserved for a verified project management, site supervision, or technical advisory engagement.',
      details:
        'Replace this entry in the Admin Dashboard with real surveying, site coordination, or project delivery photographs from Esthman Integrated Services.',
      imageUrl: ASSET_IMAGES.serviceProjectMgmt,
      galleryImages: [ASSET_IMAGES.serviceProjectMgmt, ASSET_IMAGES.aboutEngineers],
      statusLabel: 'Illustrative Showcase',
      isIllustrative: true,
    },
  ],
  policies: OFFICIAL_POLICIES,
  contact: {
    phoneDisplay: '08163790183, 09069744068, 08120359329, 08120082788',
    phoneVerified: true,
    whatsappNumber: '2348163790183',
    whatsappMessage:
      'Hello Esthman Integrated Services. I visited your website and would like to make an enquiry about your services.',
    email: 'contact@esthman.ng',
    emailVerified: true,
    officeAddress: 'Kingsley Akpabio Street, off Nwaniba Rd, Nsukara, Uyo, Akwa Ibom State',
    addressVerified: true,
    businessHours: '8AM - 4PM',
    hoursVerified: true,
  },
  socials: {
    linkedin: '',
    instagram: '',
    facebook: '',
    xTwitter: '',
  },
  seo: {
    defaultTitle: 'Esthman Integrated Services | Civil Engineering, Construction & Project Management',
    defaultDescription:
      'Esthman Integrated Services is a Nigerian construction and infrastructure development company delivering building, civil engineering and project management solutions.',
    canonicalDomain: 'https://esthman.ng',
  },
  ctaBanner: {
    heading: "Let's Build Something Great Together.",
    subheading:
      'Have a construction, civil engineering or project management requirement? Get in touch with our team to discuss your project.',
  },
  commitment: {
    heading: 'Built on Discipline, Accountability and Lasting Value.',
    body: 'At Esthman Integrated Services, we build more than structures — we build confidence, progress, and lasting value. Every commission reflects our commitment to disciplined engineering, transparent communication, and dependable project delivery.',
    pillars: [
      {
        title: 'Quality Without Shortcuts',
        description:
          'Consistent structural standards, proper material checks, and close site supervision from foundation to handover.',
      },
      {
        title: 'Professional Coordination',
        description:
          'Structured reporting and responsive stakeholder communication so clients always know where their project stands.',
      },
      {
        title: 'Long-Term Performance',
        description:
          'Practical building and civil engineering solutions conceived for safety, durability, and sustained utility.',
      },
    ],
  },
};
