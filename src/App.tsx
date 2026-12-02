import React, { useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAppData, type PublicSnapshot } from './context/AppDataContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { buildOrganizationJsonLd, type RouteSeoMeta } from './lib/seo';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { EcosystemDetailPage, EcosystemPage } from './pages/public/EcosystemPages';
import { SolutionDetailPage, SolutionsPage } from './pages/public/SolutionsPages';
import { InnovationDetailPage, InnovationPage } from './pages/public/InnovationPages';
import { ContactPage, PartnershipsPage } from './pages/public/PartnershipsAndContactPages';
import { InsightDetailPage, InsightsPage } from './pages/public/InsightsPages';
import { CareerDetailPage, CareersPage } from './pages/public/CareersPages';
import { SearchPage } from './pages/public/SearchPage';
import { PrivacyPage, TermsPage } from './pages/public/LegalPages';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { DesignSystemPage } from './pages/public/DesignSystemPage';

// Admin Pages
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import {
  AdminArticlesPage,
  AdminEventsPage,
  AdminInstitutionsPage,
  AdminSolutionsPage,
} from './pages/admin/AdminCatalogPages';
import { AdminEnquiriesPage } from './pages/admin/AdminEnquiriesPage';
import { AdminCareersPage } from './pages/admin/AdminCareersPage';
import {
  AdminAuditPage,
  AdminMediaPage,
  AdminSettingsPage,
  AdminUsersPage,
} from './pages/admin/AdminGovernancePages';

export function resolveRouteSeoAndStatus(
  pathname: string,
  snapshot: PublicSnapshot,
  baseUrl: string
): { status: 200 | 404; seo: RouteSeoMeta } {
  const cleanPath = pathname.split('?')[0].replace(/\/+$/, '') || '/';

  if (cleanPath === '/') {
    return {
      status: 200,
      seo: {
        title: 'Stemfield Eduventures — Education Beyond Boundaries',
        description:
          'Corporate digital headquarters for Stemfield Eduventures Private Limited. Exploring educational ecosystems, STEM learning solutions, and institutional innovation.',
        canonicalPath: '/',
        structuredData: buildOrganizationJsonLd(baseUrl),
      },
    };
  }

  if (cleanPath === '/about') {
    return {
      status: 200,
      seo: {
        title: 'About & Governance | Stemfield Eduventures Private Limited',
        description:
          'Corporate governance, statutory entity attribution, and educational ecosystem context for Stemfield Eduventures Private Limited.',
        canonicalPath: '/about',
      },
    };
  }

  if (cleanPath === '/ecosystem') {
    return {
      status: 200,
      seo: {
        title: 'Educational Ecosystem | Stemfield Eduventures',
        description:
          'Directory of publicly researched schools, academies, and STEM innovation hubs carrying Stemfield branding with transparent legal entity attribution.',
        canonicalPath: '/ecosystem',
      },
    };
  }

  if (cleanPath.startsWith('/ecosystem/')) {
    const slug = cleanPath.slice('/ecosystem/'.length);
    const inst = snapshot.institutions.find((i) => i.slug === slug);
    if (!inst) {
      return {
        status: 404,
        seo: {
          title: 'Institution Not Found | Stemfield Eduventures',
          description: 'The requested ecosystem initiative profile was not found.',
          canonicalPath: cleanPath,
          noindex: true,
        },
      };
    }
    return {
      status: 200,
      seo: {
        title: `${inst.name} | Ecosystem Profile — Stemfield Eduventures`,
        description: inst.summary,
        canonicalPath: `/ecosystem/${inst.slug}`,
      },
    };
  }

  if (cleanPath === '/solutions') {
    return {
      status: 200,
      seo: {
        title: 'Institutional Solutions | Stemfield Eduventures',
        description:
          'Source-backed STEM laboratories, robotics workshops, aerodynamics awareness, and educator capacity frameworks.',
        canonicalPath: '/solutions',
      },
    };
  }

  if (cleanPath.startsWith('/solutions/')) {
    const slug = cleanPath.slice('/solutions/'.length);
    const sol = snapshot.solutions.find((s) => s.slug === slug);
    if (!sol) {
      return {
        status: 404,
        seo: {
          title: 'Solution Not Found | Stemfield Eduventures',
          description: 'The requested educational solution framework was not found.',
          canonicalPath: cleanPath,
          noindex: true,
        },
      };
    }
    return {
      status: 200,
      seo: {
        title: `${sol.title} | Institutional Solutions — Stemfield Eduventures`,
        description: sol.summary,
        canonicalPath: `/solutions/${sol.slug}`,
      },
    };
  }

  if (cleanPath === '/innovation') {
    return {
      status: 200,
      seo: {
        title: 'STEM Innovation Showcase | Stemfield Eduventures',
        description:
          'Interactive keyboard-accessible STEM engineering modules across robotics, aerodynamics, circuits, AI perception, and orbital mathematics.',
        canonicalPath: '/innovation',
      },
    };
  }

  if (cleanPath.startsWith('/innovation/')) {
    const slug = cleanPath.slice('/innovation/'.length);
    const proj = snapshot.projects.find((p) => p.slug === slug);
    if (!proj) {
      return {
        status: 404,
        seo: {
          title: 'Innovation Module Not Found | Stemfield Eduventures',
          description: 'The requested STEM innovation module was not found.',
          canonicalPath: cleanPath,
          noindex: true,
        },
      };
    }
    return {
      status: 200,
      seo: {
        title: `${proj.title} | STEM Innovation — Stemfield Eduventures`,
        description: proj.summary,
        canonicalPath: `/innovation/${proj.slug}`,
      },
    };
  }

  if (cleanPath === '/partnerships') {
    return {
      status: 200,
      seo: {
        title: 'Institutional Partnerships | Stemfield Eduventures',
        description:
          'Structured institutional collaboration workflow and partnership enquiry form.',
        canonicalPath: '/partnerships',
      },
    };
  }

  if (cleanPath === '/contact') {
    return {
      status: 200,
      seo: {
        title: 'Contact & Corporate Disclosure | Stemfield Eduventures',
        description:
          'Official entity disclosure and structured corporate enquiry submission for Stemfield Eduventures Private Limited.',
        canonicalPath: '/contact',
      },
    };
  }

  if (cleanPath === '/insights') {
    return {
      status: 200,
      seo: {
        title: 'Insights & Events | Stemfield Eduventures',
        description:
          'Institutional briefings, educational essays, and event updates.',
        canonicalPath: '/insights',
      },
    };
  }

  if (cleanPath.startsWith('/insights/')) {
    const slug = cleanPath.slice('/insights/'.length);
    const item = snapshot.insights.find((i) => i.slug === slug);
    if (!item) {
      return {
        status: 404,
        seo: {
          title: 'Insight Not Found | Stemfield Eduventures',
          description: 'The requested article or event briefing was not found.',
          canonicalPath: cleanPath,
          noindex: true,
        },
      };
    }
    return {
      status: 200,
      seo: {
        title: `${item.title} | Insights — Stemfield Eduventures`,
        description: item.summary,
        canonicalPath: `/insights/${item.slug}`,
        ogType: 'article',
      },
    };
  }

  if (cleanPath === '/careers') {
    return {
      status: 200,
      seo: {
        title: 'Careers | Stemfield Eduventures',
        description:
          'Structured role postings and career opportunities in STEM curriculum and academic facilitation.',
        canonicalPath: '/careers',
      },
    };
  }

  if (cleanPath.startsWith('/careers/')) {
    const slug = cleanPath.slice('/careers/'.length);
    const job = snapshot.jobs.find((j) => j.slug === slug);
    if (!job) {
      return {
        status: 404,
        seo: {
          title: 'Vacancy Not Found | Stemfield Eduventures',
          description: 'The requested vacancy was not found.',
          canonicalPath: cleanPath,
          noindex: true,
        },
      };
    }
    return {
      status: 200,
      seo: {
        title: `${job.title} | Careers — Stemfield Eduventures`,
        description: job.summary,
        canonicalPath: `/careers/${job.slug}`,
      },
    };
  }

  if (cleanPath === '/search') {
    return {
      status: 200,
      seo: {
        title: 'Search | Stemfield Eduventures',
        description: 'Search published institutions, solutions, STEM modules, and insights.',
        canonicalPath: '/search',
        noindex: true,
      },
    };
  }

  if (cleanPath === '/privacy') {
    return {
      status: 200,
      seo: {
        title: 'Provisional Privacy Notice | Stemfield Eduventures',
        description: 'Provisional privacy governance structure pending official legal review.',
        canonicalPath: '/privacy',
      },
    };
  }

  if (cleanPath === '/terms') {
    return {
      status: 200,
      seo: {
        title: 'Provisional Terms of Use | Stemfield Eduventures',
        description: 'Provisional terms of use pending official legal counsel review.',
        canonicalPath: '/terms',
      },
    };
  }

  if (cleanPath === '/dev/design-system') {
    return {
      status: 200,
      seo: {
        title: 'Design System Reference | Stemfield Eduventures',
        description: 'Internal design system token and component reference.',
        canonicalPath: '/dev/design-system',
        noindex: true,
      },
    };
  }

  const adminRoutes = [
    '/admin',
    '/admin/login',
    '/admin/content',
    '/admin/institutions',
    '/admin/solutions',
    '/admin/articles',
    '/admin/events',
    '/admin/enquiries',
    '/admin/careers',
    '/admin/media',
    '/admin/users',
    '/admin/audit',
    '/admin/settings',
  ];
  if (adminRoutes.includes(cleanPath)) {
    return {
      status: 200,
      seo: {
        title: 'Governance Portal | Stemfield Eduventures',
        description: 'Authorized staff CMS and governance portal.',
        canonicalPath: cleanPath,
        noindex: true,
      },
    };
  }

  return {
    status: 404,
    seo: {
      title: 'Page Not Found (404) | Stemfield Eduventures',
      description: 'The requested page or resource could not be found.',
      canonicalPath: cleanPath,
      noindex: true,
    },
  };
}

function PublicLayoutOutlet() {
  return (
    <PublicLayout>
      <Outlet />
    </PublicLayout>
  );
}

function RouteSeoAndScrollSync() {
  const { pathname } = useLocation();
  const { snapshot } = useAppData();

  useEffect(() => {
    const baseUrl =
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    const { seo } = resolveRouteSeoAndStatus(pathname, snapshot, baseUrl);
    document.title = seo.title;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, snapshot]);

  return null;
}

export default function App() {
  return (
    <>
      <RouteSeoAndScrollSync />
      <Routes>
        <Route element={<PublicLayoutOutlet />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/ecosystem" element={<EcosystemPage />} />
          <Route path="/ecosystem/:slug" element={<EcosystemDetailPage />} />
          <Route path="/solutions" element={<SolutionsPage />} />
          <Route path="/solutions/:slug" element={<SolutionDetailPage />} />
          <Route path="/innovation" element={<InnovationPage />} />
          <Route path="/innovation/:slug" element={<InnovationDetailPage />} />
          <Route path="/partnerships" element={<PartnershipsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/insights/:slug" element={<InsightDetailPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/careers/:slug" element={<CareerDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/dev/design-system" element={<DesignSystemPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Editor & Admin accessible routes */}
        <Route path="/admin" element={<AdminLayout requireAdmin={false} />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="content" element={<AdminContentPage />} />
          <Route path="institutions" element={<AdminInstitutionsPage />} />
          <Route path="solutions" element={<AdminSolutionsPage />} />
          <Route path="articles" element={<AdminArticlesPage />} />
          <Route path="events" element={<AdminEventsPage />} />
        </Route>

        {/* Administrator-only routes */}
        <Route path="/admin" element={<AdminLayout requireAdmin={true} />}>
          <Route path="enquiries" element={<AdminEnquiriesPage />} />
          <Route path="careers" element={<AdminCareersPage />} />
          <Route path="media" element={<AdminMediaPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="audit" element={<AdminAuditPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </>
  );
}
