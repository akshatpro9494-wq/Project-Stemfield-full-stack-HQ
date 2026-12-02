export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
  hasMegaMenu?: 'ecosystem' | 'solutions';
}

export const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Ecosystem', href: '/ecosystem', hasMegaMenu: 'ecosystem' },
  { label: 'Solutions', href: '/solutions', hasMegaMenu: 'solutions' },
  { label: 'Innovation', href: '/innovation' },
  { label: 'Insights', href: '/insights' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
];

export const HEADER_PRIMARY_CTA: NavLinkItem = {
  label: 'Partner with us',
  href: '/partnerships',
};

export const MEGA_MENU_FEATURED = {
  ecosystem: {
    heading: 'Verified Educational Ecosystem',
    subheading: 'Associated K–12 schools, multi-sport academy, and STEM innovation hub.',
    previewMediaPath: '/images/campus/vijay-nagar-facade.jpg',
    previewMediaAlt: 'Stemfield International School Vijay Nagar campus facade',
    previewLabel: 'Vijay Nagar Campus · CBSE 1030708',
    ctaLabel: 'Open Full Directory & 3D Map',
    ctaHref: '/ecosystem',
  },
  solutions: {
    heading: 'Institutional Solutions Architecture',
    subheading: 'Curriculum integration, Robotics & AI laboratories, aerospace, and faculty development.',
    previewMediaPath: '/images/robotics/skill-lab-01.jpg',
    previewMediaAlt: 'Inside the Stemfield Robotics and AI Skill Laboratory',
    previewLabel: 'Aerobay Robotics & AI Skill Lab',
    ctaLabel: 'Browse All 9 Solution Frameworks',
    ctaHref: '/solutions',
  },
};

export const FOOTER_NAVIGATION = {
  organization: [
    { label: 'About Us & Chronology', href: '/about' },
    { label: 'Educational Ecosystem', href: '/ecosystem' },
    { label: 'Institutional Solutions', href: '/solutions' },
    { label: 'Innovation Showcase', href: '/innovation' },
  ],
  engagement: [
    { label: 'Institutional Partnerships', href: '/partnerships' },
    { label: 'Insights & Events', href: '/insights' },
    { label: 'Careers', href: '/careers' },
    { label: 'Contact & Disclosure', href: '/contact' },
    { label: 'Site Search', href: '/search' },
  ],
  governance: [
    { label: 'Privacy Notice (Provisional)', href: '/privacy' },
    { label: 'Terms of Use (Provisional)', href: '/terms' },
    { label: 'Staff Portal', href: '/admin/login' },
  ],
  verifiedExternalReferences: [
    { label: 'Stemfield International School — Vijay Nagar', href: 'https://www.stemfield.com/' },
    { label: 'Stemfield International School — Baldeobagh', href: 'https://baldeobagh.stemfield.com/' },
    { label: 'Stemfield Sports Academy', href: 'https://ssa.stemfield.com/' },
    { label: 'Stemfield Innovation Hub (Labs)', href: 'https://www.stemfieldlabs.com/' },
  ],
};

export interface AdminNavItem {
  label: string;
  href: string;
  adminOnly?: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: 'Overview', href: '/admin' },
  { label: 'Content CMS', href: '/admin/content' },
  { label: 'Institutions', href: '/admin/institutions' },
  { label: 'Solutions', href: '/admin/solutions' },
  { label: 'Articles', href: '/admin/articles' },
  { label: 'Events', href: '/admin/events' },
  { label: 'Enquiries', href: '/admin/enquiries', adminOnly: true },
  { label: 'Careers & Applicants', href: '/admin/careers', adminOnly: true },
  { label: 'Media Registry', href: '/admin/media', adminOnly: true },
  { label: 'Staff & Roles', href: '/admin/users', adminOnly: true },
  { label: 'Audit Log', href: '/admin/audit', adminOnly: true },
  { label: 'Settings', href: '/admin/settings', adminOnly: true },
];
