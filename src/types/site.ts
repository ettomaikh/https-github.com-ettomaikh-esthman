export type PageRoute =
  | '/'
  | '/about'
  | '/services'
  | '/projects'
  | '/policies'
  | '/contact'
  | '/admin';

export interface HeroContent {
  companyLabel: string;
  headline: string;
  supportingText: string;
  tagline: string;
  imageUrl: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface CompanyInfo {
  name: string;
  domain: string;
  tagline: string;
  positioningQuote: string;
  overviewParagraphs: string[];
  whoWeAre: string;
  mission: string;
  vision: string;
  approach: string;
  qualityCommitment: string;
  professionalStandards: string;
  coreValues: Array<{
    id: string;
    title: string;
    description: string;
  }>;
  aboutImageUrl: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  imageUrl: string;
  scope: string[];
  benefits: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  location: string;
  description: string;
  details: string;
  imageUrl: string;
  galleryImages: string[];
  statusLabel: string;
  isIllustrative: boolean;
}

export interface PolicyItem {
  id: string;
  title: string;
  summary: string;
  lastUpdated: string;
  isDraftPlaceholder: boolean;
  sections: Array<{
    heading: string;
    body: string;
  }>;
}

export interface ContactInfo {
  phoneDisplay: string;
  phoneVerified: boolean;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  emailVerified: boolean;
  officeAddress: string;
  addressVerified: boolean;
  businessHours: string;
  hoursVerified: boolean;
}

export interface SocialLinks {
  linkedin: string;
  instagram: string;
  facebook: string;
  xTwitter: string;
}

export interface SeoConfig {
  defaultTitle: string;
  defaultDescription: string;
  canonicalDomain: string;
}

export interface SiteContent {
  hero: HeroContent;
  company: CompanyInfo;
  services: ServiceItem[];
  whyChoose: Array<{
    id: string;
    title: string;
    description: string;
  }>;
  projects: ProjectItem[];
  policies: PolicyItem[];
  contact: ContactInfo;
  socials: SocialLinks;
  seo: SeoConfig;
  ctaBanner: {
    heading: string;
    subheading: string;
  };
  commitment: {
    heading: string;
    body: string;
    pillars: Array<{
      title: string;
      description: string;
    }>;
  };
}

export interface EnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  service: string;
  message: string;
  status: 'new' | 'reviewed' | 'responded';
  createdAt: string;
  recipientEmail?: string;
  emailDispatched?: boolean;
  webhookForwarded: boolean;
}
