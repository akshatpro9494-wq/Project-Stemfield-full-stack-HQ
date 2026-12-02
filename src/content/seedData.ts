import { ASSET_PROVENANCE_MANIFEST } from './assetManifest.js';
import type {
  AuditLogEntry,
  ContentRecord,
  ContentRevision,
  EnquiryRecord,
  InnovationProject,
  InsightItem,
  InstitutionProfile,
  JobApplicationRecord,
  JobVacancy,
  MediaAsset,
  SiteSettings,
  SolutionProfile,
  StaffMember,
} from '../types/domain.js';

export const SEED_MEDIA: MediaAsset[] = ASSET_PROVENANCE_MANIFEST.map((item) => ({
  id: item.id,
  path: item.localPath,
  webpPath: item.webpPath,
  width: item.width,
  height: item.height,
  title: item.title,
  altText: item.altText,
  caption: item.description,
  attribution: item.attribution,
  license: item.usagePermission,
  usagePermission: item.usagePermission,
  isIllustrativeConcept: item.isIllustrativeConcept,
  relatedSlugs: item.relatedSlugs,
  institution: item.institution,
  sourceUrl: item.sourceUrl,
  galleryCategory: item.galleryCategory,
  branchTag: item.branchTag,
  retrievedDate: item.retrievedDate,
  optimizationStatus: item.optimizationStatus,
}));

export const SEED_INSTITUTIONS: InstitutionProfile[] = [
  {
    id: 'inst-sis-vijay-nagar',
    slug: 'stemfield-international-school-vijay-nagar',
    name: 'Stemfield International School — Vijay Nagar',
    category: 'School Education',
    legalEntity: 'Associated CBSE K–12 School (Affiliation 1030708)',
    relationshipNote:
      'Flagship CBSE K–12 campus in Jabalpur operating independently for school admissions via stemfield.com. Maintained legally distinct from Stemfield Eduventures Private Limited.',
    locationLabel: 'Vijay Nagar, Jabalpur, MP 482002',
    summary:
      'CBSE-affiliated (1030708 · School Code 50672) 8,000 sq. mtr. campus featuring 54 classrooms, an Aerobay Labs Robotics & AI Skill Lab, and indoor aquatic facilities.',
    overview:
      'Located at JDA Scheme 41 near Prince Viraj Hotel behind Vijay Nagar, Stemfield International School — Vijay Nagar spans 8,000 sq. mtr. (~3 acres) and operates under Principal Mrs. Manmeet Kohli with 78 academic and support staff (12 PGT, 13 TGT, 22 PRT, Special Educator, and Counsellor). Published institutional recognitions include the ICUC Ultratech Endowment Award 2020, Scoo News Global Educators Fest recognition, and Rexkaramveer Award 2019 by iCONGO, alongside public board result disclosures for 2023–24, 2024–25, and 2025–26.',
    focusAreas: [
      'CBSE K–12 Curriculum (Affiliation 1030708)',
      'Aerobay Robotics, AI & Composite Skill Lab',
      'Physics, Chemistry, Biology, Maths & CS Labs',
      'Indoor Swimming Pool & Athletics Grounds',
    ],
    externalUrl: 'https://www.stemfield.com/',
    sourceLabel: 'stemfield.com (Verified School Portal)',
    mediaId: 'media-vijay-nagar-facade',
    provenanceIds: ['prov-sis-vijay-nagar', 'prov-group-origins'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
    verifiedDetails: {
      address: 'JDA Scheme 41, Near Prince Viraj Hotel, Gram Kachnari, Behind Vijay Nagar, Jabalpur, MP 482002',
      phones: ['7224000994', '7224000996', '9893344018'],
      email: 'stemfieldschool@gmail.com',
      affiliationCode: 'CBSE Affiliation 1030708 · School Code 50672',
      facultySummary: 'Principal Mrs. Manmeet Kohli · 78 Total Staff (12 PGT, 13 TGT, 22 PRT, Counsellor, Special Educator)',
      highlights: [
        '8,000 sq. mtr. (~3 acre) campus · 54 classrooms',
        'Aerobay Labs Robotics & AI Composite Skill Lab',
        'Published Board Results: 2023–24, 2024–25, 2025–26',
      ],
    },
  },
  {
    id: 'inst-sis-baldeobagh',
    slug: 'stemfield-international-school-baldeobagh',
    name: 'Stemfield International School — Baldeobagh',
    category: 'School Education',
    legalEntity: 'Smt. Madhu Surendra Adarsh Shikshan Samiti (Est. 2010)',
    relationshipNote:
      'Foundational CBSE campus managed by Smt. Madhu Surendra Adarsh Shikshan Samiti since 2010. Direct campus admissions are handled on baldeobagh.stemfield.com.',
    locationLabel: 'Baldeobagh, Cherital Ward, Jabalpur, MP 482002',
    summary:
      'Established in 2010 on a 3-acre campus in Baldeobagh up to Class XII (CBSE Bhopal Region), serving 1,500+ students with 60+ teachers and 20+ co-curricular activities.',
    overview:
      'Situated at Anand Colony near Sangam Colony in Baldeobagh, this foundational Stemfield institution delivers CBSE education up to Senior Secondary (Class XII). Equipped with structured early-years kindergarten studios, computer science laboratories, institutional transport, and 20+ co-curricular activities, it stands as the original 2010 schooling cornerstone of the wider Stemfield community.',
    focusAreas: [
      'CBSE Bhopal Region up to Class XII',
      '1,500+ Students & 60+ Faculty',
      'Computer Science & Early-Years Studios',
      '20+ Structured Co-curricular Disciplines',
    ],
    externalUrl: 'https://baldeobagh.stemfield.com/',
    sourceLabel: 'baldeobagh.stemfield.com (Verified School Portal)',
    mediaId: 'media-baldeobagh-campus',
    provenanceIds: ['prov-sis-baldeobagh', 'prov-society-entity'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
    verifiedDetails: {
      address: 'Anand Colony, Near Sangam Colony, Baldeo Bagh, Cherital Ward, Jabalpur, MP 482002',
      phones: ['0761-4010507', '0761-4010508', '6264805939', '+91-9893056997'],
      email: 'stemfieldbaldeobagh@gmail.com',
      affiliationCode: 'CBSE Bhopal Region up to Class XII · Est. 2010',
      facultySummary: '1,500+ Students · 60+ Teachers · 20+ Co-curricular Activities',
      highlights: [
        '3-acre foundational campus managed by Smt. Madhu Surendra Adarsh Shikshan Samiti',
        'Dedicated Computer Science Lab & Early-Years Kindergarten Studio',
        'Served by dedicated institutional bus fleet',
      ],
    },
  },
  {
    id: 'inst-sports-academy',
    slug: 'stemfield-sports-academy',
    name: 'Stemfield Sports Academy',
    category: 'Sports & Physical Education',
    legalEntity: 'Associated Sports Academy Initiative (ssa.stemfield.com)',
    relationshipNote:
      'Dedicated athletic training and multi-discipline physical education center operating alongside school campuses within the Stemfield ecosystem.',
    locationLabel: 'Jabalpur Sports Infrastructure',
    summary:
      'Structured multi-sport athletic complex covering 9 disciplines: Cricket, Football, Table Tennis, Shooting, Lawn Tennis, Athletics, Swimming, Basketball, and Yoga.',
    overview:
      'Stemfield Sports Academy unifies physical discipline, technical coaching, and structured competition facilities across outdoor athletics tracks, all-weather synthetic tennis courts, an indoor swimming complex, shooting range, basketball courts, football turf, and yoga instruction.',
    focusAreas: [
      'Cricket, Football & Basketball',
      'All-Weather Lawn Tennis & Table Tennis',
      'Indoor Swimming Pool & Shooting Range',
      'Track Athletics & Mindful Yoga Conditioning',
    ],
    externalUrl: 'https://ssa.stemfield.com/',
    sourceLabel: 'ssa.stemfield.com (Verified Portal)',
    mediaId: 'media-tennis-court',
    provenanceIds: ['prov-sports-academy'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
    verifiedDetails: {
      highlights: [
        '9 Published Disciplines: Cricket, Football, Table Tennis, Shooting, Tennis, Athletics, Swimming, Basketball, Yoga',
        'Competition-grade surfaced tennis courts and indoor multi-lane aquatic pool',
      ],
    },
  },
  {
    id: 'inst-innovation-hub',
    slug: 'stemfield-innovation-hub',
    name: 'Stemfield Innovation Hub (Stemfield Labs)',
    category: 'STEM & Innovation',
    legalEntity: 'Associated STEM Hub & Dubai Entity (Stemfield Skill Education Service LLC)',
    relationshipNote:
      'Published STEM & experiential curriculum showcase operating at stemfieldlabs.com with international office presence at Silver Tower, Business Bay, Dubai, UAE. Kept legally distinct from Stemfield Eduventures Private Limited.',
    locationLabel: 'Jabalpur, India & Business Bay, Dubai, UAE',
    summary:
      'Experiential STEM & future-skills hub covering Aerospace, Drones, Coding & AI, Machine Learning, Design Thinking, Astronomy, Rocketry, Woodworking, Pottery, and Entrepreneurship.',
    overview:
      'Showcased on stemfieldlabs.com, Stemfield Innovation Hub bridges creative making with deep engineering fluency—spanning Aerospace & Rocketry, Unmanned Drones, Coding & Machine Learning, Design Thinking, Astronomy, Woodworking, Pottery, and Entrepreneurship, backed by published contact presence in Business Bay, Dubai.',
    focusAreas: [
      'Aerospace, Drones & Rocketry',
      'Coding, AI & Machine Learning',
      'Design Thinking & Entrepreneurship',
      'Astronomy, Woodworking & Tactile Craft',
    ],
    externalUrl: 'https://www.stemfieldlabs.com/',
    sourceLabel: 'stemfieldlabs.com (Verified Portal)',
    mediaId: 'media-robotics-skill-lab-01',
    provenanceIds: ['prov-innovation-hub', 'prov-dubai-entity'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
    verifiedDetails: {
      address: '1606 Silver Tower, Business Bay, Dubai, UAE (Stemfield Skill Education Service LLC)',
      phones: ['+971 54475 7039', '+971 50636 7771'],
      email: 'info@stemfield.net',
      highlights: [
        '10 Published Programs: Aerospace, Drones, Coding & AI, ML, Design Thinking, Astronomy, Rocketry, Woodworking, Pottery, Entrepreneurship',
        'Catalyzed by school modernization led since 2020 by Mr. Parv Jaiswal & Mrs. Supriya Jaiswal',
      ],
    },
  },
  {
    id: 'inst-english-academy',
    slug: 'stemfield-english-academy',
    name: 'Stemfield English Academy',
    category: 'Language & Communication',
    legalEntity: 'Associated Communication Learning Initiative',
    relationshipNote:
      'Referenced in Stemfield Group educational records as an articulation, reading, and spoken English proficiency initiative.',
    locationLabel: 'Associated Communication Track',
    summary:
      'English articulation, academic literacy, and presentation fluency initiative complementing foundational schooling and STEM inquiry.',
    overview:
      'Stemfield English Academy equips students across grade bands with confident technical explanation, structured comprehension, and spoken fluency so scientific curiosity is matched by articulate communication.',
    focusAreas: ['Spoken English Fluency', 'Academic Writing & Rhetoric', 'Presentation & Debate'],
    externalUrl: 'https://www.stemfield.com/home',
    sourceLabel: 'stemfield.com (Ecosystem Reference)',
    mediaId: 'media-kindergarten-classroom',
    provenanceIds: ['prov-english-academy'],
    status: 'published',
    approvalStatus: 'source_verified',
    isPreviewFixture: false,
  },
];

export const SEED_SOLUTIONS: SolutionProfile[] = [
  {
    id: 'sol-robotics',
    slug: 'robotics-education',
    title: 'Robotics Education & Mechatronics',
    category: 'Robotics',
    attributionNote:
      'Aligned with verified school Aerobay Robotics & AI Skill Lab programs and stemfieldlabs.com curriculum domains; commercial partnership packages scoped by consultation.',
    summary:
      'Structured kinematics, sensor loops, and mechatronic prototyping demonstrated inside live K–12 Robotics & AI Skill Laboratories.',
    overview:
      'Robotics education integrates mechanical articulation, embedded sensing, and closed-loop algorithmic logic. Backed by authentic K–12 lab deployments in Jabalpur, this framework prepares partner institutions to guide learners from basic actuation to proportional feedback engineering.',
    educationalObjectives: [
      'Master mechanical linkages, joint limits, and closed-loop sensor feedback.',
      'Translate environmental telemetry into predictable motor PWM responses.',
      'Document iterative prototyping rigorously inside student engineering logs.',
    ],
    intendedAudiences: ['K–12 Institutions', 'STEM Coordinators', 'Student Engineering Cohorts'],
    implementationApproaches: [
      'Dedicated Skill Lab workbenches modelled on proven Vijay Nagar lab stations.',
      'Project-based engineering sprints mapped cleanly into weekly school timetables.',
      'Structured safety checklists and faculty facilitation playbooks.',
    ],
    associatedInitiatives: ['Stemfield Innovation Hub', 'Stemfield International School — Vijay Nagar'],
    relatedSlugs: ['electronics-embedded-systems', 'institutional-stem-laboratories'],
    mediaId: 'media-robotics-skill-lab-01',
    provenanceIds: ['prov-innovation-hub', 'prov-sis-vijay-nagar'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-ai-ml',
    slug: 'ai-machine-learning-education',
    title: 'AI & Machine Learning Literacy',
    category: 'Artificial Intelligence',
    attributionNote:
      'Grounded in Coding, AI & Machine Learning pillars published on stemfieldlabs.com and K–12 computer science laboratory pedagogy.',
    summary:
      'Human-centered machine perception, feature extraction, classification confidence thresholds, and responsible computing literacy.',
    overview:
      'Instead of presenting artificial intelligence as an uninspectable black box, this framework guides learners step by step through input quantization, edge feature detection, confidence scoring, false-positive analysis, and human oversight.',
    educationalObjectives: [
      'Understand training data representation, features, and confidence gating.',
      'Critically evaluate false positives, ambiguity, and algorithmic bias.',
      'Connect linear algebra, probability, and Python foundations meaningfully.',
    ],
    intendedAudiences: ['Secondary & Senior Secondary Schools', 'Computer Science Departments'],
    implementationApproaches: [
      'Visual interactive perception exercises paired with computer lab coding.',
      'Cross-disciplinary ethics, science, and mathematics classroom seminars.',
    ],
    associatedInitiatives: ['Stemfield Innovation Hub', 'Stemfield International School — Baldeobagh'],
    relatedSlugs: ['programming-computational-thinking', 'robotics-education'],
    mediaId: 'media-computer-science-lab',
    provenanceIds: ['prov-innovation-hub'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-programming',
    slug: 'programming-computational-thinking',
    title: 'Programming & Computational Thinking',
    category: 'Programming',
    attributionNote:
      'Derived from verified computer science lab practices and stemfieldlabs.com Coding tracks.',
    summary:
      'Structured problem decomposition, state logic, and modular coding ladders progressing cleanly from visual blocks to typed code.',
    overview:
      'Computational thinking equips learners to break down ambiguous real-world problems into testable, modular procedures verified inside structured computer science labs.',
    educationalObjectives: [
      'Build mastery in decomposition, state management, and modular functions.',
      'Bridge visual flowcharts smoothly into Python, web logic, and embedded C++.',
      'Cultivate disciplined debugging, test cases, and collaborative code review.',
    ],
    intendedAudiences: ['Primary through Class XII Schools', 'Computer Science Faculty'],
    implementationApproaches: [
      'Grade-banded progression ladders inside networked school computer labs.',
      'Guided debugging clinics replacing rote syntax memorization.',
    ],
    associatedInitiatives: ['Stemfield Innovation Hub', 'Stemfield International School — Baldeobagh'],
    relatedSlugs: ['ai-machine-learning-education', 'curriculum-design-integration'],
    mediaId: 'media-computer-science-lab',
    provenanceIds: ['prov-innovation-hub', 'prov-sis-baldeobagh'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-aerospace',
    slug: 'aerospace-education',
    title: 'Aerospace, Drones & Rocketry',
    category: 'Aerospace',
    attributionNote:
      'Aligned with Aerospace, Drones, and Rocketry experiential themes published on stemfieldlabs.com.',
    summary:
      'Aerodynamic lift principles, unmanned drone flight dynamics, rocketry stability, and safe tabletop flight inquiry.',
    overview:
      'Connecting physics and geometry with physical flight systems, learners investigate airfoil angle of attack, boundary-layer stall onset, thrust-to-weight balance, and controlled unmanned aviation.',
    educationalObjectives: [
      'Relate airfoil camber and angle of attack to lift coefficients and stall.',
      'Apply vector mechanics and orbital geometry to trajectory reasoning.',
      'Build and test scale airframes and multi-rotor systems safely.',
    ],
    intendedAudiences: ['Middle & High School Science Departments', 'Innovation Makerspaces'],
    implementationApproaches: [
      'Interactive 3D wing airflow explorations paired with physical airframe labs.',
      'Supervised indoor micro-drone flight calibration workshops.',
    ],
    associatedInitiatives: ['Stemfield Innovation Hub'],
    relatedSlugs: ['robotics-education', 'experiential-learning'],
    mediaId: 'media-robotics-skill-lab-04',
    provenanceIds: ['prov-innovation-hub'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-electronics',
    slug: 'electronics-embedded-systems',
    title: 'Electronics & Embedded Systems',
    category: 'Electronics',
    attributionNote:
      'Aligned with Electronics, Prototyping & Composite Skill Lab bench stations verified across Stemfield campuses.',
    summary:
      'Low-voltage DC circuit analysis, measurement instrumentation, and microcontroller sensor interfacing.',
    overview:
      'Authentic hardware literacy grows from measuring voltage, current, resistance, and power dissipation directly on real breadboards before connecting sensors to microcontrollers.',
    educationalObjectives: [
      'Apply Ohm’s Law and series-parallel network calculations accurately.',
      'Verify thermal and current ratings for safe LED and actuator integration.',
      'Interface physical sensors cleanly with microcontrollers.',
    ],
    intendedAudiences: ['Physics & Electronics Classrooms', 'School Makerspaces'],
    implementationApproaches: [
      'Color-coded low-voltage DC benches with verified safety limits.',
      'Fault isolation and multimeter measurement practicums.',
    ],
    associatedInitiatives: ['Stemfield Innovation Hub', 'Stemfield International School — Vijay Nagar'],
    relatedSlugs: ['robotics-education', 'institutional-stem-laboratories'],
    mediaId: 'media-robotics-skill-lab-04',
    provenanceIds: ['prov-innovation-hub', 'prov-sis-vijay-nagar'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-stem-labs',
    slug: 'institutional-stem-laboratories',
    title: 'Institutional Laboratory Architecture',
    category: 'STEM Laboratories',
    attributionNote:
      'Modelled on operational Physics, Chemistry, Biology, CS, and Aerobay Robotics Skill Labs across Stemfield schools.',
    summary:
      'Spatial planning, ergonomic bench layout, safety zoning, and multi-disciplinary commissioning for school STEM facilities.',
    overview:
      'High-performing laboratories balance power distribution, durable work surfaces, clear sightlines, tool inventory discipline, and educator readiness so every class period produces safe hands-on engagement.',
    educationalObjectives: [
      'Design flexible multi-disciplinary studios for electronics, robotics, woodworking, and science.',
      'Establish laboratory safety rules, supervision workflows, and maintenance rhythms.',
    ],
    intendedAudiences: ['School Founders & Trustees', 'Principals', 'Campus Planners'],
    implementationApproaches: [
      'Spatial footprint audit and infrastructure readiness assessment.',
      'Phased hardware commissioning coupled with teacher certification workshops.',
    ],
    associatedInitiatives: ['Stemfield International School — Vijay Nagar', 'Stemfield Innovation Hub'],
    relatedSlugs: ['educator-teacher-development', 'curriculum-design-integration'],
    mediaId: 'media-robotics-lab-banner',
    provenanceIds: ['prov-innovation-hub', 'prov-sis-vijay-nagar'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-curriculum',
    slug: 'curriculum-design-integration',
    title: 'Curriculum Design & Academic Integration',
    category: 'Curriculum Design',
    attributionNote:
      'Informed by CBSE K–12 academic pacing and Design Thinking / Entrepreneurship modules.',
    summary:
      'Seamless timetable alignment linking core CBSE science and mathematics standards directly with applied laboratory inquiry.',
    overview:
      'Experiential projects thrive when they deepen core academic mastery rather than competing with board exam timelines. Integrated pacing maps every hands-on lab build to underlying physics, computing, and mathematical outcomes.',
    educationalObjectives: [
      'Bind hands-on STEM experiments directly to core science and mathematics concepts.',
      'Establish portfolio-based assessment rubrics valuing empirical reasoning.',
    ],
    intendedAudiences: ['Academic Directors', 'Curriculum Boards', 'Partner Schools'],
    implementationApproaches: [
      'Term-wise academic pacing blueprints and teacher facilitation guides.',
      'Student showcase portfolios emphasizing hypothesis testing and communication.',
    ],
    associatedInitiatives: ['Stemfield International School — Vijay Nagar', 'Stemfield Innovation Hub'],
    relatedSlugs: ['educator-teacher-development', 'experiential-learning'],
    mediaId: 'media-vijay-nagar-campus',
    provenanceIds: ['prov-sis-vijay-nagar', 'prov-innovation-hub'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-teacher-dev',
    slug: 'educator-teacher-development',
    title: 'Educator & Faculty Development',
    category: 'Teacher Development',
    attributionNote:
      'Informed by 78+ Vijay Nagar and 60+ Baldeobagh faculty ecosystem standards.',
    summary:
      'Structured faculty capacity-building workshops empowering educators to lead inquiry-driven STEM, communication, and interdisciplinary classrooms.',
    overview:
      'Lasting educational quality rests upon supported, confident teachers. Faculty bootcamps equip science, computing, and language teachers to diagnose student misconceptions and facilitate safe laboratory inquiry.',
    educationalObjectives: [
      'Train teachers to troubleshoot hardware, code, and group inquiry calmly.',
      'Strengthen cross-department alignment across STEM and language educators.',
    ],
    intendedAudiences: ['School Faculty', 'Department Heads', 'Academic Coordinators'],
    implementationApproaches: [
      'Hands-on teacher bootcamps conducted directly on student laboratory stations.',
      'Structured peer-observation feedback and ongoing mentoring clinics.',
    ],
    associatedInitiatives: ['Stemfield International School — Vijay Nagar', 'Stemfield English Academy'],
    relatedSlugs: ['curriculum-design-integration', 'institutional-stem-laboratories'],
    mediaId: 'media-campus-video-poster',
    provenanceIds: ['prov-sis-vijay-nagar'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'sol-experiential',
    slug: 'experiential-learning',
    title: 'Sports, Tactile Craft & Holistic Learning',
    category: 'Experiential Learning',
    attributionNote:
      'Synthesized across Stemfield Sports Academy (9 sports), Pottery/Woodworking studios, and English communication programs.',
    summary:
      'Whole-student education balancing structured athletic discipline, tactile woodworking and pottery, astronomy, and articulate fluency.',
    overview:
      'Education beyond boundaries honors intellectual, physical, and creative craft together—pairing competitive lawn tennis and aquatic training with woodworking, pottery, astronomy observation, and clear communication.',
    educationalObjectives: [
      'Cultivate resilience, teamwork, and physical health across multi-sport coaching.',
      'Balance digital STEM fluency with hands-on woodworking, pottery, and clear rhetoric.',
    ],
    intendedAudiences: ['K–12 Campuses', 'Youth Academies', 'Co-curricular Leaders'],
    implementationApproaches: [
      'Balanced campus schedules integrating field athletics and tactile studios.',
      'Annual exhibition symposia where students present technical and creative work.',
    ],
    associatedInitiatives: ['Stemfield Sports Academy', 'Stemfield Innovation Hub', 'Stemfield English Academy'],
    relatedSlugs: ['curriculum-design-integration', 'robotics-education'],
    mediaId: 'media-athletics-complex',
    provenanceIds: ['prov-sports-academy', 'prov-innovation-hub'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
];

export const SEED_PROJECTS: InnovationProject[] = [
  {
    id: 'proj-robotics-control',
    slug: 'robotics-sensing-control',
    title: 'Interactive 3D Robotics & Articulated Kinematics Lab',
    category: 'Robotics',
    isIllustrativeModule: true,
    moduleKey: 'robotics-sensing-control',
    summary:
      'Interactive Three.js robotic arm & closed-loop ultrasonic sensing demonstration illustrating joint limits, proportional gain (Kp), and clearance control.',
    technicalExplanation:
      'Combines an articulated conceptual 3D robotic arm (base rotation, shoulder pitch, elbow pitch, effector claw) with a live proportional distance controller: Motor Drive = clamp(Kp × (Measured − Target), −100%, +100%). This conceptual module visualizes how joint actuation and sensor gain work together without representing proprietary hardware specifications.',
    learningOutcomes: [
      'Control base, shoulder, and elbow joint limits directly with keyboard or pointer.',
      'Observe how proportional gain Kp governs responsiveness versus oscillation.',
      'Trace closed-loop ultrasonic error correction from sensor to actuator.',
    ],
    galleryMediaIds: ['media-robotics-skill-lab-01', 'media-robotics-skill-lab-04'],
    relatedSlugs: ['aerospace-lift-principles', 'electronic-circuit-logic'],
    provenanceIds: ['prov-illustrative-modules'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'proj-aerospace-lift',
    slug: 'aerospace-lift-principles',
    title: 'Interactive 3D Aerospace Airfoil & Lift Explorer',
    category: 'Aerospace',
    isIllustrativeModule: true,
    moduleKey: 'aerospace-lift-principles',
    summary:
      'Interactive Three.js cambered wing and airflow streamline visualizer illustrating how angle of attack and airspeed govern lift and stall onset.',
    technicalExplanation:
      'Illustrates the conceptual relationship between airfoil pitch (Angle of Attack 0°–22°), oncoming airspeed (m/s), lift coefficient CL, induced drag, and critical boundary-layer separation beyond 15°. Built strictly as an educational concept visualization rather than CFD engineering-grade simulation.',
    learningOutcomes: [
      'Inspect 3D airflow streamlines deflecting around a cambered wing in real time.',
      'Contrast smooth laminar/attached lift regimes against critical stall onset (>15°).',
      'Observe how airspeed scales dynamic pressure and resulting aerodynamic forces quadratically.',
    ],
    galleryMediaIds: ['media-robotics-skill-lab-04', 'media-labs-dubai-office'],
    relatedSlugs: ['robotics-sensing-control', 'mathematical-orbital-geometry'],
    provenanceIds: ['prov-illustrative-modules'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'proj-circuit-logic',
    slug: 'electronic-circuit-logic',
    title: 'Interactive 3D Electronics Breadboard & Ohm’s Law Lab',
    category: 'Electronics',
    isIllustrativeModule: true,
    moduleKey: 'electronic-circuit-logic',
    summary:
      'Interactive Three.js DC breadboard model with live voltage, resistor selection, single vs parallel topology, LED intensity, and thermal safety indicators.',
    technicalExplanation:
      'Applies Ohm’s Law (I = V / R_eq) across single-path and parallel-branch circuits, driving live 3D current trace flow, LED brightness response, milliampere current readouts, milliwatt dissipation, and explicit safe-load / over-current (>35 mA) advisories.',
    learningOutcomes: [
      'Compare equivalent resistance in single-path versus parallel resistor branches.',
      'Inspect physical component roles (DC bus, limiting resistor, semiconductor LED).',
      'Verify why current-limiting resistors protect low-voltage classroom electronics.',
    ],
    galleryMediaIds: ['media-computer-science-lab', 'media-robotics-skill-lab-04'],
    relatedSlugs: ['robotics-sensing-control', 'ai-perception-pipeline'],
    provenanceIds: ['prov-illustrative-modules'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'proj-ai-perception',
    slug: 'ai-perception-pipeline',
    title: 'Interactive 3D AI & Machine Perception Pipeline',
    category: 'Artificial Intelligence',
    isIllustrativeModule: true,
    moduleKey: 'ai-perception-pipeline',
    summary:
      'Interactive 3D multi-stage perception architecture tracing sensor input, feature extraction, probability scoring, and human-set confidence gating.',
    technicalExplanation:
      'Renders an interactive 4-stage spatial neural pipeline where selecting each stage inspects input normalization, edge/feature detection, class probability weighting, and confidence threshold gating on an ambiguous 72% top-score sample.',
    learningOutcomes: [
      'Inspect how confidence thresholds control automated decisions vs safe human escalation.',
      'Examine each stage of an interpretable computer-vision perception pipeline.',
    ],
    galleryMediaIds: ['media-robotics-lab-banner', 'media-computer-science-lab'],
    relatedSlugs: ['robotics-sensing-control', 'mathematical-orbital-geometry'],
    provenanceIds: ['prov-illustrative-modules'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
  {
    id: 'proj-orbital-geometry',
    slug: 'mathematical-orbital-geometry',
    title: 'Interactive 3D Harmonic & Orbital Geometry Studio',
    category: 'Mathematics',
    isIllustrativeModule: true,
    moduleKey: 'mathematical-orbital-geometry',
    summary:
      'Interactive 3D parametric space curve visualizer plotting concentric orbital loci, three-dimensional Lissajous harmonics, and phase transformations.',
    technicalExplanation:
      'Plots full 3D parametric trajectories governed by frequency harmonics (a, b) and phase offset (δ), connecting pure analytical geometry directly with the Living Emerald orbital visual motif.',
    learningOutcomes: [
      'Visualize how frequency ratios create closed periodic knots versus dense orbital surfaces.',
      'Examine 3D coordinate phase shifts along X, Y, and Z axes interactively.',
    ],
    galleryMediaIds: ['media-vijay-nagar-aerial', 'media-labs-dubai-office'],
    relatedSlugs: ['aerospace-lift-principles', 'ai-perception-pipeline'],
    provenanceIds: ['prov-illustrative-modules'],
    status: 'published',
    approvalStatus: 'approved',
    isPreviewFixture: false,
  },
];

export const SEED_INSIGHTS: InsightItem[] = [
  {
    id: 'ins-preview-architecture',
    slug: 'digital-headquarters-concept-brief',
    kind: 'announcement',
    title: '[Concept Preview Fixture] Corporate Digital Headquarters Architecture Brief',
    category: 'Platform Architecture',
    summary:
      'Isolated preview demonstration record outlining how approved corporate announcements, entity provenance, and editorial workflows operate on this platform.',
    blocks: [
      {
        type: 'paragraph',
        text: 'This record is a labelled preview demonstration fixture. It is not an official press release or corporate announcement from Stemfield Eduventures Private Limited.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Purpose of the Editorial & Provenance Layer',
      },
      {
        type: 'paragraph',
        text: 'Every published article, institutional profile, and event on this platform is backed by structured content blocks and explicit source provenance tracking. Draft revisions remain separated from public snapshots until reviewed and published by an authorized administrator.',
      },
      {
        type: 'quotation',
        quote: 'Factual clarity and legal entity accuracy must precede public publication.',
        attribution: 'Platform Editorial Governance Standard (Concept Preview)',
      },
    ],
    publishedAt: '2026-11-15T09:00:00.000Z',
    mediaId: 'media-vijay-nagar-facade',
    relatedSlugs: ['institutional-stem-roundtable-preview'],
    provenanceIds: ['prov-corp-identity'],
    status: 'published',
    approvalStatus: 'source_verified',
    isPreviewFixture: true,
  },
  {
    id: 'ins-preview-event-upcoming',
    slug: 'institutional-stem-roundtable-preview',
    kind: 'event',
    title: '[Concept Preview Fixture] Institutional STEM Curriculum Roundtable',
    category: 'Academic Forum',
    summary:
      'Demonstration event record illustrating upcoming event scheduling, venue disclosure policies, and status handling without inventing real company events.',
    blocks: [
      {
        type: 'paragraph',
        text: 'This event entry is a synthetic preview fixture demonstrating upcoming event layout, date/venue formatting, and event lifecycle states (upcoming, past, cancelled). No real event registration is active.',
      },
      {
        type: 'list',
        items: [
          'Demonstrates upcoming event status badge with non-color-only text labelling.',
          'Separates unconfirmed venue details from verified corporate locations.',
          'Supports archival and cancellation workflows through the CMS.',
        ],
      },
    ],
    publishedAt: '2026-11-20T10:00:00.000Z',
    eventDate: '2027-02-18T10:30:00.000Z',
    eventVenue: 'To Be Confirmed (Preview Placeholder — Jabalpur, MP)',
    eventState: 'upcoming',
    mediaId: 'media-robotics-skill-lab-01',
    relatedSlugs: ['digital-headquarters-concept-brief'],
    provenanceIds: ['prov-corp-identity'],
    status: 'published',
    approvalStatus: 'source_verified',
    isPreviewFixture: true,
  },
  {
    id: 'ins-preview-event-past',
    slug: 'stem-educator-workshop-archive-preview',
    kind: 'event',
    title: '[Concept Preview Fixture] Educator Laboratory Orientation (Past Event Pattern)',
    category: 'Teacher Development',
    summary:
      'Demonstration archive record showing how past events are preserved for editorial transparency.',
    blocks: [
      {
        type: 'paragraph',
        text: 'Synthetic preview fixture demonstrating historical event display and archival state behavior.',
      },
    ],
    publishedAt: '2026-08-10T09:00:00.000Z',
    eventDate: '2026-09-12T09:30:00.000Z',
    eventVenue: 'Preview Concept Venue (Unverified)',
    eventState: 'past',
    mediaId: 'media-campus-video-poster',
    relatedSlugs: ['institutional-stem-roundtable-preview'],
    provenanceIds: ['prov-innovation-hub'],
    status: 'published',
    approvalStatus: 'source_verified',
    isPreviewFixture: true,
  },
];

export const SEED_JOBS: JobVacancy[] = [
  {
    id: 'job-preview-stem-lead',
    slug: 'stem-curriculum-specialist-preview',
    title: '[Preview Demo Vacancy] STEM Curriculum & Laboratory Specialist',
    department: 'Academic Innovation',
    location: 'Jabalpur, Madhya Pradesh (Preview Fixture)',
    employmentType: 'Full-Time (Concept Fixture)',
    summary:
      'Synthetic preview vacancy demonstrating structured job details, open-status validation, and accessible career application workflows.',
    responsibilities: [
      'Design modular classroom experiments spanning robotics, electronics, and foundational AI literacy.',
      'Support partner school faculty through structured laboratory onboarding.',
      'Maintain safety, documentation, and educational rubric clarity.',
    ],
    qualifications: [
      'Demonstrated background in engineering, physics, computer science, or STEM pedagogy.',
      'Clear technical writing and classroom facilitation skills.',
    ],
    vacancyStatus: 'open',
    approvalStatus: 'source_verified',
    isPreviewFixture: true,
    createdAt: '2026-11-10T08:00:00.000Z',
    updatedAt: '2026-11-10T08:00:00.000Z',
  },
  {
    id: 'job-preview-closed-role',
    slug: 'educational-operations-coordinator-closed-preview',
    title: '[Preview Demo Vacancy — Closed] Academic Operations Coordinator',
    department: 'Operations',
    location: 'Jabalpur, Madhya Pradesh (Preview Fixture)',
    employmentType: 'Full-Time (Concept Fixture)',
    summary:
      'Closed demonstration vacancy used to verify that the server rejects applications to non-open roles.',
    responsibilities: [
      'Coordinate institutional scheduling and academic resource logistics.',
    ],
    qualifications: ['Experience in academic operations and institutional coordination.'],
    vacancyStatus: 'closed',
    approvalStatus: 'source_verified',
    isPreviewFixture: true,
    createdAt: '2026-10-01T08:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z',
  },
];

export const SEED_CONTENT_DRAFTS: ContentRecord[] = [
  {
    id: 'draft-corp-vision',
    type: 'page_section',
    slug: 'proposed-corporate-vision',
    title: 'Proposed Corporate Purpose — Fields of Possibility',
    summary:
      'Provisional corporate positioning statement aligning academic rigor, technological curiosity, and institutional partnerships.',
    category: 'Corporate Positioning',
    legalEntityAttribution: 'Stemfield Eduventures Private Limited (Provisional Messaging)',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'Education beyond boundaries.',
      },
      {
        type: 'paragraph',
        text: 'A proposed corporate narrative uniting structured school foundations, hands-on STEM laboratories, educator capacity building, and institutional collaboration.',
      },
    ],
    status: 'published',
    approvalStatus: 'source_verified',
    revision: 2,
    seoTitle: 'Stemfield Eduventures — Proposed Corporate Purpose',
    seoDescription: 'Provisional corporate vision and institutional positioning for Stemfield Eduventures Private Limited.',
    mediaId: 'media-vijay-nagar-facade',
    provenanceIds: ['prov-corp-identity'],
    isPreviewFixture: false,
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-12T11:30:00.000Z',
    publishedAt: '2026-11-12T11:30:00.000Z',
    editorId: 'system-seed',
  },
  {
    id: 'draft-unpublished-brief',
    type: 'article',
    slug: 'internal-lab-safety-framework-draft',
    title: 'Internal Draft: Institutional Lab Safety Standards Framework',
    summary:
      'Unpublished working draft demonstrating strict separation between private editorial drafts and public published snapshots.',
    category: 'Governance',
    legalEntityAttribution: 'Stemfield Eduventures Private Limited (Internal Draft)',
    blocks: [
      {
        type: 'paragraph',
        text: 'Working draft outlining electrical safety, mechanical guarding, and supervision checklists for partner school laboratories. Not visible on public routes or search.',
      },
    ],
    status: 'draft',
    approvalStatus: 'unverified',
    revision: 1,
    seoTitle: 'Internal Lab Safety Draft',
    seoDescription: 'Unpublished editorial draft.',
    provenanceIds: ['prov-innovation-hub'],
    isPreviewFixture: true,
    createdAt: '2026-11-25T10:00:00.000Z',
    updatedAt: '2026-11-25T10:00:00.000Z',
    editorId: 'demo-editor',
  },
];

export const SEED_REVISIONS: ContentRevision[] = [
  {
    id: 'rev-corp-vision-1',
    contentId: 'draft-corp-vision',
    revision: 1,
    snapshot: {
      ...SEED_CONTENT_DRAFTS[0],
      revision: 1,
      status: 'draft',
      summary: 'Initial draft of proposed corporate positioning statement.',
    },
    actorId: 'system-seed',
    actorEmail: 'editorial-seed@preview.local',
    note: 'Initial seed draft',
    createdAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: 'rev-corp-vision-2',
    contentId: 'draft-corp-vision',
    revision: 2,
    snapshot: SEED_CONTENT_DRAFTS[0],
    actorId: 'system-seed',
    actorEmail: 'editorial-seed@preview.local',
    note: 'Published provisional vision snapshot for concept preview',
    createdAt: '2026-11-12T11:30:00.000Z',
  },
];

export const SEED_DEMO_STAFF: StaffMember[] = [
  {
    uid: 'demo-admin',
    email: 'demo-admin@preview.invalid',
    displayName: 'Preview Administrator (Synthetic)',
    role: 'administrator',
    active: true,
    isDemoStaff: true,
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z',
  },
  {
    uid: 'demo-editor',
    email: 'demo-editor@preview.invalid',
    displayName: 'Preview Content Editor (Synthetic)',
    role: 'editor',
    active: true,
    isDemoStaff: true,
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z',
  },
];

export const SEED_DEMO_ENQUIRIES: EnquiryRecord[] = [
  {
    id: 'enq-demo-1',
    referenceCode: 'STF-ENQ-PREVIEW1',
    idempotencyKey: 'seed-demo-enq-1',
    contactName: 'Synthetic Institutional Reviewer',
    organization: 'Sample Partner Academy (Preview Fixture)',
    professionalRole: 'Academic Director',
    email: 'reviewer@example.invalid',
    category: 'STEM Laboratory Solutions',
    relatedSolution: 'Institutional Laboratory Architecture',
    message:
      'Synthetic preview fixture enquiry demonstrating status lifecycle, administrative notes, and audit logging without personal data.',
    privacyAcknowledged: true,
    isDemoSubmission: true,
    status: 'under_review',
    notes: ['Preview fixture created for administrative workflow verification.'],
    createdAt: '2026-11-28T09:15:00.000Z',
    updatedAt: '2026-11-29T14:00:00.000Z',
  },
];

export const SEED_DEMO_APPLICATIONS: JobApplicationRecord[] = [
  {
    id: 'app-demo-1',
    referenceCode: 'STF-APP-PREVIEW1',
    idempotencyKey: 'seed-demo-app-1',
    jobId: 'job-preview-stem-lead',
    jobTitle: '[Preview Demo Vacancy] STEM Curriculum & Laboratory Specialist',
    applicantName: 'Synthetic Candidate Fixture',
    email: 'candidate@example.invalid',
    currentLocation: 'Jabalpur (Synthetic Fixture)',
    yearsExperience: 4,
    professionalSummary:
      'Synthetic preview application fixture demonstrating structured review without CV file uploads or sensitive personal records.',
    adultConfirmed: true,
    privacyAcknowledged: true,
    isDemoSubmission: true,
    status: 'submitted',
    notes: [],
    createdAt: '2026-11-29T10:30:00.000Z',
    updatedAt: '2026-11-29T10:30:00.000Z',
  },
];

export const SEED_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-seed-1',
    actorId: 'system-seed',
    actorEmail: 'system-seed@preview.local',
    actorRole: 'administrator',
    action: 'SYSTEM_SEED_INITIALIZED',
    targetType: 'settings',
    targetId: 'global',
    summary: 'Initialized isolated preview repository with verified authentic institutional assets and provenance records.',
    createdAt: '2026-12-02T08:00:00.000Z',
  },
];

export const SEED_SETTINGS: SiteSettings = {
  id: 'global',
  companyApprovalMode: 'preview_concept',
  liveFormsEnabled: false,
  cacheLastInvalidatedAt: '2026-12-02T08:00:00.000Z',
  cacheInvalidationPending: false,
  updatedAt: '2026-12-02T08:00:00.000Z',
  updatedBy: 'system-seed',
};
