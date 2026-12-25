import { useCallback, useEffect, useState } from 'react';
import type { PageRoute, SiteContent } from './types/site';
import { DEFAULT_SITE_CONTENT, STORAGE_KEY } from './data/defaultContent';
import { LayoutHeader } from './components/LayoutHeader';
import { LayoutFooter } from './components/LayoutFooter';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const VALID_ROUTES: PageRoute[] = [
  '/',
  '/about',
  '/services',
  '/projects',
  '/policies',
  '/contact',
  '/admin',
];

function resolveRouteFromPath(pathname: string): PageRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.includes(cleaned as PageRoute)) {
    return cleaned as PageRoute;
  }
  return '/';
}

const LEGACY_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/hero_construction_1797933480276.jpg': '/assets/optimized/hero-home.webp',
  '/src/assets/images/about_engineers_1797933483163.jpg': '/assets/optimized/about-engineers.webp',
  '/src/assets/images/service_building_1797933481583.jpg': '/assets/optimized/service-building.webp',
  '/src/assets/images/service_civil_infra_1797933482717.jpg': '/assets/optimized/service-civil.webp',
  '/src/assets/images/service_project_mgmt_1797933482042.jpg': '/assets/optimized/service-project-mgmt.webp',
  '/src/assets/images/regenerated_image_1798136128365.png': '/assets/optimized/service-project-mgmt.webp',
  '/src/assets/images/showcase_residential_1797933483042.jpg': '/assets/optimized/showcase-residential.webp',
  '/src/assets/images/service_preconstruction_1798135162087.jpg': '/assets/optimized/service-preconstruction.webp',
  '/src/assets/images/service_design_bim_1798135161775.jpg': '/assets/optimized/service-design-bim.webp',
  '/src/assets/images/service_maintenance_1798135162385.jpg': '/assets/optimized/service-maintenance.webp',
  '/src/assets/images/service_mep_1798135162636.jpg': '/assets/optimized/service-mep.webp',
  '/src/assets/images/service_procurement_1798135161934.jpg': '/assets/optimized/service-procurement.webp',
  '/src/assets/images/service_hse_1798135163061.jpg': '/assets/optimized/service-hse.webp',
};

function upgradeImageUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  return LEGACY_IMAGE_MAP[url] || url;
}

const PREFETCH_HERO_IMAGES = [
  '/assets/optimized/hero-about.webp',
  '/assets/optimized/hero-services.webp',
  '/assets/optimized/hero-projects.webp',
  '/assets/optimized/hero-policies.webp',
  '/assets/optimized/hero-contact.webp',
];

function loadInitialContent(): SiteContent {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    if (!parsed || !parsed.hero || !parsed.company || !Array.isArray(parsed.services)) {
      return DEFAULT_SITE_CONTENT;
    }
    return {
      ...DEFAULT_SITE_CONTENT,
      ...parsed,
      hero: {
        ...DEFAULT_SITE_CONTENT.hero,
        ...parsed.hero,
        imageUrl: upgradeImageUrl(parsed.hero.imageUrl) || DEFAULT_SITE_CONTENT.hero.imageUrl,
      },
      company: {
        ...DEFAULT_SITE_CONTENT.company,
        ...parsed.company,
        aboutImageUrl:
          upgradeImageUrl(parsed.company.aboutImageUrl) || DEFAULT_SITE_CONTENT.company.aboutImageUrl,
      },
      contact: {
        ...DEFAULT_SITE_CONTENT.contact,
        ...parsed.contact,
        whatsappNumber:
          parsed.contact?.whatsappNumber?.trim() ||
          DEFAULT_SITE_CONTENT.contact.whatsappNumber,
        phoneDisplay:
          parsed.contact?.phoneDisplay &&
          !parsed.contact.phoneDisplay.includes('Update in Admin Dashboard') &&
          parsed.contact.phoneDisplay.trim() !== '+234 816 379 0183'
            ? parsed.contact.phoneDisplay
            : DEFAULT_SITE_CONTENT.contact.phoneDisplay,
        phoneVerified:
          parsed.contact?.phoneDisplay &&
          !parsed.contact.phoneDisplay.includes('Update in Admin Dashboard')
            ? Boolean(parsed.contact.phoneVerified)
            : DEFAULT_SITE_CONTENT.contact.phoneVerified,
        email:
          parsed.contact?.email &&
          !parsed.contact.email.includes('Update in Admin Dashboard')
            ? parsed.contact.email
            : DEFAULT_SITE_CONTENT.contact.email,
        emailVerified:
          parsed.contact?.email &&
          !parsed.contact.email.includes('Update in Admin Dashboard')
            ? Boolean(parsed.contact.emailVerified)
            : DEFAULT_SITE_CONTENT.contact.emailVerified,
        officeAddress:
          parsed.contact?.officeAddress &&
          !parsed.contact.officeAddress.includes('Update in Admin Dashboard')
            ? parsed.contact.officeAddress
            : DEFAULT_SITE_CONTENT.contact.officeAddress,
        addressVerified:
          parsed.contact?.officeAddress &&
          !parsed.contact.officeAddress.includes('Update in Admin Dashboard')
            ? Boolean(parsed.contact.addressVerified)
            : DEFAULT_SITE_CONTENT.contact.addressVerified,
        businessHours:
          parsed.contact?.businessHours &&
          !parsed.contact.businessHours.includes('Update in Admin Dashboard')
            ? parsed.contact.businessHours
            : DEFAULT_SITE_CONTENT.contact.businessHours,
        hoursVerified:
          parsed.contact?.businessHours &&
          !parsed.contact.businessHours.includes('Update in Admin Dashboard')
            ? Boolean(parsed.contact.hoursVerified)
            : DEFAULT_SITE_CONTENT.contact.hoursVerified,
      },
      services:
        Array.isArray(parsed.services) && parsed.services.length > 3
          ? parsed.services.map((s) => ({
              ...s,
              imageUrl: upgradeImageUrl(s.imageUrl) || s.imageUrl,
            }))
          : DEFAULT_SITE_CONTENT.services,
      projects: Array.isArray(parsed.projects)
        ? parsed.projects.map((p) => ({
            ...p,
            imageUrl: upgradeImageUrl(p.imageUrl) || p.imageUrl,
            galleryImages: Array.isArray(p.galleryImages)
              ? p.galleryImages.map((img) => upgradeImageUrl(img) || img)
              : p.galleryImages,
          }))
        : DEFAULT_SITE_CONTENT.projects,
      policies:
        Array.isArray(parsed.policies) &&
        parsed.policies.length > 0 &&
        !parsed.policies.every((p) => p.isDraftPlaceholder)
          ? parsed.policies
          : DEFAULT_SITE_CONTENT.policies,
      socials: { ...DEFAULT_SITE_CONTENT.socials, ...parsed.socials },
      seo: { ...DEFAULT_SITE_CONTENT.seo, ...parsed.seo },
      ctaBanner: { ...DEFAULT_SITE_CONTENT.ctaBanner, ...parsed.ctaBanner },
      commitment: { ...DEFAULT_SITE_CONTENT.commitment, ...parsed.commitment },
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export default function App() {
  const [content, setContent] = useState<SiteContent>(loadInitialContent);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() =>
    resolveRouteFromPath(window.location.pathname)
  );
  const [preselectedService, setPreselectedService] = useState<string>('');

  const navigate = useCallback((route: PageRoute, servicePreset?: string) => {
    setPreselectedService(servicePreset || '');
    setCurrentRoute(route);
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(resolveRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Quietly prefetch other page hero banners during idle time for instant navigation
  useEffect(() => {
    const prefetch = () => {
      PREFETCH_HERO_IMAGES.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(prefetch, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 600);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync per-page SEO title, description, and canonical link dynamically
  useEffect(() => {
    const pageTitles: Record<PageRoute, string> = {
      '/': content.seo.defaultTitle,
      '/about': `About Us | ${content.company.name}`,
      '/services': `Services | ${content.company.name}`,
      '/projects': `Projects Portfolio | ${content.company.name}`,
      '/policies': `Policies | ${content.company.name}`,
      '/contact': `Contact Us | ${content.company.name}`,
      '/admin': `Admin Console | ${content.company.name}`,
    };
    const pageDescriptions: Record<PageRoute, string> = {
      '/': content.seo.defaultDescription,
      '/about':
        'Learn about Esthman Integrated Services — our mission, vision, core values, and commitment to quality civil engineering and construction in Nigeria.',
      '/services':
        'Explore building construction, civil engineering, infrastructure development, and project management solutions from Esthman Integrated Services.',
      '/projects':
        'Browse the Esthman Integrated Services portfolio across building construction, civil engineering, and project management.',
      '/policies':
        'Review corporate policies including Quality Management, Health, Safety & Environment, Privacy, and Terms of Use.',
      '/contact':
        'Contact Esthman Integrated Services to discuss your construction, civil engineering, or project management requirements.',
      '/admin': 'Administrative content and enquiry console for Esthman Integrated Services.',
    };

    document.title = pageTitles[currentRoute];
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', pageDescriptions[currentRoute]);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', pageTitles[currentRoute]);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', pageDescriptions[currentRoute]);
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      const base = (content.seo.canonicalDomain || 'https://esthman.ng').replace(/\/+$/, '');
      canonical.setAttribute('href', `${base}${currentRoute === '/' ? '/' : currentRoute}`);
    }
  }, [content.company.name, content.seo, currentRoute]);

  const handleSaveContent = useCallback((next: SiteContent) => {
    setContent(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota exceptions gracefully
    }
  }, []);

  const handleResetContent = useCallback(() => {
    setContent(DEFAULT_SITE_CONTENT);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <LayoutHeader
        currentRoute={currentRoute}
        onNavigate={navigate}
        contact={content.contact}
      />

      <main className="flex-1">
        {currentRoute === '/' ? (
          <HomePage content={content} onNavigate={navigate} />
        ) : null}
        {currentRoute === '/about' ? (
          <AboutPage content={content} onNavigate={navigate} />
        ) : null}
        {currentRoute === '/services' ? (
          <ServicesPage content={content} onNavigate={navigate} />
        ) : null}
        {currentRoute === '/projects' ? (
          <ProjectsPage content={content} onNavigate={navigate} />
        ) : null}
        {currentRoute === '/policies' ? (
          <PoliciesPage content={content} />
        ) : null}
        {currentRoute === '/contact' ? (
          <ContactPage content={content} preselectedService={preselectedService} />
        ) : null}
        {currentRoute === '/admin' ? (
          <AdminPage
            content={content}
            onSaveContent={handleSaveContent}
            onResetContent={handleResetContent}
            onNavigate={navigate}
          />
        ) : null}
      </main>

      {currentRoute !== '/admin' ? (
        <LayoutFooter content={content} onNavigate={navigate} />
      ) : null}
      <FloatingWhatsApp contact={content.contact} onNavigate={navigate} />
    </div>
  );
}
