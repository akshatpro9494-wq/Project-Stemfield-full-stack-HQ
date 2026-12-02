export interface BrandLogoManifestItem {
  id: string;
  localPath: string;
  sourceUrl: string;
  institution: string;
  description: string;
  usagePermission: string;
  retrievedDate: string;
  altText: string;
  attribution: string;
  surfacePolarity: 'light' | 'dark' | 'any';
  width: number;
  height: number;
}

export interface InstitutionalPhotoManifestItem {
  id: string;
  localPath: string;
  webpPath?: string;
  sourceUrl: string;
  institution: string;
  galleryCategory:
    | 'Campuses'
    | 'Robotics & AI'
    | 'Classrooms & Labs'
    | 'Sports Infrastructure'
    | 'Innovation & Dubai'
    | 'Leadership'
    | 'Events & Transport';
  branchTag: 'Vijay Nagar' | 'Baldeobagh' | 'Sports Academy' | 'Innovation Hub' | 'Group Leadership';
  title: string;
  description: string;
  usagePermission: string;
  retrievedDate: string;
  altText: string;
  attribution: string;
  optimizationStatus: string;
  width: number;
  height: number;
  relatedSlugs: string[];
  isIllustrativeConcept: false;
}

export const BRAND_LOGO_MANIFEST: BrandLogoManifestItem[] = [
  {
    id: 'brand-stemfield-mark',
    localPath: '/brand/stemfield-mark.png',
    sourceUrl: 'https://www.stemfield.com/images/favicon.png',
    institution: 'Shared Stemfield Brand Mark (Used with approved Manrope corporate wordmark)',
    description: 'Four-leaf emerald clover emblem cropped/verified from official Stemfield institutional assets.',
    usagePermission: 'Authorized institutional brand mark',
    retrievedDate: '2026-12-02',
    altText: 'Stemfield four-leaf emerald brand emblem',
    attribution: 'Stemfield Official Institutional Assets',
    surfacePolarity: 'any',
    width: 128,
    height: 125,
  },
  {
    id: 'brand-stemfield-school-logo',
    localPath: '/brand/stemfield-school-logo.png',
    sourceUrl: 'https://www.stemfield.com/images/logo.png',
    institution: 'Stemfield International School — Vijay Nagar & Baldeobagh',
    description: 'Official school lockup featuring dark typography and emerald brand emblem (for light surfaces only).',
    usagePermission: 'Authorized school logo',
    retrievedDate: '2026-12-02',
    altText: 'Stemfield International School official logo',
    attribution: 'Stemfield International School (stemfield.com)',
    surfacePolarity: 'light',
    width: 400,
    height: 95,
  },
  {
    id: 'brand-stemfield-group',
    localPath: '/brand/stemfield-group.png',
    sourceUrl: 'https://www.stemfield.com/images/stemfield-group.png',
    institution: 'Stemfield Group of Education',
    description: 'Official Stemfield Group emblem and lockup in dark ink for light surfaces.',
    usagePermission: 'Authorized ecosystem brand mark',
    retrievedDate: '2026-12-02',
    altText: 'Stemfield Group of Education official mark',
    attribution: 'Stemfield Group of Education (stemfield.com)',
    surfacePolarity: 'light',
    width: 450,
    height: 153,
  },
  {
    id: 'brand-stemfield-sports-logo',
    localPath: '/brand/stemfield-sports-logo.png',
    sourceUrl: 'https://ssa.stemfield.com/images/logo.png',
    institution: 'Stemfield Sports Academy',
    description: 'Official Stemfield Sports Academy lockup in dark green/black ink for light surfaces.',
    usagePermission: 'Authorized academy logo',
    retrievedDate: '2026-12-02',
    altText: 'Stemfield Sports Academy official logo',
    attribution: 'Stemfield Sports Academy (ssa.stemfield.com)',
    surfacePolarity: 'light',
    width: 190,
    height: 80,
  },
  {
    id: 'brand-stemfield-labs-logo',
    localPath: '/brand/stemfield-labs-logo.png',
    sourceUrl: 'https://www.stemfieldlabs.com/assets/images/logo.png',
    institution: 'Stemfield Innovation Hub / Stemfield Labs',
    description: 'Official Stemfield Labs high-resolution white wordmark lockup strictly for dark obsidian surfaces.',
    usagePermission: 'Authorized STEM innovation brand lockup',
    retrievedDate: '2026-12-02',
    altText: 'Stemfield Labs official white logo lockup',
    attribution: 'Stemfield Labs (stemfieldlabs.com)',
    surfacePolarity: 'dark',
    width: 844,
    height: 238,
  },
  {
    id: 'brand-stemfield-logos-crest',
    localPath: '/brand/stemfield-logos-crest.png',
    sourceUrl: 'https://www.stemfield.com/images/logos.png',
    institution: 'Stemfield Institutional Heritage Crest',
    description: 'Combined institutional crest badge sourced from stemfield.com.',
    usagePermission: 'Authorized school badge',
    retrievedDate: '2026-12-02',
    altText: 'Stemfield institutional crest emblem',
    attribution: 'Stemfield International School (stemfield.com)',
    surfacePolarity: 'any',
    width: 140,
    height: 103,
  },
];

export const ASSET_PROVENANCE_MANIFEST: InstitutionalPhotoManifestItem[] = [
  {
    id: 'media-vijay-nagar-facade',
    localPath: '/images/campus/vijay-nagar-facade.jpg',
    webpPath: '/images/campus/vijay-nagar-facade.webp',
    sourceUrl: 'https://www.stemfield.com/images/slider/banner1.jpg',
    institution: 'Stemfield International School — Vijay Nagar',
    galleryCategory: 'Campuses',
    branchTag: 'Vijay Nagar',
    title: 'Vijay Nagar Campus Architectural Facade',
    description:
      'Main architectural elevation and entrance courtyard of Stemfield International School at JDA Scheme 41, Vijay Nagar, Jabalpur.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Architectural exterior facade of Stemfield International School Vijay Nagar campus in Jabalpur bathed in daylight.',
    attribution: 'Stemfield International School (stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 1375,
    height: 700,
    relatedSlugs: ['home', 'stemfield-international-school-vijay-nagar', 'curriculum-design-integration'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-vijay-nagar-aerial',
    localPath: '/images/campus/vijay-nagar-aerial-campus.jpg',
    webpPath: '/images/campus/vijay-nagar-aerial-campus.webp',
    sourceUrl: 'https://www.stemfield.com/images/campus/campus-1.jpg',
    institution: 'Stemfield International School — Vijay Nagar',
    galleryCategory: 'Campuses',
    branchTag: 'Vijay Nagar',
    title: 'Vijay Nagar 8,000 sq. mtr. Campus Aerial Perspective',
    description:
      'Aerial view across the academic wings and outdoor sports complexes at Stemfield International School, Vijay Nagar.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Aerial perspective of the Stemfield International School Vijay Nagar campus buildings and outdoor athletic grounds.',
    attribution: 'Stemfield International School (stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 960,
    height: 700,
    relatedSlugs: ['stemfield-international-school-vijay-nagar', 'about'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-vijay-nagar-campus',
    localPath: '/images/campus/vijay-nagar-campus.jpg',
    webpPath: '/images/campus/vijay-nagar-campus.webp',
    sourceUrl: 'https://www.stemfield.com/images/campus/campus-2.jpg',
    institution: 'Stemfield International School — Vijay Nagar',
    galleryCategory: 'Campuses',
    branchTag: 'Vijay Nagar',
    title: 'Academic Building & Courtyard Complex',
    description:
      'Multi-storey instructional block housing 54 structured classrooms and science laboratories in Jabalpur.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Exterior courtyard and classroom building block at Stemfield International School Vijay Nagar.',
    attribution: 'Stemfield International School (stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 960,
    height: 720,
    relatedSlugs: ['stemfield-international-school-vijay-nagar', 'educator-teacher-development'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-baldeobagh-campus',
    localPath: '/images/campus/baldeobagh-campus.jpg',
    webpPath: '/images/campus/baldeobagh-campus.webp',
    sourceUrl: 'https://baldeobagh.stemfield.com/images/campus/1.jpg',
    institution: 'Stemfield International School — Baldeobagh',
    galleryCategory: 'Campuses',
    branchTag: 'Baldeobagh',
    title: 'Baldeobagh Campus Main Building',
    description:
      'Established 2010 CBSE campus at Anand Colony, Cherital Ward, Baldeobagh, Jabalpur managed under Smt. Madhu Surendra Adarsh Shikshan Samiti.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Main campus building at Stemfield International School Baldeobagh in Jabalpur.',
    attribution: 'Stemfield International School — Baldeobagh (baldeobagh.stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 480,
    height: 300,
    relatedSlugs: ['stemfield-international-school-baldeobagh'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-robotics-skill-lab-01',
    localPath: '/images/robotics/skill-lab-01.jpg',
    webpPath: '/images/robotics/skill-lab-01.webp',
    sourceUrl: 'https://www.stemfield.com/images/skill-lab/1.jpg',
    institution: 'Stemfield International School — Vijay Nagar (Aerobay Skill Lab)',
    galleryCategory: 'Robotics & AI',
    branchTag: 'Vijay Nagar',
    title: 'Robotics, AI & Composite Skill Laboratory Benchtop Stations',
    description:
      'Authentic facility photograph of student robotics, microcontrollers, and composite STEM hardware workstations inside the school Skill Lab.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Inside the Stemfield Robotics and AI Skill Laboratory showing structured student workbenches and prototyping hardware.',
    attribution: 'Stemfield International School (stemfield.com/skill-lab)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 992,
    height: 660,
    relatedSlugs: ['robotics-education', 'robotics-sensing-control', 'institutional-stem-laboratories'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-robotics-skill-lab-04',
    localPath: '/images/robotics/skill-lab-04.jpg',
    webpPath: '/images/robotics/skill-lab-04.webp',
    sourceUrl: 'https://www.stemfield.com/images/skill-lab/4.jpg',
    institution: 'Stemfield International School — Vijay Nagar (Aerobay Skill Lab)',
    galleryCategory: 'Robotics & AI',
    branchTag: 'Vijay Nagar',
    title: 'Applied Electronics, Drones & Mechanical Fabrication Zone',
    description:
      'Hands-on STEM laboratory interior equipped for embedded circuitry, drone assembly, and modular fabrication.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Applied STEM skill lab workstations outfitted for electronics assembly and drone prototyping.',
    attribution: 'Stemfield International School (stemfield.com/skill-lab)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 990,
    height: 660,
    relatedSlugs: ['electronics-embedded-systems', 'aerospace-education', 'electronic-circuit-logic'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-robotics-lab-banner',
    localPath: '/images/robotics/stemfield-lab-banner.png',
    webpPath: '/images/robotics/stemfield-lab-banner.webp',
    sourceUrl: 'https://www.stemfield.com/images/stem-lab.png',
    institution: 'Stemfield Innovation Hub / School STEM Lab',
    galleryCategory: 'Robotics & AI',
    branchTag: 'Innovation Hub',
    title: 'STEM Innovation Laboratory Showcase Environment',
    description:
      'Dedicated STEM innovation studio photograph highlighting robotics, coding, and multidisciplinary inquiry stations.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'STEM laboratory environment highlighting collaborative robotics and engineering workstations.',
    attribution: 'Stemfield International School (stemfield.com)',
    optimizationStatus: 'Verified PNG + WebP optimized',
    width: 480,
    height: 300,
    relatedSlugs: ['stemfield-innovation-hub', 'ai-machine-learning-education', 'ai-perception-pipeline'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-computer-science-lab',
    localPath: '/images/facilities/computer-science-lab.jpg',
    webpPath: '/images/facilities/computer-science-lab.webp',
    sourceUrl: 'https://baldeobagh.stemfield.com/images/facilities/cs-lab.jpg',
    institution: 'Stemfield International School — Baldeobagh',
    galleryCategory: 'Classrooms & Labs',
    branchTag: 'Baldeobagh',
    title: 'Computer Science & Programming Laboratory',
    description:
      'Structured computer science laboratory supporting programming fundamentals, algorithmic thinking, and digital literacy.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Row of student desktop workstations inside the Stemfield computer science laboratory.',
    attribution: 'Stemfield International School — Baldeobagh',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 480,
    height: 300,
    relatedSlugs: ['programming-computational-thinking', 'ai-machine-learning-education'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-kindergarten-classroom',
    localPath: '/images/facilities/kindergarten.jpg',
    webpPath: '/images/facilities/kindergarten.webp',
    sourceUrl: 'https://baldeobagh.stemfield.com/images/facilities/kindergarten.jpg',
    institution: 'Stemfield International School — Baldeobagh',
    galleryCategory: 'Classrooms & Labs',
    branchTag: 'Baldeobagh',
    title: 'Foundational Early-Years Learning Studio',
    description:
      'Bright early-childhood learning space designed for sensory discovery, foundational literacy, and structured play.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Early years classroom furnished with modular child-safe learning tables and visual educational displays.',
    attribution: 'Stemfield International School — Baldeobagh',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 375,
    height: 236,
    relatedSlugs: ['stemfield-english-academy', 'experiential-learning'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-swimming-pool',
    localPath: '/images/facilities/swimming-pool-hd.jpg',
    webpPath: '/images/facilities/swimming-pool-hd.webp',
    sourceUrl: 'https://www.stemfield.com/images/campus/swimming-pool.jpg',
    institution: 'Stemfield International School — Vijay Nagar & Sports Academy',
    galleryCategory: 'Sports Infrastructure',
    branchTag: 'Vijay Nagar',
    title: 'Indoor Aquatic Swimming Pool Complex',
    description:
      'Supervised campus swimming pool facility used for aquatic conditioning and student athletic training.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Clear multi-lane swimming pool complex inside the Stemfield campus.',
    attribution: 'Stemfield International School (stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 960,
    height: 700,
    relatedSlugs: ['stemfield-sports-academy', 'experiential-learning'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-athletics-complex',
    localPath: '/images/sports/athletics-complex.jpg',
    webpPath: '/images/sports/athletics-complex.webp',
    sourceUrl: 'https://www.stemfield.com/images/campus/sports.jpg',
    institution: 'Stemfield Sports Academy & Vijay Nagar Campus',
    galleryCategory: 'Sports Infrastructure',
    branchTag: 'Sports Academy',
    title: 'Outdoor Athletics Track & Multi-Sport Field',
    description:
      'Outdoor sports complex supporting track athletics, football turf training, cricket practice, and basketball.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Outdoor track and field sports grounds at Stemfield Sports Academy in Jabalpur.',
    attribution: 'Stemfield International School & Sports Academy',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 960,
    height: 700,
    relatedSlugs: ['stemfield-sports-academy', 'experiential-learning'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-tennis-court',
    localPath: '/images/sports/tennis-court.jpg',
    webpPath: '/images/sports/tennis-court.webp',
    sourceUrl: 'https://ssa.stemfield.com/images/tennis.jpg',
    institution: 'Stemfield Sports Academy',
    galleryCategory: 'Sports Infrastructure',
    branchTag: 'Sports Academy',
    title: 'All-Weather Synthetic Lawn Tennis Courts',
    description:
      'Competition-grade surfaced tennis courts operated within Stemfield Sports Academy alongside cricket, football, shooting, and swimming.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Green all-weather lawn tennis court at Stemfield Sports Academy with net and perimeter fencing.',
    attribution: 'Stemfield Sports Academy (ssa.stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 1600,
    height: 800,
    relatedSlugs: ['stemfield-sports-academy'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-labs-dubai-office',
    localPath: '/images/innovation/labs-feature-1.jpg',
    webpPath: '/images/innovation/labs-feature-1.webp',
    sourceUrl: 'https://www.stemfieldlabs.com/assets/images/feature/feature-1.jpg',
    institution: 'Stemfield Innovation Hub / Stemfield Skill Education Service LLC',
    galleryCategory: 'Innovation & Dubai',
    branchTag: 'Innovation Hub',
    title: 'Business Bay Dubai International Hub Presence',
    description:
      'Official photograph published on stemfieldlabs.com highlighting its Business Bay, Dubai international STEM innovation presence (Silver Tower, Office 1606).',
    usagePermission: 'Authorized official Stemfield Labs asset',
    retrievedDate: '2026-12-02',
    altText:
      'Modern commercial tower skyline in Business Bay Dubai associated with Stemfield Innovation Hub.',
    attribution: 'Stemfield Labs (stemfieldlabs.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 768,
    height: 512,
    relatedSlugs: ['stemfield-innovation-hub', 'aerospace-lift-principles', 'mathematical-orbital-geometry'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-school-transport',
    localPath: '/images/campus/school-transport.jpg',
    webpPath: '/images/campus/school-transport.webp',
    sourceUrl: 'https://baldeobagh.stemfield.com/images/facilities/transport.jpg',
    institution: 'Stemfield International School — Baldeobagh',
    galleryCategory: 'Events & Transport',
    branchTag: 'Baldeobagh',
    title: 'Dedicated Institutional Transport Fleet',
    description:
      'Verified campus transportation fleet serving student routes across Jabalpur.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Yellow institutional transport vehicles parked along the Stemfield campus drive.',
    attribution: 'Stemfield International School — Baldeobagh',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 400,
    height: 250,
    relatedSlugs: ['stemfield-international-school-baldeobagh'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-campus-video-poster',
    localPath: '/images/events/campus-video-poster.jpg',
    webpPath: '/images/events/campus-video-poster.webp',
    sourceUrl: 'https://www.stemfield.com/images/video-poster.jpg',
    institution: 'Stemfield International School — Vijay Nagar',
    galleryCategory: 'Events & Transport',
    branchTag: 'Vijay Nagar',
    title: 'Institutional Campus Showcase Poster Frame',
    description:
      'Official wide-format institutional overview still published on stemfield.com.',
    usagePermission: 'School-authorized official website photography',
    retrievedDate: '2026-12-02',
    altText:
      'Wide overview photograph of Stemfield campus assembly and architectural grounds.',
    attribution: 'Stemfield International School (stemfield.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 480,
    height: 300,
    relatedSlugs: ['stemfield-international-school-vijay-nagar', 'about'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-leadership-parv-jaiswal',
    localPath: '/images/leadership/visionary-1.jpg',
    webpPath: '/images/leadership/visionary-1.webp',
    sourceUrl: 'https://www.stemfieldlabs.com/assets/images/visionary/visionary-1.jpg',
    institution: 'Stemfield Group & Stemfield Eduventures Private Limited (Director Lead)',
    galleryCategory: 'Leadership',
    branchTag: 'Group Leadership',
    title: 'Mr. Parv Jaiswal — Leadership Portrait',
    description:
      'Authorized leadership portrait published on stemfieldlabs.com for Mr. Parv Jaiswal (also recorded in MCA leads as Director Parv Surendrakumar Jaiswal).',
    usagePermission: 'Authorized official Stemfield leadership photograph',
    retrievedDate: '2026-12-02',
    altText: 'Portrait of Mr. Parv Jaiswal, Director and Educational Leader at Stemfield.',
    attribution: 'Stemfield Labs (stemfieldlabs.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 390,
    height: 498,
    relatedSlugs: ['about'],
    isIllustrativeConcept: false,
  },
  {
    id: 'media-leadership-supriya-jaiswal',
    localPath: '/images/leadership/visionary-2.jpg',
    webpPath: '/images/leadership/visionary-2.webp',
    sourceUrl: 'https://www.stemfieldlabs.com/assets/images/visionary/visionary-2.jpg',
    institution: 'Stemfield Group & Stemfield Eduventures Private Limited (Director Lead)',
    galleryCategory: 'Leadership',
    branchTag: 'Group Leadership',
    title: 'Mrs. Supriya Jaiswal — Leadership Portrait',
    description:
      'Authorized leadership portrait published on stemfieldlabs.com for Mrs. Supriya Jaiswal (also recorded in MCA leads as Director Supriya Parv Jaiswal).',
    usagePermission: 'Authorized official Stemfield leadership photograph',
    retrievedDate: '2026-12-02',
    altText: 'Portrait of Mrs. Supriya Jaiswal, Director and Educational Leader at Stemfield.',
    attribution: 'Stemfield Labs (stemfieldlabs.com)',
    optimizationStatus: 'Verified JPEG + WebP optimized',
    width: 420,
    height: 600,
    relatedSlugs: ['about'],
    isIllustrativeConcept: false,
  },
];
