import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { Link, NavLink, Navigate, Outlet, Route, Routes, StaticRouter, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getApp, getApps, initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDocFromServer, getFirestore } from "firebase/firestore";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, Briefcase, Building2, Calendar, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Compass, Cpu, ExternalLink, Handshake, History, Home, Info, KeyRound, Layers, LogOut, Mail, MapPin, Maximize2, Menu, PauseCircle, Phone, PlayCircle, Plus, RefreshCw, RotateCcw, Search, Send, Share2, ShieldAlert, ShieldCheck, Sparkles, Trash2, UserCog, UserPlus, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
// src/lib/apiClient.ts
async function apiRequest(url, options = {}) {
	const headers = new Headers(options.headers);
	headers.set("X-Requested-With", "Stemfield-Client");
	if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
	const res = await fetch(url, {
		...options,
		headers,
		credentials: "include"
	});
	try {
		return await res.json();
	} catch {
		return {
			ok: false,
			error: {
				code: "INVALID_RESPONSE",
				message: `Unexpected server response (${res.status}).`
			},
			requestId: "client-parse-error"
		};
	}
}
var firebase_applet_config_default = {
	projectId: "nimble-groove-w5v9p",
	appId: "1:125857110323:web:d8ee5ef8295320a9f34646",
	apiKey: "AIzaSyDQwASqbkutk8J5JQc7lNPFlwHRMriRtOk",
	authDomain: "nimble-groove-w5v9p.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-d55fa42a-d37a-45f7-a719-b5fea46d50aa",
	storageBucket: "nimble-groove-w5v9p.firebasestorage.app",
	messagingSenderId: "125857110323",
	measurementId: "",
	oAuthClientId: "125857110323-heqv8f6st4b9o44ki4sini12s9sdtglf.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
// src/lib/firebaseClient.ts
var cachedApp = null;
var cachedAuth = null;
var cachedDb = null;
var connectionTested = false;
function isFirebaseClientConfigured() {
	return Boolean(firebase_applet_config_default.projectId && firebase_applet_config_default.projectId !== "remixed-project-id" && firebase_applet_config_default.apiKey);
}
function getFirebaseClientServices() {
	if (typeof window === "undefined" || !isFirebaseClientConfigured()) return {
		app: null,
		auth: null,
		db: null
	};
	if (!cachedApp) {
		cachedApp = getApps().length ? getApp() : initializeApp(firebase_applet_config_default);
		cachedAuth = getAuth(cachedApp);
		cachedDb = firebase_applet_config_default.firestoreDatabaseId ? getFirestore(cachedApp, firebase_applet_config_default.firestoreDatabaseId) : getFirestore(cachedApp);
	}
	return {
		app: cachedApp,
		auth: cachedAuth,
		db: cachedDb
	};
}
async function testFirestoreConnection() {
	if (typeof window === "undefined" || connectionTested) return;
	connectionTested = true;
	const { db } = getFirebaseClientServices();
	if (!db) return;
	try {
		await getDocFromServer(doc(db, "test", "connection"));
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) console.error("Please check your Firebase configuration.");
	}
}
async function signInWithGooglePopup() {
	const { auth } = getFirebaseClientServices();
	if (!auth) throw new Error("Firebase Authentication is not configured in this environment.");
	const provider = new GoogleAuthProvider();
	provider.setCustomParameters({ prompt: "select_account" });
	return (await signInWithPopup(auth, provider)).user.getIdToken(true);
}
async function signOutFirebaseClient() {
	const { auth } = getFirebaseClientServices();
	if (auth) await signOut(auth);
}
// src/context/AppDataContext.tsx
var AppDataContext = createContext(null);
function AppDataProvider({ initialSnapshot, children }) {
	const [snapshot, setSnapshot] = useState(initialSnapshot);
	const [authState, setAuthState] = useState({
		loaded: false,
		authenticated: false,
		isDemoSession: false,
		staff: null,
		demoLoginAvailable: false,
		firstAdminProvisioningRequired: false
	});
	const refreshPublicSnapshot = useCallback(async () => {
		const res = await apiRequest("/api/public/bootstrap");
		if (res.ok) setSnapshot(res.data);
	}, []);
	const refreshAuthSession = useCallback(async () => {
		const res = await apiRequest("/api/auth/session");
		if (res.ok) setAuthState({
			loaded: true,
			authenticated: res.data.authenticated,
			isDemoSession: Boolean(res.data.isDemoSession),
			staff: res.data.staff,
			demoLoginAvailable: res.data.demoLoginAvailable,
			firstAdminProvisioningRequired: res.data.firstAdminProvisioningRequired
		});
		else setAuthState((prev) => ({
			...prev,
			loaded: true
		}));
	}, []);
	useEffect(() => {
		testFirestoreConnection();
		refreshAuthSession();
	}, [refreshAuthSession]);
	return /* @__PURE__ */ jsx(AppDataContext.Provider, {
		value: {
			snapshot,
			refreshPublicSnapshot,
			authState,
			refreshAuthSession
		},
		children
	});
}
function useAppData() {
	const ctx = useContext(AppDataContext);
	if (!ctx) throw new Error("useAppData must be used inside AppDataProvider");
	return ctx;
}
// src/lib/navigation.ts
var PRIMARY_NAV_LINKS = [
	{
		label: "Home",
		href: "/"
	},
	{
		label: "About",
		href: "/about"
	},
	{
		label: "Ecosystem",
		href: "/ecosystem",
		hasMegaMenu: "ecosystem"
	},
	{
		label: "Solutions",
		href: "/solutions",
		hasMegaMenu: "solutions"
	},
	{
		label: "Innovation",
		href: "/innovation"
	},
	{
		label: "Insights",
		href: "/insights"
	},
	{
		label: "Careers",
		href: "/careers"
	},
	{
		label: "Contact",
		href: "/contact"
	}
];
var HEADER_PRIMARY_CTA = {
	label: "Partner with us",
	href: "/partnerships"
};
var MEGA_MENU_FEATURED = {
	ecosystem: {
		heading: "Verified Educational Ecosystem",
		subheading: "Associated K–12 schools, multi-sport academy, and STEM innovation hub.",
		previewMediaPath: "/images/campus/vijay-nagar-facade.jpg",
		previewMediaAlt: "Stemfield International School Vijay Nagar campus facade",
		previewLabel: "Vijay Nagar Campus · CBSE 1030708",
		ctaLabel: "Open Full Directory & 3D Map",
		ctaHref: "/ecosystem"
	},
	solutions: {
		heading: "Institutional Solutions Architecture",
		subheading: "Curriculum integration, Robotics & AI laboratories, aerospace, and faculty development.",
		previewMediaPath: "/images/robotics/skill-lab-01.jpg",
		previewMediaAlt: "Inside the Stemfield Robotics and AI Skill Laboratory",
		previewLabel: "Aerobay Robotics & AI Skill Lab",
		ctaLabel: "Browse All 9 Solution Frameworks",
		ctaHref: "/solutions"
	}
};
var FOOTER_NAVIGATION = {
	organization: [
		{
			label: "About Us & Chronology",
			href: "/about"
		},
		{
			label: "Educational Ecosystem",
			href: "/ecosystem"
		},
		{
			label: "Institutional Solutions",
			href: "/solutions"
		},
		{
			label: "Innovation Showcase",
			href: "/innovation"
		}
	],
	engagement: [
		{
			label: "Institutional Partnerships",
			href: "/partnerships"
		},
		{
			label: "Insights & Events",
			href: "/insights"
		},
		{
			label: "Careers",
			href: "/careers"
		},
		{
			label: "Contact & Disclosure",
			href: "/contact"
		},
		{
			label: "Site Search",
			href: "/search"
		}
	],
	governance: [
		{
			label: "Privacy Notice (Provisional)",
			href: "/privacy"
		},
		{
			label: "Terms of Use (Provisional)",
			href: "/terms"
		},
		{
			label: "Staff Portal",
			href: "/admin/login"
		}
	],
	verifiedExternalReferences: [
		{
			label: "Stemfield International School — Vijay Nagar",
			href: "https://www.stemfield.com/"
		},
		{
			label: "Stemfield International School — Baldeobagh",
			href: "https://baldeobagh.stemfield.com/"
		},
		{
			label: "Stemfield Sports Academy",
			href: "https://ssa.stemfield.com/"
		},
		{
			label: "Stemfield Innovation Hub (Labs)",
			href: "https://www.stemfieldlabs.com/"
		}
	]
};
var ADMIN_NAV_ITEMS = [
	{
		label: "Overview",
		href: "/admin"
	},
	{
		label: "Content CMS",
		href: "/admin/content"
	},
	{
		label: "Institutions",
		href: "/admin/institutions"
	},
	{
		label: "Solutions",
		href: "/admin/solutions"
	},
	{
		label: "Articles",
		href: "/admin/articles"
	},
	{
		label: "Events",
		href: "/admin/events"
	},
	{
		label: "Enquiries",
		href: "/admin/enquiries",
		adminOnly: true
	},
	{
		label: "Careers & Applicants",
		href: "/admin/careers",
		adminOnly: true
	},
	{
		label: "Media Registry",
		href: "/admin/media",
		adminOnly: true
	},
	{
		label: "Staff & Roles",
		href: "/admin/users",
		adminOnly: true
	},
	{
		label: "Audit Log",
		href: "/admin/audit",
		adminOnly: true
	},
	{
		label: "Settings",
		href: "/admin/settings",
		adminOnly: true
	}
];
// src/components/brand/Wordmark.tsx
function Wordmark({ tone = "dark", compact = false }) {
	const textColor = tone === "light" ? "text-[#FAF9F5]" : "text-[#142620]";
	const subtitleColor = tone === "light" ? "text-[#DEC389]" : "text-[#0D7452]";
	return /* @__PURE__ */ jsxs("span", {
		className: `inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${textColor}`,
		children: [/* @__PURE__ */ jsx("img", {
			src: "/brand/stemfield-mark.png",
			alt: "",
			width: compact ? 26 : 30,
			height: compact ? 25 : 29,
			"aria-hidden": "true",
			className: "shrink-0 object-contain"
		}), /* @__PURE__ */ jsxs("span", {
			className: "flex flex-col leading-none",
			children: [/* @__PURE__ */ jsx("span", {
				className: "font-bold tracking-[-0.024em]",
				style: {
					fontFamily: "var(--font-display)",
					fontSize: compact ? "0.96rem" : "1.08rem"
				},
				children: "Stemfield Eduventures"
			}), !compact && /* @__PURE__ */ jsx("span", {
				className: `text-[10px] font-semibold tracking-[0.09em] uppercase mt-0.5 ${subtitleColor}`,
				style: { fontFamily: "var(--font-display)" },
				children: "Fields of Possibility"
			})]
		})]
	});
}
function InstitutionLogo({ variant, surface = "light", className = "" }) {
	if (variant === "labs") return /* @__PURE__ */ jsx("span", {
		className: `inline-flex items-center justify-center rounded-[8px] px-3 py-1.5 ${surface === "light" ? "bg-[var(--sf-obsidian)]" : ""} ${className}`,
		children: /* @__PURE__ */ jsx("img", {
			src: "/brand/stemfield-labs-logo.png",
			alt: "Stemfield Labs official logo",
			width: 168,
			height: 47,
			className: "h-8 w-auto object-contain"
		})
	});
	const assetMap = {
		school: {
			src: "/brand/stemfield-school-logo.png",
			alt: "Stemfield International School official logo",
			w: 210,
			h: 50
		},
		group: {
			src: "/brand/stemfield-group.png",
			alt: "Stemfield Group of Education official mark",
			w: 180,
			h: 61
		},
		sports: {
			src: "/brand/stemfield-sports-logo.png",
			alt: "Stemfield Sports Academy official logo",
			w: 132,
			h: 56
		},
		crest: {
			src: "/brand/stemfield-logos-crest.png",
			alt: "Stemfield institutional crest",
			w: 84,
			h: 62
		}
	}[variant];
	return /* @__PURE__ */ jsx("span", {
		className: `inline-flex items-center justify-center rounded-[8px] px-3 py-1.5 ${surface === "dark" ? "bg-[#FAF9F5]" : ""} ${className}`,
		children: /* @__PURE__ */ jsx("img", {
			src: assetMap.src,
			alt: assetMap.alt,
			width: assetMap.w,
			height: assetMap.h,
			className: "h-9 w-auto object-contain"
		})
	});
}
// src/components/layout/SiteFooter.tsx
function SiteFooter({ isPreview }) {
	return /* @__PURE__ */ jsx("footer", {
		className: "dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] border-t border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs("div", {
			className: "sf-container py-14 lg:py-20",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-4 space-y-4",
						children: [
							/* @__PURE__ */ jsx(Wordmark, { tone: "light" }),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-on-dark-muted)] max-w-sm leading-relaxed",
								children: "Fields of Possibility — Education beyond boundaries. Connecting foundational K–12 schooling, laboratory-grade STEM education, athletics, and institutional strategy."
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "pt-2 space-y-1 text-xs text-[var(--fg-on-dark-muted)] leading-relaxed",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "font-semibold text-[var(--fg-on-dark)]",
										children: "Stemfield Eduventures Private Limited"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "tabular-nums",
										children: "CIN Lead: U85211MP2025PTC077921 · Jabalpur, Madhya Pradesh, India"
									}),
									/* @__PURE__ */ jsx("p", { children: "Legally distinct from associated school societies (CBSE 1030708 / Samiti) and Stemfield Skill Education Service LLC (Dubai)." })
								]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "pt-2",
								children: /* @__PURE__ */ jsx(InstitutionLogo, {
									variant: "labs",
									surface: "dark"
								})
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-2 space-y-3",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-sm font-semibold text-[var(--fg-on-dark)]",
							style: { fontFamily: "var(--font-display)" },
							children: "Organization"
						}), /* @__PURE__ */ jsx("ul", {
							className: "space-y-2 text-sm text-[var(--fg-on-dark-muted)]",
							children: FOOTER_NAVIGATION.organization.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: item.href,
								className: "hover:text-white underline-offset-4 hover:underline",
								children: item.label
							}) }, item.href))
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-2 space-y-3",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-sm font-semibold text-[var(--fg-on-dark)]",
							style: { fontFamily: "var(--font-display)" },
							children: "Engagement"
						}), /* @__PURE__ */ jsx("ul", {
							className: "space-y-2 text-sm text-[var(--fg-on-dark-muted)]",
							children: FOOTER_NAVIGATION.engagement.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: item.href,
								className: "hover:text-white underline-offset-4 hover:underline",
								children: item.label
							}) }, item.href))
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-4 space-y-3",
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "text-sm font-semibold text-[var(--fg-on-dark)]",
								style: { fontFamily: "var(--font-display)" },
								children: "Verified Ecosystem Portals"
							}),
							/* @__PURE__ */ jsx("ul", {
								className: "space-y-2 text-sm text-[var(--fg-on-dark-muted)]",
								children: FOOTER_NAVIGATION.verifiedExternalReferences.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", {
									href: item.href,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1.5 hover:text-white underline-offset-4 hover:underline",
									children: [/* @__PURE__ */ jsx("span", { children: item.label }), /* @__PURE__ */ jsx(ExternalLink, {
										className: "w-3.5 h-3.5 opacity-70 shrink-0",
										"aria-hidden": "true"
									})]
								}) }, item.href))
							}),
							/* @__PURE__ */ jsx("div", {
								className: "pt-3 flex flex-wrap gap-4 text-xs text-[var(--fg-on-dark-muted)]",
								children: FOOTER_NAVIGATION.governance.map((item) => /* @__PURE__ */ jsx(Link, {
									to: item.href,
									className: "hover:text-white underline-offset-4 hover:underline",
									children: item.label
								}, item.href))
							})
						]
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-12 pt-6 border-t border-[var(--border-on-dark)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[var(--fg-on-dark-muted)]",
				children: [/* @__PURE__ */ jsxs("p", { children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" Stemfield Eduventures Private Limited. All authorized institutional photographs used by school permission."
				] }), /* @__PURE__ */ jsx("p", { children: isPreview ? "Research-backed digital headquarters preview — pending final corporate release authorization." : "Published corporate digital headquarters." })]
			})]
		})
	});
}
// src/context/ThreePreferencesContext.tsx
var ThreePreferencesContext = createContext(null);
var STORAGE_KEY = "sf_disable_3d_scenes";
function ThreePreferencesProvider({ children }) {
	const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
	const [userDisabled3D, setUserDisabled3DState] = useState(false);
	useEffect(() => {
		if (typeof window === "undefined") return;
		try {
			if (window.localStorage.getItem(STORAGE_KEY) === "true") setUserDisabled3DState(true);
		} catch {}
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		setPrefersReducedMotion(mq.matches);
		const onChange = (event) => setPrefersReducedMotion(event.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);
	const setUserDisabled3D = (next) => {
		setUserDisabled3DState(next);
		if (typeof window !== "undefined") try {
			window.localStorage.setItem(STORAGE_KEY, String(next));
		} catch {}
	};
	const toggleUserDisabled3D = () => {
		setUserDisabled3D(!userDisabled3D);
	};
	const value = useMemo(() => ({
		prefersReducedMotion,
		userDisabled3D,
		shouldRender3D: !prefersReducedMotion && !userDisabled3D,
		setUserDisabled3D,
		toggleUserDisabled3D
	}), [prefersReducedMotion, userDisabled3D]);
	return /* @__PURE__ */ jsx(ThreePreferencesContext.Provider, {
		value,
		children
	});
}
function useThreePreferences() {
	const ctx = useContext(ThreePreferencesContext);
	if (!ctx) return {
		prefersReducedMotion: false,
		userDisabled3D: false,
		shouldRender3D: true,
		setUserDisabled3D: () => {},
		toggleUserDisabled3D: () => {}
	};
	return ctx;
}
// src/components/layout/SiteHeader.tsx
function SiteHeader() {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [activeMega, setActiveMega] = useState(null);
	const [searchOpen, setSearchOpen] = useState(false);
	const [quickQuery, setQuickQuery] = useState("");
	const location = useLocation();
	const navigate = useNavigate();
	const { snapshot } = useAppData();
	const { shouldRender3D, userDisabled3D, prefersReducedMotion, toggleUserDisabled3D } = useThreePreferences();
	const headerRef = useRef(null);
	const menuButtonRef = useRef(null);
	const closeButtonRef = useRef(null);
	const drawerRef = useRef(null);
	const searchInputRef = useRef(null);
	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 18);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	useEffect(() => {
		setDrawerOpen(false);
		setActiveMega(null);
		setSearchOpen(false);
	}, [location.pathname, location.search]);
	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth >= 1024 && drawerOpen) setDrawerOpen(false);
		};
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, [drawerOpen]);
	useEffect(() => {
		if (!activeMega && !searchOpen) return void 0;
		const onKeyDown = (e) => {
			if (e.key === "Escape") {
				setActiveMega(null);
				setSearchOpen(false);
			}
		};
		const onPointerDown = (e) => {
			if (headerRef.current && !headerRef.current.contains(e.target)) {
				setActiveMega(null);
				setSearchOpen(false);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("mousedown", onPointerDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("mousedown", onPointerDown);
		};
	}, [activeMega, searchOpen]);
	useEffect(() => {
		if (searchOpen) {
			const t = window.setTimeout(() => searchInputRef.current?.focus(), 20);
			return () => window.clearTimeout(t);
		}
	}, [searchOpen]);
	useEffect(() => {
		if (!drawerOpen) return void 0;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 20);
		const handleKeyDown = (e) => {
			if (e.key === "Escape") {
				setDrawerOpen(false);
				menuButtonRef.current?.focus();
				return;
			}
			if (e.key === "Tab" && drawerRef.current) {
				const focusables = drawerRef.current.querySelectorAll("a[href], button:not([disabled])");
				if (focusables.length === 0) return;
				const first = focusables[0];
				const last = focusables[focusables.length - 1];
				if (e.shiftKey && document.activeElement === first) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => {
			window.clearTimeout(focusTimer);
			window.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = prevOverflow;
		};
	}, [drawerOpen]);
	const handleQuickSearchSubmit = (e) => {
		e.preventDefault();
		const trimmed = quickQuery.trim();
		setSearchOpen(false);
		navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
	};
	return /* @__PURE__ */ jsxs("header", {
		ref: headerRef,
		className: `sticky top-0 z-40 border-b transition-colors duration-200 ${scrolled ? "bg-[var(--bg-canvas)]/98 border-[var(--border-strong)] shadow-xs" : "bg-[var(--bg-canvas)]/95 border-[var(--border-hairline)]"}`,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "sf-container flex h-16 items-center justify-between gap-4",
				children: [
					/* @__PURE__ */ jsx(Link, {
						to: "/",
						"aria-label": "Stemfield Eduventures Home",
						className: "shrink-0",
						onClick: () => setActiveMega(null),
						children: /* @__PURE__ */ jsx(Wordmark, { tone: "dark" })
					}),
					/* @__PURE__ */ jsx("nav", {
						"aria-label": "Primary Navigation",
						className: "hidden lg:flex items-center gap-3.5 xl:gap-5",
						children: PRIMARY_NAV_LINKS.map((item) => {
							if (item.hasMegaMenu) {
								const menuKey = item.hasMegaMenu;
								const isExpanded = activeMega === menuKey;
								return /* @__PURE__ */ jsxs("div", {
									className: "relative flex items-center",
									children: [/* @__PURE__ */ jsx(NavLink, {
										to: item.href,
										className: ({ isActive }) => `text-[14px] xl:text-[15px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${isActive ? "text-[var(--sf-green)] border-[var(--sf-green)] font-semibold" : "text-[var(--fg-secondary)] border-transparent hover:text-[var(--fg-primary)] hover:border-[var(--border-strong)]"}`,
										style: { fontFamily: "var(--font-display)" },
										children: item.label
									}), /* @__PURE__ */ jsx("button", {
										type: "button",
										"aria-expanded": isExpanded,
										"aria-controls": `mega-menu-${menuKey}`,
										"aria-label": `Toggle ${item.label} overview menu`,
										onClick: () => {
											setSearchOpen(false);
											setActiveMega(isExpanded ? null : menuKey);
										},
										className: "ml-0.5 inline-flex items-center justify-center w-6 h-8 rounded text-[var(--fg-muted)] hover:text-[var(--sf-green)] cursor-pointer",
										children: /* @__PURE__ */ jsx(ChevronDown, {
											className: `w-3.5 h-3.5 transition-transform duration-150 ${isExpanded ? "rotate-180 text-[var(--sf-green)]" : ""}`,
											"aria-hidden": "true"
										})
									})]
								}, item.href);
							}
							return /* @__PURE__ */ jsx(NavLink, {
								to: item.href,
								end: item.href === "/",
								className: ({ isActive }) => `text-[14px] xl:text-[15px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${isActive ? "text-[var(--sf-green)] border-[var(--sf-green)] font-semibold" : "text-[var(--fg-secondary)] border-transparent hover:text-[var(--fg-primary)] hover:border-[var(--border-strong)]"}`,
								style: { fontFamily: "var(--font-display)" },
								children: item.label
							}, item.href);
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [
							!prefersReducedMotion && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: toggleUserDisabled3D,
								"aria-pressed": !userDisabled3D,
								title: shouldRender3D ? "Pause interactive 3D graphics" : "Resume interactive 3D graphics",
								"aria-label": shouldRender3D ? "Disable interactive 3D scenes" : "Enable interactive 3D scenes",
								className: "hidden xl:inline-flex items-center gap-1.5 min-h-[38px] px-2.5 rounded-[var(--radius-control)] border border-[var(--border-hairline)] text-xs font-semibold text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer",
								children: shouldRender3D ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(PauseCircle, {
									className: "w-3.5 h-3.5 text-[var(--sf-green)]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "3D On" })] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(PlayCircle, {
									className: "w-3.5 h-3.5 text-[var(--fg-muted)]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "3D Off" })] })
							}),
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => {
									setActiveMega(null);
									setSearchOpen((prev) => !prev);
								},
								"aria-expanded": searchOpen,
								"aria-label": "Toggle quick site search",
								className: "hidden sm:inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[var(--radius-control)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer",
								children: /* @__PURE__ */ jsx(Search, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ jsx(Link, {
								to: HEADER_PRIMARY_CTA.href,
								className: "hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold hover:bg-[var(--sf-green-hover)] transition-colors whitespace-nowrap shrink-0",
								style: { fontFamily: "var(--font-display)" },
								children: HEADER_PRIMARY_CTA.label
							}),
							/* @__PURE__ */ jsx("button", {
								ref: menuButtonRef,
								type: "button",
								onClick: () => setDrawerOpen(true),
								"aria-expanded": drawerOpen,
								"aria-controls": "mobile-navigation-drawer",
								"aria-label": "Open navigation menu",
								className: "lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-primary)] cursor-pointer",
								children: /* @__PURE__ */ jsx(Menu, {
									className: "w-5 h-5",
									"aria-hidden": "true"
								})
							})
						]
					})
				]
			}),
			searchOpen && /* @__PURE__ */ jsx("div", {
				className: "border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3 shadow-sm",
				children: /* @__PURE__ */ jsxs("div", {
					className: "sf-container flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ jsxs("form", {
						onSubmit: handleQuickSearchSubmit,
						className: "flex flex-1 items-center gap-2 min-w-[240px]",
						role: "search",
						children: [
							/* @__PURE__ */ jsx("label", {
								htmlFor: "header-quick-search",
								className: "sr-only",
								children: "Quick search Stemfield site"
							}),
							/* @__PURE__ */ jsx("input", {
								ref: searchInputRef,
								id: "header-quick-search",
								type: "search",
								value: quickQuery,
								onChange: (e) => setQuickQuery(e.target.value),
								placeholder: "Search campuses, Robotics Lab, Vijay Nagar, Baldeobagh, AI...",
								className: "min-h-[42px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--fg-primary)]"
							}),
							/* @__PURE__ */ jsx("button", {
								type: "submit",
								className: "min-h-[42px] px-4 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold hover:bg-[var(--sf-green-hover)] cursor-pointer",
								children: "Search"
							})
						]
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => setSearchOpen(false),
						"aria-label": "Close search bar",
						className: "min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer",
						children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
					})]
				})
			}),
			activeMega && /* @__PURE__ */ jsx("div", {
				id: `mega-menu-${activeMega}`,
				role: "region",
				"aria-label": MEGA_MENU_FEATURED[activeMega].heading,
				className: "hidden lg:block border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-md",
				children: /* @__PURE__ */ jsxs("div", {
					className: "sf-container py-6 grid grid-cols-12 gap-8 items-start",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "col-span-4 space-y-3",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "type-kicker text-[var(--sf-green)]",
								children: MEGA_MENU_FEATURED[activeMega].heading
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
								children: MEGA_MENU_FEATURED[activeMega].subheading
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "rounded-[12px] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-dark)]",
								children: [/* @__PURE__ */ jsx("img", {
									src: MEGA_MENU_FEATURED[activeMega].previewMediaPath,
									alt: MEGA_MENU_FEATURED[activeMega].previewMediaAlt,
									width: 360,
									height: 200,
									className: "w-full h-36 object-cover"
								}), /* @__PURE__ */ jsx("p", {
									className: "px-3 py-2 text-xs text-[var(--fg-on-dark)] font-medium",
									children: MEGA_MENU_FEATURED[activeMega].previewLabel
								})]
							}),
							/* @__PURE__ */ jsxs(Link, {
								to: MEGA_MENU_FEATURED[activeMega].ctaHref,
								onClick: () => setActiveMega(null),
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4",
								children: [/* @__PURE__ */ jsx("span", { children: MEGA_MENU_FEATURED[activeMega].ctaLabel }), /* @__PURE__ */ jsx(ArrowRight, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})]
							})
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "col-span-8 grid grid-cols-2 gap-3",
						children: activeMega === "ecosystem" ? snapshot.institutions.map((inst) => /* @__PURE__ */ jsxs(Link, {
							to: `/ecosystem/${inst.slug}`,
							onClick: () => setActiveMega(null),
							className: "rounded-[10px] border border-[var(--border-hairline)] p-3.5 hover:bg-[var(--bg-surface-sage)] hover:border-[var(--sf-green)] transition-colors",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold text-[var(--sf-green)]",
									children: inst.category
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm font-semibold text-[var(--fg-primary)] mt-0.5",
									children: inst.name
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[var(--fg-muted)] mt-1 line-clamp-2",
									children: inst.locationLabel
								})
							]
						}, inst.id)) : snapshot.solutions.slice(0, 6).map((sol) => /* @__PURE__ */ jsxs(Link, {
							to: `/solutions/${sol.slug}`,
							onClick: () => setActiveMega(null),
							className: "rounded-[10px] border border-[var(--border-hairline)] p-3.5 hover:bg-[var(--bg-surface-sage)] hover:border-[var(--sf-green)] transition-colors",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-xs font-semibold text-[var(--sf-green)]",
								children: sol.category
							}), /* @__PURE__ */ jsx("p", {
								className: "text-sm font-semibold text-[var(--fg-primary)] mt-0.5",
								children: sol.title
							})]
						}, sol.id))
					})]
				})
			}),
			drawerOpen && /* @__PURE__ */ jsx("div", {
				className: "fixed inset-0 z-50 bg-black/50 lg:hidden",
				onClick: (e) => {
					if (e.target === e.currentTarget) {
						setDrawerOpen(false);
						menuButtonRef.current?.focus();
					}
				},
				children: /* @__PURE__ */ jsxs("div", {
					id: "mobile-navigation-drawer",
					ref: drawerRef,
					role: "dialog",
					"aria-modal": "true",
					"aria-label": "Mobile Navigation",
					className: "ml-auto flex h-full w-full max-w-sm flex-col bg-[var(--bg-canvas)] border-l border-[var(--border-hairline)] p-6 overflow-y-auto",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between pb-4 border-b border-[var(--border-hairline)]",
							children: [/* @__PURE__ */ jsx(Wordmark, {
								tone: "dark",
								compact: true
							}), /* @__PURE__ */ jsx("button", {
								ref: closeButtonRef,
								type: "button",
								onClick: () => {
									setDrawerOpen(false);
									menuButtonRef.current?.focus();
								},
								"aria-label": "Close navigation menu",
								className: "inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer",
								children: /* @__PURE__ */ jsx(X, {
									className: "w-5 h-5",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ jsxs("nav", {
							"aria-label": "Mobile Menu Links",
							className: "mt-6 flex flex-col gap-1",
							children: [PRIMARY_NAV_LINKS.map((item) => /* @__PURE__ */ jsx(NavLink, {
								to: item.href,
								end: item.href === "/",
								className: ({ isActive }) => `min-h-[44px] flex items-center px-3 rounded-[var(--radius-control)] text-base font-semibold transition-colors ${isActive ? "bg-[var(--bg-surface-sage)] text-[var(--sf-green)]" : "text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)]"}`,
								style: { fontFamily: "var(--font-display)" },
								children: item.label
							}, item.href)), /* @__PURE__ */ jsxs(NavLink, {
								to: "/search",
								className: ({ isActive }) => `min-h-[44px] flex items-center gap-2 px-3 rounded-[var(--radius-control)] text-base font-semibold transition-colors ${isActive ? "bg-[var(--bg-surface-sage)] text-[var(--sf-green)]" : "text-[var(--fg-primary)] hover:bg-[var(--bg-surface-muted)]"}`,
								style: { fontFamily: "var(--font-display)" },
								children: [/* @__PURE__ */ jsx(Search, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "Search" })]
							})]
						}),
						!prefersReducedMotion && /* @__PURE__ */ jsx("div", {
							className: "mt-4 pt-4 border-t border-[var(--border-hairline)]",
							children: /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: toggleUserDisabled3D,
								className: "w-full min-h-[44px] px-3 inline-flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--border-hairline)] text-sm font-semibold text-[var(--fg-primary)] cursor-pointer",
								children: [/* @__PURE__ */ jsx("span", { children: "Interactive 3D Graphics" }), /* @__PURE__ */ jsx("span", {
									className: "text-xs text-[var(--sf-green)]",
									children: shouldRender3D ? "Enabled" : "Static Mode"
								})]
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-auto pt-6 border-t border-[var(--border-hairline)] space-y-3",
							children: [/* @__PURE__ */ jsx(Link, {
								to: HEADER_PRIMARY_CTA.href,
								className: "w-full min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white font-semibold",
								style: { fontFamily: "var(--font-display)" },
								children: HEADER_PRIMARY_CTA.label
							}), /* @__PURE__ */ jsx(Link, {
								to: "/admin/login",
								className: "w-full min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--fg-secondary)]",
								children: "Staff Portal"
							})]
						})
					]
				})
			})
		]
	});
}
// src/components/layout/PublicLayout.tsx
function PublicLayout({ children }) {
	const { snapshot } = useAppData();
	const isPreview = snapshot.settings.companyApprovalMode !== "approved_production";
	return /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]",
		children: [
			/* @__PURE__ */ jsx("a", {
				href: "#main-content",
				className: "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-[var(--sf-green)] focus:px-4 focus:py-2 focus:text-white focus:font-semibold",
				children: "Skip to main content"
			}),
			isPreview && /* @__PURE__ */ jsx("div", {
				role: "region",
				"aria-label": "Preview environment disclosure",
				className: "bg-[var(--sf-obsidian)] text-[var(--fg-on-dark-muted)] border-b border-[var(--border-on-dark)] text-xs py-1.5",
				children: /* @__PURE__ */ jsxs("div", {
					className: "sf-container flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "leading-snug",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "font-semibold text-[var(--sf-gold-on-dark)]",
								children: "Concept Preview:"
							}),
							" ",
							"Verified campus media & institutional data pending final corporate approval.",
							" ",
							!snapshot.settings.liveFormsEnabled && "Live form collection disabled."
						]
					}), /* @__PURE__ */ jsx(Link, {
						to: "/privacy",
						className: "text-[var(--fg-on-dark)] underline underline-offset-4 whitespace-nowrap",
						children: "Governance & Notices"
					})]
				})
			}),
			/* @__PURE__ */ jsx(SiteHeader, {}),
			/* @__PURE__ */ jsx("main", {
				id: "main-content",
				tabIndex: -1,
				className: "flex-1 focus:outline-none",
				children
			}),
			/* @__PURE__ */ jsx(SiteFooter, { isPreview })
		]
	});
}
// src/lib/seo.ts
function buildCanonicalUrl(baseUrl, path) {
	const cleanBase = baseUrl.replace(/\/+$/, "");
	const cleanPath = path.startsWith("/") ? path : `/${path}`;
	return `${cleanBase}${cleanPath === "/" ? "" : cleanPath}`;
}
function buildOrganizationJsonLd(baseUrl) {
	return {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: "Stemfield Eduventures Private Limited",
		url: buildCanonicalUrl(baseUrl, "/"),
		logo: buildCanonicalUrl(baseUrl, "/brand/stemfield-mark.png"),
		image: buildCanonicalUrl(baseUrl, "/brand/og-image.jpg"),
		description: "Corporate educational venture exploring STEM laboratories, institutional partnerships, and experiential learning ecosystems.",
		address: {
			"@type": "PostalAddress",
			addressLocality: "Jabalpur",
			addressRegion: "Madhya Pradesh",
			addressCountry: "IN"
		}
	};
}
// src/components/ui/Primitives.tsx
function Container({ children, className = "" }) {
	return /* @__PURE__ */ jsx("div", {
		className: `sf-container ${className}`,
		children
	});
}
function Section({ children, tone = "ivory", id, className = "" }) {
	const toneClasses = {
		ivory: "bg-[var(--bg-canvas)] text-[var(--fg-primary)]",
		white: "bg-[var(--bg-surface)] text-[var(--fg-primary)] border-y border-[var(--border-hairline)]",
		sage: "bg-[var(--bg-surface-sage)] text-[var(--fg-primary)] border-y border-[var(--border-hairline)]",
		dark: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] border-y border-[var(--border-on-dark)]"
	}[tone];
	return /* @__PURE__ */ jsx("section", {
		id,
		className: `sf-section ${toneClasses} ${className}`,
		children
	});
}
var BUTTON_VARIANTS = {
	primary: "bg-[var(--sf-green)] text-[var(--fg-on-accent)] hover:bg-[var(--sf-green-hover)] active:bg-[var(--sf-green-active)] border border-transparent shadow-xs",
	secondary: "bg-[var(--bg-surface)] text-[var(--fg-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-muted)]",
	ghost: "bg-transparent text-[var(--fg-primary)] border border-transparent hover:bg-[var(--bg-surface-muted)]",
	dark: "bg-[var(--sf-ivory)] text-[var(--sf-obsidian)] hover:bg-white border border-transparent shadow-xs",
	danger: "bg-[var(--status-danger-fg)] text-white hover:opacity-90 border border-transparent"
};
var BUTTON_SIZES = {
	sm: "min-h-[40px] px-4 py-2 text-sm",
	md: "min-h-[44px] px-5 py-2.5 text-[15px]",
	lg: "min-h-[48px] px-7 py-3 text-base"
};
function Button({ variant = "primary", size = "md", className = "", type = "button", ...props }) {
	return /* @__PURE__ */ jsx("button", {
		type,
		className: `inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`,
		style: { fontFamily: "var(--font-display)" },
		...props
	});
}
function LinkButton({ to, variant = "primary", size = "md", className = "", children }) {
	const extraVariant = variant === "outline-dark" ? "bg-transparent text-[var(--fg-on-dark)] border border-[var(--border-on-dark)] hover:bg-[var(--bg-dark-elevated)]" : BUTTON_VARIANTS[variant];
	return /* @__PURE__ */ jsx(Link, {
		to,
		className: `inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${extraVariant} ${BUTTON_SIZES[size]} ${className}`,
		style: { fontFamily: "var(--font-display)" },
		children
	});
}
function Card({ children, tone = "light", className = "" }) {
	return /* @__PURE__ */ jsx("div", {
		className: `rounded-[var(--radius-card)] p-6 lg:p-8 ${tone === "dark" ? "bg-[var(--bg-dark-elevated)] border border-[var(--border-on-dark)] text-[var(--fg-on-dark)]" : tone === "muted" ? "bg-[var(--bg-surface-muted)] border border-[var(--border-hairline)] text-[var(--fg-primary)]" : "bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--fg-primary)]"} ${className}`,
		children
	});
}
function InputField({ id, label, hint, error, required, className = "", ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsxs("label", {
				htmlFor: id,
				className: "text-sm font-semibold text-[var(--fg-primary)]",
				style: { fontFamily: "var(--font-display)" },
				children: [label, required && /* @__PURE__ */ jsx("span", {
					className: "text-[var(--status-danger-fg)] ml-1",
					"aria-hidden": "true",
					children: "*"
				})]
			}),
			/* @__PURE__ */ jsx("input", {
				id,
				required,
				"aria-invalid": Boolean(error),
				"aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : void 0,
				className: `min-h-[44px] w-full rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] transition-colors ${error ? "border-[var(--status-danger-fg)]" : "border-[var(--border-strong)] hover:border-[var(--fg-primary)]"} ${className}`,
				...props
			}),
			hint && !error && /* @__PURE__ */ jsx("p", {
				id: `${id}-hint`,
				className: "text-xs text-[var(--fg-muted)]",
				children: hint
			}),
			error && /* @__PURE__ */ jsx("p", {
				id: `${id}-error`,
				role: "alert",
				className: "text-xs font-semibold text-[var(--status-danger-fg)]",
				children: error
			})
		]
	});
}
function TextareaField({ id, label, hint, error, required, className = "", ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsxs("label", {
				htmlFor: id,
				className: "text-sm font-semibold text-[var(--fg-primary)]",
				style: { fontFamily: "var(--font-display)" },
				children: [label, required && /* @__PURE__ */ jsx("span", {
					className: "text-[var(--status-danger-fg)] ml-1",
					"aria-hidden": "true",
					children: "*"
				})]
			}),
			/* @__PURE__ */ jsx("textarea", {
				id,
				required,
				"aria-invalid": Boolean(error),
				"aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : void 0,
				className: `min-h-[120px] w-full rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] transition-colors ${error ? "border-[var(--status-danger-fg)]" : "border-[var(--border-strong)] hover:border-[var(--fg-primary)]"} ${className}`,
				...props
			}),
			hint && !error && /* @__PURE__ */ jsx("p", {
				id: `${id}-hint`,
				className: "text-xs text-[var(--fg-muted)]",
				children: hint
			}),
			error && /* @__PURE__ */ jsx("p", {
				id: `${id}-error`,
				role: "alert",
				className: "text-xs font-semibold text-[var(--status-danger-fg)]",
				children: error
			})
		]
	});
}
function SelectField({ id, label, options, hint, error, required, className = "", ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsxs("label", {
				htmlFor: id,
				className: "text-sm font-semibold text-[var(--fg-primary)]",
				style: { fontFamily: "var(--font-display)" },
				children: [label, required && /* @__PURE__ */ jsx("span", {
					className: "text-[var(--status-danger-fg)] ml-1",
					"aria-hidden": "true",
					children: "*"
				})]
			}),
			/* @__PURE__ */ jsx("select", {
				id,
				required,
				"aria-invalid": Boolean(error),
				"aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : void 0,
				className: `min-h-[44px] w-full rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--fg-primary)] transition-colors ${error ? "border-[var(--status-danger-fg)]" : "border-[var(--border-strong)] hover:border-[var(--fg-primary)]"} ${className}`,
				...props,
				children: options.map((opt) => /* @__PURE__ */ jsx("option", {
					value: opt.value,
					children: opt.label
				}, opt.value))
			}),
			hint && !error && /* @__PURE__ */ jsx("p", {
				id: `${id}-hint`,
				className: "text-xs text-[var(--fg-muted)]",
				children: hint
			}),
			error && /* @__PURE__ */ jsx("p", {
				id: `${id}-error`,
				role: "alert",
				className: "text-xs font-semibold text-[var(--status-danger-fg)]",
				children: error
			})
		]
	});
}
function CheckboxField({ id, label, error, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ jsxs("label", {
			htmlFor: id,
			className: "inline-flex items-start gap-3 cursor-pointer min-h-[44px] py-1",
			children: [/* @__PURE__ */ jsx("input", {
				id,
				type: "checkbox",
				"aria-invalid": Boolean(error),
				className: "mt-1 h-5 w-5 rounded border-[var(--border-strong)] accent-[var(--sf-green)] shrink-0 cursor-pointer",
				...props
			}), /* @__PURE__ */ jsx("span", {
				className: "text-sm text-[var(--fg-secondary)] leading-snug",
				children: label
			})]
		}), error && /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "text-xs font-semibold text-[var(--status-danger-fg)]",
			children: error
		})]
	});
}
function Alert({ variant = "info", title, children, className = "" }) {
	const styles = {
		info: {
			box: "bg-[var(--status-info-bg)] text-[var(--status-info-fg)] border-[var(--status-info-border)]",
			Icon: Info
		},
		success: {
			box: "bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border-[var(--status-success-border)]",
			Icon: CheckCircle2
		},
		warning: {
			box: "bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border-[var(--status-warning-border)]",
			Icon: AlertTriangle
		},
		danger: {
			box: "bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)] border-[var(--status-danger-border)]",
			Icon: AlertCircle
		}
	}[variant];
	const Icon = styles.Icon;
	return /* @__PURE__ */ jsxs("div", {
		role: variant === "danger" ? "alert" : "status",
		className: `rounded-[var(--radius-control)] border p-4 flex items-start gap-3 text-sm ${styles.box} ${className}`,
		children: [/* @__PURE__ */ jsx(Icon, {
			className: "w-4 h-4 mt-0.5 shrink-0",
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsxs("div", {
			className: "space-y-1",
			children: [title && /* @__PURE__ */ jsx("p", {
				className: "font-semibold",
				style: { fontFamily: "var(--font-display)" },
				children: title
			}), /* @__PURE__ */ jsx("div", {
				className: "leading-relaxed",
				children
			})]
		})]
	});
}
function StatusIndicator({ tone = "neutral", label }) {
	const colorMap = {
		neutral: "text-[var(--fg-secondary)] border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]",
		success: "text-[var(--status-success-fg)] border-[var(--status-success-border)] bg-[var(--status-success-bg)]",
		warning: "text-[var(--status-warning-fg)] border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]",
		danger: "text-[var(--status-danger-fg)] border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]",
		info: "text-[var(--status-info-fg)] border-[var(--status-info-border)] bg-[var(--status-info-bg)]"
	}[tone];
	return /* @__PURE__ */ jsx("span", {
		className: `inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${colorMap}`,
		children: label
	});
}
function Breadcrumbs({ items, tone = "light" }) {
	const textBase = tone === "dark" ? "text-[var(--fg-on-dark-muted)]" : "text-[var(--fg-muted)]";
	const textActive = tone === "dark" ? "text-[var(--fg-on-dark)]" : "text-[var(--fg-primary)]";
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Breadcrumb",
		className: `flex flex-wrap items-center gap-1.5 text-sm ${textBase}`,
		children: items.map((item, idx) => /* @__PURE__ */ jsxs(React.Fragment, { children: [idx > 0 && /* @__PURE__ */ jsx(ChevronRight, {
			className: "w-3.5 h-3.5 opacity-60",
			"aria-hidden": "true"
		}), item.href ? /* @__PURE__ */ jsx(Link, {
			to: item.href,
			className: "hover:underline underline-offset-4",
			children: item.label
		}) : /* @__PURE__ */ jsx("span", {
			className: `font-semibold ${textActive}`,
			"aria-current": "page",
			children: item.label
		})] }, item.label))
	});
}
function EmptyState({ title, description, action }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 lg:p-12 text-center max-w-2xl mx-auto",
		children: [
			/* @__PURE__ */ jsx("h3", {
				className: "type-card text-[var(--fg-primary)]",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 text-[15px] text-[var(--fg-secondary)] max-w-prose mx-auto",
				children: description
			}),
			action && /* @__PURE__ */ jsx("div", {
				className: "mt-6 flex justify-center",
				children: action
			})
		]
	});
}
function Skeleton({ className = "h-6 w-full" }) {
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": "true",
		className: `rounded-[var(--radius-control)] bg-[var(--bg-surface-muted)] ${className}`
	});
}
function AccessibleDialog({ open, onClose, title, description, children }) {
	const closeBtnRef = useRef(null);
	const previousActiveRef = useRef(null);
	useEffect(() => {
		if (open) {
			previousActiveRef.current = document.activeElement;
			const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
			const handleKeyDown = (e) => {
				if (e.key === "Escape") onClose();
			};
			window.addEventListener("keydown", handleKeyDown);
			return () => {
				window.clearTimeout(timer);
				window.removeEventListener("keydown", handleKeyDown);
			};
		} else if (previousActiveRef.current) {
			previousActiveRef.current.focus();
			previousActiveRef.current = null;
		}
	}, [open, onClose]);
	if (!open) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "sf-dialog-title",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "w-full max-w-lg rounded-[var(--radius-card)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 shadow-lg text-[var(--fg-primary)]",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					id: "sf-dialog-title",
					className: "type-card",
					children: title
				}), description && /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-sm text-[var(--fg-secondary)]",
					children: description
				})] }), /* @__PURE__ */ jsx("button", {
					ref: closeBtnRef,
					type: "button",
					onClick: onClose,
					"aria-label": "Close dialog",
					className: "min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer",
					children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "mt-5",
				children
			})]
		})
	});
}
function Accordion({ items }) {
	return /* @__PURE__ */ jsx("div", {
		className: "divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]",
		children: items.map((item) => /* @__PURE__ */ jsxs("details", {
			className: "group py-4",
			children: [/* @__PURE__ */ jsxs("summary", {
				className: "flex cursor-pointer items-center justify-between gap-4 list-none font-semibold text-[var(--fg-primary)] min-h-[44px]",
				style: { fontFamily: "var(--font-display)" },
				children: [
					/* @__PURE__ */ jsx("span", { children: item.question }),
					/* @__PURE__ */ jsx("span", {
						className: "text-sm text-[var(--fg-muted)] group-open:hidden",
						children: "+"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-sm text-[var(--fg-muted)] hidden group-open:inline",
						children: "−"
					})
				]
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-2 text-[15px] text-[var(--fg-secondary)] max-w-3xl leading-relaxed",
				children: item.answer
			})]
		}, item.id))
	});
}
function ResilientImage({ src, webpSrc, alt, caption, width, height, aspectClass = "aspect-[4/3]", priority = false, zoomOnHover = false, className = "" }) {
	const [failed, setFailed] = React.useState(false);
	return /* @__PURE__ */ jsxs("figure", {
		className: `m-0 ${className}`,
		children: [/* @__PURE__ */ jsx("div", {
			className: `relative overflow-hidden rounded-[var(--radius-card)] bg-[var(--bg-dark)] border border-[var(--border-hairline)] ${aspectClass} ${zoomOnHover ? "sf-photo-frame" : ""}`,
			children: src && !failed ? /* @__PURE__ */ jsxs("picture", { children: [webpSrc && /* @__PURE__ */ jsx("source", {
				srcSet: webpSrc,
				type: "image/webp"
			}), /* @__PURE__ */ jsx("img", {
				src,
				alt,
				width,
				height,
				loading: priority ? "eager" : "lazy",
				decoding: priority ? "sync" : "async",
				referrerPolicy: "no-referrer",
				onError: () => setFailed(true),
				className: "w-full h-full object-cover"
			})] }) : /* @__PURE__ */ jsx("div", {
				className: "w-full h-full flex flex-col items-center justify-center p-6 text-center text-[var(--fg-on-dark-muted)] bg-[var(--bg-dark)]",
				children: /* @__PURE__ */ jsx("p", {
					className: "text-sm font-medium",
					children: alt
				})
			})
		}), caption && /* @__PURE__ */ jsx("figcaption", {
			className: "mt-2.5 text-xs text-[var(--fg-muted)] leading-relaxed",
			children: caption
		})]
	});
}
// src/components/motion/Reveal.tsx
function Reveal({ children, delay = 0, className = "" }) {
	if (useReducedMotion()) return /* @__PURE__ */ jsx("div", {
		className,
		children
	});
	return /* @__PURE__ */ jsx(motion.div, {
		initial: {
			opacity: 1,
			y: 0
		},
		whileInView: {
			opacity: 1,
			y: 0
		},
		viewport: {
			once: true,
			margin: "-40px"
		},
		transition: {
			duration: .45,
			delay,
			ease: [
				.16,
				1,
				.3,
				1
			]
		},
		className,
		children
	});
}
// src/features/three/HeroSculptureCanvas.tsx
function HeroOrbitalSculpture() {
	const { shouldRender3D } = useThreePreferences();
	const [SceneComp, setSceneComp] = useState(null);
	const [contextFailed, setContextFailed] = useState(false);
	useEffect(() => {
		if (!shouldRender3D || contextFailed) return void 0;
		let cancelled = false;
		import("./assets/HeroSculptureScene-oYPVUBU3.js").then((mod) => {
			if (!cancelled) setSceneComp(() => mod.default);
		}).catch(() => {
			if (!cancelled) setContextFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [shouldRender3D, contextFailed]);
	const show3D = shouldRender3D && !contextFailed && SceneComp !== null;
	return /* @__PURE__ */ jsxs("div", {
		className: "relative w-full aspect-square max-w-[440px] mx-auto select-none",
		children: [/* @__PURE__ */ jsx("div", {
			className: `absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${show3D ? "opacity-0 pointer-events-none" : "opacity-100"}`,
			"aria-hidden": show3D,
			children: /* @__PURE__ */ jsxs("svg", {
				viewBox: "0 0 420 420",
				className: "w-full h-full",
				role: "img",
				"aria-label": "Stemfield concentric orbital precision emblem",
				children: [
					/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", {
						id: "sf-hero-orb",
						cx: "42%",
						cy: "38%",
						r: "60%",
						children: [
							/* @__PURE__ */ jsx("stop", {
								offset: "0%",
								stopColor: "#37B88A"
							}),
							/* @__PURE__ */ jsx("stop", {
								offset: "55%",
								stopColor: "#0D7452"
							}),
							/* @__PURE__ */ jsx("stop", {
								offset: "100%",
								stopColor: "#091F1A"
							})
						]
					}) }),
					/* @__PURE__ */ jsx("circle", {
						cx: "210",
						cy: "210",
						r: "175",
						fill: "none",
						stroke: "rgba(197, 166, 107, 0.32)",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ jsx("ellipse", {
						cx: "210",
						cy: "210",
						rx: "154",
						ry: "68",
						transform: "rotate(-24 210 210)",
						fill: "none",
						stroke: "rgba(197, 166, 107, 0.58)",
						strokeWidth: "1.4"
					}),
					/* @__PURE__ */ jsx("ellipse", {
						cx: "210",
						cy: "210",
						rx: "154",
						ry: "68",
						transform: "rotate(32 210 210)",
						fill: "none",
						stroke: "rgba(55, 184, 138, 0.45)",
						strokeWidth: "1.4"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "210",
						cy: "210",
						r: "56",
						fill: "url(#sf-hero-orb)",
						stroke: "#C5A66B",
						strokeWidth: "1.6"
					}),
					/* @__PURE__ */ jsx("polygon", {
						points: "210,162 252,188 236,240 184,240 168,188",
						fill: "none",
						stroke: "rgba(227, 237, 231, 0.55)",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "352",
						cy: "148",
						r: "6",
						fill: "#C5A66B"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "92",
						cy: "272",
						r: "5.5",
						fill: "#37B88A"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "210",
						cy: "35",
						r: "5",
						fill: "#C5A66B"
					})
				]
			})
		}), show3D && SceneComp && /* @__PURE__ */ jsx("div", {
			className: "absolute inset-0",
			children: /* @__PURE__ */ jsx(SceneComp, { onContextFailed: () => setContextFailed(true) })
		})]
	});
}
// src/features/three/EcosystemNetwork3D.tsx
var NODE_COLORS = [
	"#0D7452",
	"#37B88A",
	"#1B8F6A",
	"#2B6E59",
	"#0B5A40"
];
function EcosystemNetwork3D({ institutions, onNavigate }) {
	const { shouldRender3D } = useThreePreferences();
	const [selectedSlug, setSelectedSlug] = useState(institutions[0]?.slug ?? "stemfield-international-school-vijay-nagar");
	const [SceneComp, setSceneComp] = useState(null);
	const [contextFailed, setContextFailed] = useState(false);
	const nodes = useMemo(() => [{
		id: "corporate",
		slug: "corporate",
		label: "Stemfield Eduventures Pvt. Ltd.",
		shortTag: "Corporate Entity",
		color: "#C5A66B",
		isCorporate: true
	}, ...institutions.map((inst, idx) => ({
		id: inst.id,
		slug: inst.slug,
		label: inst.name,
		shortTag: inst.category,
		color: NODE_COLORS[idx % NODE_COLORS.length]
	}))], [institutions]);
	useEffect(() => {
		if (!shouldRender3D || contextFailed) return void 0;
		let cancelled = false;
		import("./assets/EcosystemNetworkScene-Bb465MWD.js").then((mod) => {
			if (!cancelled) setSceneComp(() => mod.default);
		}).catch(() => {
			if (!cancelled) setContextFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [shouldRender3D, contextFailed]);
	const activeInst = institutions.find((inst) => inst.slug === selectedSlug) ?? institutions[0] ?? null;
	const show3D = shouldRender3D && !contextFailed && SceneComp !== null;
	return /* @__PURE__ */ jsx("div", {
		className: "rounded-[var(--radius-card)] bg-[#091F1A] border border-[var(--border-on-dark)] text-[var(--fg-on-dark)] overflow-hidden dark-surface",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 lg:grid-cols-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-7 relative min-h-[340px] lg:min-h-[420px] border-b lg:border-b-0 lg:border-r border-[var(--border-on-dark)]",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: `absolute inset-0 flex items-center justify-center p-6 transition-opacity duration-300 ${show3D ? "opacity-0 pointer-events-none" : "opacity-100"}`,
						"aria-hidden": show3D,
						children: /* @__PURE__ */ jsxs("svg", {
							viewBox: "0 0 520 360",
							className: "w-full h-full max-h-[360px]",
							role: "img",
							"aria-label": "Static constellation map showing Stemfield Eduventures corporate entity and associated educational institutions",
							children: [
								/* @__PURE__ */ jsx("circle", {
									cx: "260",
									cy: "180",
									r: "128",
									fill: "none",
									stroke: "rgba(197, 166, 107, 0.45)",
									strokeWidth: "1.2"
								}),
								/* @__PURE__ */ jsx("circle", {
									cx: "260",
									cy: "180",
									r: "56",
									fill: "none",
									stroke: "rgba(55, 184, 138, 0.35)",
									strokeWidth: "1"
								}),
								institutions.map((inst, i) => {
									const angle = i / institutions.length * Math.PI * 2 - Math.PI / 2;
									const x = 260 + Math.cos(angle) * 128;
									const y = 180 + Math.sin(angle) * 128;
									const isSelected = inst.slug === selectedSlug;
									return /* @__PURE__ */ jsxs("g", {
										onClick: () => setSelectedSlug(inst.slug),
										className: "cursor-pointer",
										children: [
											/* @__PURE__ */ jsx("line", {
												x1: "260",
												y1: "180",
												x2: x,
												y2: y,
												stroke: "rgba(55, 184, 138, 0.45)",
												strokeWidth: "1.2"
											}),
											/* @__PURE__ */ jsx("circle", {
												cx: x,
												cy: y,
												r: isSelected ? 20 : 14,
												fill: isSelected ? "#37B88A" : "#0D7452",
												stroke: isSelected ? "#C5A66B" : "#E3EDE7",
												strokeWidth: "1.8"
											}),
											/* @__PURE__ */ jsx("text", {
												x,
												y: y + 34,
												textAnchor: "middle",
												fill: "#FAF9F5",
												fontSize: "10",
												fontWeight: isSelected ? "700" : "500",
												children: inst.name.replace("Stemfield ", "").slice(0, 22)
											})
										]
									}, inst.id);
								}),
								/* @__PURE__ */ jsx("polygon", {
									points: "260,152 288,180 260,208 232,180",
									fill: "#C5A66B",
									stroke: "#091F1A",
									strokeWidth: "2"
								}),
								/* @__PURE__ */ jsx("text", {
									x: "260",
									y: "224",
									textAnchor: "middle",
									fill: "#D5B97B",
									fontSize: "10",
									fontWeight: "700",
									children: "Eduventures Pvt. Ltd."
								})
							]
						})
					}),
					show3D && SceneComp && /* @__PURE__ */ jsx("div", {
						className: "absolute inset-0",
						children: /* @__PURE__ */ jsx(SceneComp, {
							nodes,
							selectedSlug,
							onSelectSlug: setSelectedSlug,
							onContextFailed: () => setContextFailed(true)
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "absolute left-4 bottom-4 pointer-events-none",
						children: /* @__PURE__ */ jsxs("span", {
							className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#091F1A]/90 border border-[var(--border-on-dark)] text-[11px] font-semibold text-[#D5B97B]",
							children: [/* @__PURE__ */ jsx(Layers, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), show3D ? "Interactive 3D Constellation · Click Any Node" : "Accessible Static Map"]
						})
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between gap-6",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-xs font-semibold uppercase tracking-[0.09em] text-[#D5B97B]",
						children: "Select Ecosystem Entity"
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-3 flex flex-wrap gap-2",
						role: "tablist",
						"aria-label": "Ecosystem Institutions",
						children: institutions.map((inst) => {
							const active = inst.slug === selectedSlug;
							const shortLabel = inst.name.replace("Stemfield International School — ", "SIS ").replace("Stemfield ", "");
							return /* @__PURE__ */ jsx("button", {
								type: "button",
								role: "tab",
								"aria-selected": active,
								onClick: () => setSelectedSlug(inst.slug),
								className: `px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold border transition-colors cursor-pointer ${active ? "bg-[#0D7452] border-[#C5A66B] text-white" : "bg-[#0E2B23] border-[var(--border-on-dark)] text-[#C6D6CE] hover:text-white"}`,
								children: shortLabel
							}, inst.id);
						})
					}),
					activeInst && /* @__PURE__ */ jsxs("div", {
						className: "mt-6 pt-5 border-t border-[var(--border-on-dark)] space-y-3",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "text-xs font-semibold text-[#37B88A]",
								children: activeInst.category
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-bold text-white",
								style: { fontFamily: "var(--font-display)" },
								children: activeInst.name
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#D5B97B] font-medium",
								children: activeInst.legalEntity
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#C6D6CE] leading-relaxed",
								children: activeInst.summary
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#A3BEB2] leading-relaxed border-l-2 border-[#C5A66B] pl-3",
								children: activeInst.relationshipNote
							})
						]
					})
				] }), activeInst && /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-on-dark)]",
					children: [/* @__PURE__ */ jsxs(Link, {
						to: `/ecosystem/${activeInst.slug}`,
						onClick: onNavigate,
						className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-control)] bg-white text-[#091F1A] text-xs font-semibold hover:bg-[#E3EDE7] transition-colors",
						children: [/* @__PURE__ */ jsx("span", { children: "Open Institutional Profile" }), /* @__PURE__ */ jsx(ArrowRight, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						})]
					}), activeInst.externalUrl && /* @__PURE__ */ jsxs("a", {
						href: activeInst.externalUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--border-on-dark)] text-xs font-semibold text-[#C6D6CE] hover:text-white transition-colors",
						children: [/* @__PURE__ */ jsx("span", { children: "Visit Portal" }), /* @__PURE__ */ jsx(ExternalLink, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						})]
					})]
				})]
			})]
		})
	});
}
// src/features/three/threePhysics.ts
function computeRoboticsKinematics(input) {
	const errorCm = Math.round((input.measuredDist - input.targetClearance) * 10) / 10;
	const rawEffort = Math.round(errorCm * input.kp);
	const clampedEffort = Math.max(-100, Math.min(100, rawEffort));
	let regime = "Settled at Target Clearance";
	if (Math.abs(errorCm) > 3) regime = clampedEffort > 0 ? "Advancing Toward Target" : "Reversing to Restore Clearance";
	const baseYawDeg = input.baseYawDeg ?? clampedEffort * .42;
	const shoulderPitchDeg = input.shoulderPitchDeg ?? -18 + Math.min(45, Math.max(-20, (input.measuredDist - 40) * .35));
	const elbowPitchDeg = input.elbowPitchDeg ?? 44 - Math.min(30, Math.max(-20, (input.measuredDist - 40) * .25));
	const degToRad = Math.PI / 180;
	return {
		errorCm,
		rawEffort,
		clampedEffort,
		regime,
		baseYawRad: baseYawDeg * degToRad,
		shoulderPitchRad: shoulderPitchDeg * degToRad,
		elbowPitchRad: elbowPitchDeg * degToRad,
		effectorReachNorm: Math.min(1, Math.max(.15, input.measuredDist / 110))
	};
}
function computeAerodynamics(input) {
	const clampedAoa = Math.max(-5, Math.min(28, input.aoa));
	const clampedSpeed = Math.max(5, Math.min(100, input.airspeed));
	const stalled = clampedAoa > 15;
	const cl = stalled ? Math.max(.25, 1.55 - (clampedAoa - 15) * .18) : Math.max(.05, .2 + clampedAoa * .09);
	const dynamicPressure = .6125 * clampedSpeed * clampedSpeed;
	const wingArea = .45;
	const liftN = Math.round(dynamicPressure * cl * wingArea);
	const cd = .04 + cl * cl * .08 + (stalled ? .35 : 0);
	const dragN = Math.max(1, Math.round(dynamicPressure * cd * wingArea));
	const liftToDrag = Math.round(liftN / dragN * 10) / 10;
	return {
		stalled,
		cl: Math.round(cl * 100) / 100,
		dynamicPressure: Math.round(dynamicPressure * 10) / 10,
		liftN,
		dragN,
		liftToDrag
	};
}
function computeCircuitOhmsLaw(input) {
	const r2 = input.r2 ?? 330;
	const safeR1 = Math.max(10, input.r1);
	const rEq = input.parallelBranch ? safeR1 * r2 / (safeR1 + r2) : safeR1;
	const currentMa = Math.max(0, input.voltage) / rEq * 1e3;
	const powerMw = input.voltage * currentMa;
	const highCurrent = currentMa > 35;
	const ledLuminance = Math.min(1, Math.max(.08, currentMa / 28));
	return {
		rEq: Math.round(rEq * 10) / 10,
		currentMa: Math.round(currentMa * 10) / 10,
		powerMw: Math.round(powerMw),
		highCurrent,
		ledLuminance: Math.round(ledLuminance * 100) / 100
	};
}
function evaluateAiPerception(input) {
	const sampleConfidence = input.sampleConfidence ?? .72;
	const stageIndex = Math.max(0, Math.min(3, Math.round(input.stageIndex)));
	const threshold = Math.max(.1, Math.min(.99, input.threshold));
	const accepted = sampleConfidence >= threshold;
	return {
		stageIndex,
		threshold,
		sampleConfidence,
		accepted,
		decisionLabel: accepted ? "Classified Automatically (Higher False-Positive Risk)" : "Abstained — Escalated to Human Review"
	};
}
function computeLissajous3DPoints(input) {
	const steps = Math.max(32, Math.min(480, input.steps ?? 220));
	const phaseRad = input.phaseDeg * Math.PI / 180;
	const points = [];
	for (let i = 0; i <= steps; i++) {
		const t = i / steps * Math.PI * 2;
		const x = 1.45 * Math.sin(input.freqA * t + phaseRad);
		const y = .92 * Math.sin(input.freqB * t);
		const z = .85 * Math.cos((input.freqA + input.freqB) * .5 * t - phaseRad * .5);
		points.push([
			x,
			y,
			z
		]);
	}
	return points;
}
// src/features/innovation/StemModules.tsx
function useLazyStem3DCanvas(shouldRender3D) {
	const [CanvasComp, setCanvasComp] = useState(null);
	const [contextFailed, setContextFailed] = useState(false);
	useEffect(() => {
		if (!shouldRender3D || contextFailed) return void 0;
		let cancelled = false;
		import("./assets/StemLabCanvas3D-Bdoi_Sur.js").then((mod) => {
			if (!cancelled) setCanvasComp(() => mod.default);
		}).catch(() => {
			if (!cancelled) setContextFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [shouldRender3D, contextFailed]);
	return {
		show3D: shouldRender3D && !contextFailed && CanvasComp !== null,
		CanvasComp,
		onContextFailed: () => setContextFailed(true)
	};
}
function StemInteractiveModule({ moduleKey }) {
	const { shouldRender3D } = useThreePreferences();
	const threeState = useLazyStem3DCanvas(shouldRender3D);
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-[var(--radius-card)] border border-[var(--border-on-dark)] bg-[#091F1A] text-[var(--fg-on-dark)] p-6 lg:p-8 dark-surface",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[var(--border-on-dark)]",
				children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
					className: "text-xs font-semibold text-[#D5B97B]",
					children: ["Illustrative Learning Concept · ", threeState.show3D ? "Interactive 3D & Parametric Simulation" : "Interactive SVG Parametric Simulation"]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs text-[#C6D6CE] mt-0.5",
					children: "Original conceptual educational demonstration — does not depict proprietary hardware telemetry."
				})] })
			}),
			moduleKey === "robotics-sensing-control" && /* @__PURE__ */ jsx(RoboticsControlModule, { threeState }),
			moduleKey === "aerospace-lift-principles" && /* @__PURE__ */ jsx(AerospaceLiftModule, { threeState }),
			moduleKey === "electronic-circuit-logic" && /* @__PURE__ */ jsx(CircuitLogicModule, { threeState }),
			moduleKey === "ai-perception-pipeline" && /* @__PURE__ */ jsx(AiPerceptionModule, { threeState }),
			moduleKey === "mathematical-orbital-geometry" && /* @__PURE__ */ jsx(OrbitalGeometryModule, { threeState })
		]
	});
}
function RoboticsControlModule({ threeState }) {
	const [measuredDist, setMeasuredDist] = useState(48);
	const [targetClearance, setTargetClearance] = useState(25);
	const [kp, setKp] = useState(2.2);
	const kin = useMemo(() => computeRoboticsKinematics({
		measuredDist,
		targetClearance,
		kp
	}), [
		measuredDist,
		targetClearance,
		kp
	]);
	const { CanvasComp, show3D, onContextFailed } = threeState;
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "lg:col-span-7",
			children: [show3D && CanvasComp ? /* @__PURE__ */ jsx(CanvasComp, {
				moduleKey: "robotics-sensing-control",
				robotics: {
					measuredDist,
					targetClearance,
					kp,
					baseYawRad: kin.baseYawRad,
					shoulderPitchRad: kin.shoulderPitchRad,
					elbowPitchRad: kin.elbowPitchRad,
					clampedEffort: kin.clampedEffort
				},
				onContextFailed
			}) : /* @__PURE__ */ jsxs("svg", {
				viewBox: "0 0 560 220",
				className: "w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]",
				role: "img",
				"aria-label": "Robotics ultrasonic distance sensing and proportional motor drive diagram",
				children: [
					/* @__PURE__ */ jsx("line", {
						x1: "30",
						y1: "170",
						x2: "530",
						y2: "170",
						stroke: "rgba(221,232,223,0.2)",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ jsx("rect", {
						x: "48",
						y: "114",
						width: "96",
						height: "44",
						rx: "6",
						fill: "#0D7452",
						stroke: "#C5A66B",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "72",
						cy: "162",
						r: "10",
						fill: "#E3EDE7"
					}),
					/* @__PURE__ */ jsx("circle", {
						cx: "120",
						cy: "162",
						r: "10",
						fill: "#E3EDE7"
					}),
					/* @__PURE__ */ jsx("polygon", {
						points: `144,136 ${144 + measuredDist * 3},106 ${144 + measuredDist * 3},166`,
						fill: "rgba(197, 166, 107, 0.18)",
						stroke: "#C5A66B",
						strokeDasharray: "4 4",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ jsx("line", {
						x1: 144 + targetClearance * 3,
						y1: "82",
						x2: 144 + targetClearance * 3,
						y2: "175",
						stroke: "#E3EDE7",
						strokeDasharray: "3 3",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ jsxs("text", {
						x: 144 + targetClearance * 3,
						y: "74",
						textAnchor: "middle",
						fill: "#C6D6CE",
						fontSize: "11",
						children: [
							"Target: ",
							targetClearance,
							" cm"
						]
					}),
					/* @__PURE__ */ jsx("rect", {
						x: 144 + measuredDist * 3,
						y: "90",
						width: "28",
						height: "80",
						rx: "3",
						fill: "#163930",
						stroke: "#E3EDE7",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ jsxs("text", {
						x: 158 + measuredDist * 3,
						y: "82",
						textAnchor: "middle",
						fill: "#FAF9F5",
						fontSize: "11",
						children: [
							"Obstacle (",
							measuredDist,
							" cm)"
						]
					})
				]
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-3 text-xs text-[#C6D6CE]",
				children: "Control Law: Motor Drive = clamp(Kp × (Measured Distance − Target Clearance), −100%, +100%)"
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "lg:col-span-5 space-y-5",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "rob-dist",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "Sensor Distance" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [measuredDist, " cm"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "rob-dist",
					type: "range",
					min: 10,
					max: 110,
					value: measuredDist,
					onChange: (e) => setMeasuredDist(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "rob-target",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "Target Clearance" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [targetClearance, " cm"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "rob-target",
					type: "range",
					min: 15,
					max: 60,
					value: targetClearance,
					onChange: (e) => setTargetClearance(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "rob-kp",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "Proportional Gain (Kp)" }), /* @__PURE__ */ jsx("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: kp.toFixed(1)
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "rob-kp",
					type: "range",
					min: .5,
					max: 5,
					step: .1,
					value: kp,
					onChange: (e) => setKp(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "pt-4 border-t border-[var(--border-on-dark)] grid grid-cols-2 gap-4 text-sm",
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Distance Error"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-lg font-semibold tabular-nums",
							children: [kin.errorCm > 0 ? `+${kin.errorCm}` : kin.errorCm, " cm"]
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Motor Drive Output"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-lg font-semibold tabular-nums",
							children: [kin.clampedEffort, "%"]
						})] }),
						/* @__PURE__ */ jsxs("div", {
							className: "col-span-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#D5B97B]",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsx(CheckCircle2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("span", { children: ["State: ", kin.regime] })]
							}), /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									setMeasuredDist(48);
									setTargetClearance(25);
									setKp(2.2);
								},
								className: "inline-flex items-center gap-1 text-white hover:underline cursor-pointer",
								children: [/* @__PURE__ */ jsx(RotateCcw, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "Reset" })]
							})]
						})
					]
				})
			]
		})]
	});
}
function AerospaceLiftModule({ threeState }) {
	const [aoa, setAoa] = useState(8);
	const [airspeed, setAirspeed] = useState(32);
	const aero = useMemo(() => computeAerodynamics({
		aoa,
		airspeed
	}), [aoa, airspeed]);
	const { CanvasComp, show3D, onContextFailed } = threeState;
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
		children: [/* @__PURE__ */ jsx("div", {
			className: "lg:col-span-7",
			children: show3D && CanvasComp ? /* @__PURE__ */ jsx(CanvasComp, {
				moduleKey: "aerospace-lift-principles",
				aerospace: {
					aoa,
					airspeed,
					stalled: aero.stalled,
					liftN: aero.liftN
				},
				onContextFailed
			}) : /* @__PURE__ */ jsxs("svg", {
				viewBox: "0 0 560 220",
				className: "w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]",
				role: "img",
				"aria-label": "Aerodynamic airfoil angle of attack and lift vector diagram",
				children: [
					/* @__PURE__ */ jsx("path", {
						d: "M 30 70 Q 250 65 530 70",
						stroke: "rgba(221,232,223,0.3)",
						fill: "none",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ jsx("path", {
						d: "M 30 110 Q 250 100 530 110",
						stroke: "rgba(221,232,223,0.45)",
						fill: "none",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ jsx("path", {
						d: "M 30 150 Q 250 156 530 150",
						stroke: "rgba(221,232,223,0.3)",
						fill: "none",
						strokeWidth: "1.2"
					}),
					/* @__PURE__ */ jsx("g", {
						transform: `translate(260, 114) rotate(${-aoa})`,
						children: /* @__PURE__ */ jsx("path", {
							d: "M -90 4 C -60 -22, 20 -20, 95 2 C 25 14, -55 16, -90 4 Z",
							fill: "#0D7452",
							stroke: "#C5A66B",
							strokeWidth: "1.5"
						})
					}),
					/* @__PURE__ */ jsx("line", {
						x1: "260",
						y1: "114",
						x2: "260",
						y2: Math.max(24, 114 - Math.min(82, aero.liftN / 12)),
						stroke: "#C5A66B",
						strokeWidth: "2.5"
					}),
					/* @__PURE__ */ jsxs("text", {
						x: "272",
						y: "42",
						fill: "#D5B97B",
						fontSize: "12",
						fontWeight: "600",
						children: [
							"Lift: ",
							aero.liftN,
							" N"
						]
					}),
					/* @__PURE__ */ jsxs("text", {
						x: "34",
						y: "34",
						fill: "#C6D6CE",
						fontSize: "11",
						children: [
							"Airflow → ",
							airspeed,
							" m/s"
						]
					})
				]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "lg:col-span-5 space-y-5",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "aero-aoa",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "Angle of Attack" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [aoa, "°"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "aero-aoa",
					type: "range",
					min: 0,
					max: 22,
					value: aoa,
					onChange: (e) => setAoa(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "aero-speed",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "Airspeed" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [airspeed, " m/s"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "aero-speed",
					type: "range",
					min: 12,
					max: 60,
					value: airspeed,
					onChange: (e) => setAirspeed(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "pt-4 border-t border-[var(--border-on-dark)] grid grid-cols-3 gap-3 text-sm",
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Coeff. CL"
						}), /* @__PURE__ */ jsx("p", {
							className: "font-semibold tabular-nums",
							children: aero.cl.toFixed(2)
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Lift Force"
						}), /* @__PURE__ */ jsxs("p", {
							className: "font-semibold tabular-nums",
							children: [aero.liftN, " N"]
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Induced Drag"
						}), /* @__PURE__ */ jsxs("p", {
							className: "font-semibold tabular-nums",
							children: [aero.dragN, " N"]
						})] }),
						/* @__PURE__ */ jsxs("div", {
							className: "col-span-3 flex items-center justify-between gap-2 text-xs font-semibold",
							children: [aero.stalled ? /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1.5 text-[#F6C48C]",
								children: [/* @__PURE__ */ jsx(AlertTriangle, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), "Boundary-Layer Stall Onset (>15°)"]
							}) : /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1.5 text-[#DDE8DF]",
								children: [/* @__PURE__ */ jsx(CheckCircle2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), "Attached Steady Lift Regime"]
							}), /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									setAoa(8);
									setAirspeed(32);
								},
								className: "inline-flex items-center gap-1 text-white hover:underline cursor-pointer shrink-0",
								children: [/* @__PURE__ */ jsx(RotateCcw, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "Reset" })]
							})]
						})
					]
				})
			]
		})]
	});
}
function CircuitLogicModule({ threeState }) {
	const [voltage, setVoltage] = useState(5);
	const [r1, setR1] = useState(330);
	const [parallelBranch, setParallelBranch] = useState(false);
	const cir = useMemo(() => computeCircuitOhmsLaw({
		voltage,
		r1,
		parallelBranch,
		r2: 330
	}), [
		voltage,
		r1,
		parallelBranch
	]);
	const { CanvasComp, show3D, onContextFailed } = threeState;
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
		children: [/* @__PURE__ */ jsx("div", {
			className: "lg:col-span-7",
			children: show3D && CanvasComp ? /* @__PURE__ */ jsx(CanvasComp, {
				moduleKey: "electronic-circuit-logic",
				circuit: {
					voltage,
					r1,
					parallelBranch,
					currentMa: cir.currentMa,
					highCurrent: cir.highCurrent,
					ledLuminance: cir.ledLuminance
				},
				onContextFailed
			}) : /* @__PURE__ */ jsxs("svg", {
				viewBox: "0 0 560 220",
				className: "w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]",
				role: "img",
				"aria-label": "DC Ohm's Law circuit diagram",
				children: [
					/* @__PURE__ */ jsx("rect", {
						x: "90",
						y: "45",
						width: "380",
						height: "130",
						fill: "none",
						stroke: "#DDE8DF",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ jsx("rect", {
						x: "64",
						y: "88",
						width: "52",
						height: "44",
						rx: "4",
						fill: "#0D7452",
						stroke: "#C5A66B",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ jsxs("text", {
						x: "90",
						y: "114",
						textAnchor: "middle",
						fill: "#F7F6F0",
						fontSize: "13",
						fontWeight: "600",
						children: [voltage, " V"]
					}),
					/* @__PURE__ */ jsx("rect", {
						x: "230",
						y: "31",
						width: "96",
						height: "28",
						rx: "4",
						fill: "#163930",
						stroke: "#C5A66B",
						strokeWidth: "1.5"
					}),
					/* @__PURE__ */ jsxs("text", {
						x: "278",
						y: "49",
						textAnchor: "middle",
						fill: "#F7F6F0",
						fontSize: "12",
						children: [
							"R1: ",
							r1,
							" Ω"
						]
					}),
					parallelBranch && /* @__PURE__ */ jsxs("g", { children: [
						/* @__PURE__ */ jsx("line", {
							x1: "190",
							y1: "45",
							x2: "190",
							y2: "105",
							stroke: "#C5A66B",
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ jsx("line", {
							x1: "190",
							y1: "105",
							x2: "365",
							y2: "105",
							stroke: "#C5A66B",
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ jsx("line", {
							x1: "365",
							y1: "45",
							x2: "365",
							y2: "105",
							stroke: "#C5A66B",
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ jsx("rect", {
							x: "230",
							y: "91",
							width: "96",
							height: "28",
							rx: "4",
							fill: "#163930",
							stroke: "#C5A66B",
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ jsx("text", {
							x: "278",
							y: "109",
							textAnchor: "middle",
							fill: "#D5B97B",
							fontSize: "12",
							children: "R2: 330 Ω"
						})
					] }),
					/* @__PURE__ */ jsxs("text", {
						x: "278",
						y: "198",
						textAnchor: "middle",
						fill: "#C6D6CE",
						fontSize: "12",
						children: [
							"Equivalent Resistance: ",
							cir.rEq.toFixed(1),
							" Ω · Total Current: ",
							cir.currentMa.toFixed(1),
							" mA"
						]
					})
				]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "lg:col-span-5 space-y-5",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "cir-v",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "DC Supply Voltage" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [voltage, " V"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "cir-v",
					type: "range",
					min: 3,
					max: 12,
					step: .5,
					value: voltage,
					onChange: (e) => setVoltage(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "cir-r1",
					className: "flex justify-between text-sm font-medium mb-1.5",
					children: [/* @__PURE__ */ jsx("span", { children: "Primary Resistor (R1)" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [r1, " Ω"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "cir-r1",
					type: "range",
					min: 100,
					max: 1e3,
					step: 10,
					value: r1,
					onChange: (e) => setR1(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						variant: parallelBranch ? "secondary" : "dark",
						size: "sm",
						onClick: () => setParallelBranch(false),
						children: "Single Path"
					}), /* @__PURE__ */ jsx(Button, {
						variant: parallelBranch ? "dark" : "secondary",
						size: "sm",
						onClick: () => setParallelBranch(true),
						children: "Parallel Branch (+330 Ω)"
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "pt-4 border-t border-[var(--border-on-dark)] grid grid-cols-3 gap-3 text-sm",
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "R_eq"
						}), /* @__PURE__ */ jsxs("p", {
							className: "font-semibold tabular-nums",
							children: [cir.rEq.toFixed(1), " Ω"]
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Current (I)"
						}), /* @__PURE__ */ jsxs("p", {
							className: "font-semibold tabular-nums",
							children: [cir.currentMa.toFixed(1), " mA"]
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#C6D6CE]",
							children: "Power"
						}), /* @__PURE__ */ jsxs("p", {
							className: "font-semibold tabular-nums",
							children: [cir.powerMw, " mW"]
						})] }),
						/* @__PURE__ */ jsxs("div", {
							className: "col-span-3 flex items-center justify-between gap-2 text-xs font-semibold",
							children: [cir.highCurrent ? /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1.5 text-[#F6C48C]",
								children: [/* @__PURE__ */ jsx(AlertTriangle, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), "High Current (>35 mA): Increase resistance to protect 20 mA LED"]
							}) : /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1.5 text-[#DDE8DF]",
								children: [/* @__PURE__ */ jsx(CheckCircle2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), "Within Safe Classroom Load Range"]
							}), /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									setVoltage(5);
									setR1(330);
									setParallelBranch(false);
								},
								className: "inline-flex items-center gap-1 text-white hover:underline cursor-pointer shrink-0",
								children: [/* @__PURE__ */ jsx(RotateCcw, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "Reset" })]
							})]
						})
					]
				})
			]
		})]
	});
}
var PIPELINE_STAGES = [
	{
		id: "quantize",
		title: "01. Input Quantization",
		detail: "Raw sensor pixels are normalized into a bounded 2D intensity grid (0.0–1.0)."
	},
	{
		id: "features",
		title: "02. Edge & Feature Extraction",
		detail: "Gradient filters detect geometric edges, aspect ratios, and corner symmetry."
	},
	{
		id: "scoring",
		title: "03. Class Probability Scoring",
		detail: "Extracted feature vectors are compared against learned class prototypes."
	},
	{
		id: "threshold",
		title: "04. Confidence Gate",
		detail: "Predictions below the human-configured confidence threshold trigger safe abstention."
	}
];
function AiPerceptionModule({ threeState }) {
	const [stageIndex, setStageIndex] = useState(0);
	const [threshold, setThreshold] = useState(.75);
	const ai = useMemo(() => evaluateAiPerception({
		stageIndex,
		threshold,
		sampleConfidence: .72
	}), [stageIndex, threshold]);
	const { CanvasComp, show3D, onContextFailed } = threeState;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			show3D && CanvasComp && /* @__PURE__ */ jsx(CanvasComp, {
				moduleKey: "ai-perception-pipeline",
				ai: {
					stageIndex,
					threshold,
					accepted: ai.accepted
				},
				onContextFailed
			}),
			/* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
				children: PIPELINE_STAGES.map((stage, idx) => {
					const active = idx === stageIndex;
					return /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => setStageIndex(idx),
						"aria-pressed": active,
						className: `text-left p-4 rounded-[10px] border transition-colors cursor-pointer ${active ? "bg-[#0D7452] border-[#C5A66B] text-white" : "bg-[#081A16] border-[var(--border-on-dark)] text-[#C6D6CE] hover:text-white"}`,
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-sm font-semibold",
							style: { fontFamily: "var(--font-display)" },
							children: stage.title
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs mt-1.5 leading-relaxed opacity-90",
							children: stage.detail
						})]
					}, stage.id);
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-4 border-t border-[var(--border-on-dark)]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-6",
					children: [
						/* @__PURE__ */ jsxs("label", {
							htmlFor: "ai-thresh",
							className: "flex justify-between text-sm font-medium mb-1.5",
							children: [/* @__PURE__ */ jsx("span", { children: "Decision Confidence Threshold" }), /* @__PURE__ */ jsxs("span", {
								className: "tabular-nums text-[#D5B97B]",
								children: [(threshold * 100).toFixed(0), "%"]
							})]
						}),
						/* @__PURE__ */ jsx("input", {
							id: "ai-thresh",
							type: "range",
							min: .4,
							max: .95,
							step: .05,
							value: threshold,
							onChange: (e) => setThreshold(Number(e.target.value)),
							className: "w-full accent-[#C5A66B]"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-xs text-[#C6D6CE] mt-2",
							children: ["Selected stage: ", /* @__PURE__ */ jsx("strong", {
								className: "text-white",
								children: PIPELINE_STAGES[stageIndex].title
							})]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-6 rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)] p-4 text-sm",
					"aria-live": "polite",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "text-xs text-[#C6D6CE]",
						children: [
							"Ambiguous Sample Input · Model Top Score:",
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "tabular-nums font-semibold text-white",
								children: "72%"
							})
						]
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-2 font-semibold flex items-center gap-2",
						children: ai.accepted ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Info, {
							className: "w-4 h-4 text-[#D5B97B] shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ jsxs("span", { children: ["Outcome: ", ai.decisionLabel] })] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(CheckCircle2, {
							className: "w-4 h-4 text-[#37B88A] shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ jsxs("span", { children: ["Outcome: ", ai.decisionLabel] })] })
					})]
				})]
			})
		]
	});
}
function OrbitalGeometryModule({ threeState }) {
	const [freqA, setFreqA] = useState(3);
	const [freqB, setFreqB] = useState(2);
	const [phaseDeg, setPhaseDeg] = useState(45);
	const pathData = useMemo(() => {
		const pts = [];
		const phase = phaseDeg * Math.PI / 180;
		const steps = 240;
		for (let i = 0; i <= steps; i++) {
			const t = i / steps * Math.PI * 2;
			const x = 220 + 165 * Math.sin(freqA * t + phase);
			const y = 115 + 85 * Math.sin(freqB * t);
			pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
		}
		return pts.join(" ");
	}, [
		freqA,
		freqB,
		phaseDeg
	]);
	const { CanvasComp, show3D, onContextFailed } = threeState;
	return /* @__PURE__ */ jsxs("div", {
		className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
		children: [/* @__PURE__ */ jsx("div", {
			className: "lg:col-span-7",
			children: show3D && CanvasComp ? /* @__PURE__ */ jsx(CanvasComp, {
				moduleKey: "mathematical-orbital-geometry",
				orbital: {
					freqA,
					freqB,
					phaseDeg
				},
				onContextFailed
			}) : /* @__PURE__ */ jsxs("svg", {
				viewBox: "0 0 440 230",
				className: "w-full h-auto rounded-[10px] bg-[#081A16] border border-[var(--border-on-dark)]",
				role: "img",
				"aria-label": "Parametric harmonic orbital geometry locus curve",
				children: [
					/* @__PURE__ */ jsx("line", {
						x1: "20",
						y1: "115",
						x2: "420",
						y2: "115",
						stroke: "rgba(221,232,223,0.18)",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ jsx("line", {
						x1: "220",
						y1: "15",
						x2: "220",
						y2: "215",
						stroke: "rgba(221,232,223,0.18)",
						strokeWidth: "1"
					}),
					/* @__PURE__ */ jsx("path", {
						d: pathData,
						fill: "none",
						stroke: "#C5A66B",
						strokeWidth: "1.8"
					})
				]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "lg:col-span-5 space-y-4",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "geo-fa",
					className: "flex justify-between text-sm font-medium mb-1",
					children: [/* @__PURE__ */ jsx("span", { children: "Horizontal Harmonic (a)" }), /* @__PURE__ */ jsx("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: freqA
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "geo-fa",
					type: "range",
					min: 1,
					max: 6,
					value: freqA,
					onChange: (e) => setFreqA(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "geo-fb",
					className: "flex justify-between text-sm font-medium mb-1",
					children: [/* @__PURE__ */ jsx("span", { children: "Vertical Harmonic (b)" }), /* @__PURE__ */ jsx("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: freqB
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "geo-fb",
					type: "range",
					min: 1,
					max: 6,
					value: freqB,
					onChange: (e) => setFreqB(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
					htmlFor: "geo-phase",
					className: "flex justify-between text-sm font-medium mb-1",
					children: [/* @__PURE__ */ jsx("span", { children: "Phase Offset (δ)" }), /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums text-[#D5B97B]",
						children: [phaseDeg, "°"]
					})]
				}), /* @__PURE__ */ jsx("input", {
					id: "geo-phase",
					type: "range",
					min: 0,
					max: 180,
					step: 5,
					value: phaseDeg,
					onChange: (e) => setPhaseDeg(Number(e.target.value)),
					className: "w-full accent-[#C5A66B]"
				})] }),
				/* @__PURE__ */ jsxs("div", {
					className: "pt-3 border-t border-[var(--border-on-dark)] flex items-center justify-between text-xs text-[#C6D6CE]",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "font-mono",
						children: [
							"x=sin(",
							freqA,
							"t+",
							phaseDeg,
							"°), y=sin(",
							freqB,
							"t)"
						]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => {
							setFreqA(3);
							setFreqB(2);
							setPhaseDeg(45);
						},
						className: "inline-flex items-center gap-1 text-white hover:underline cursor-pointer",
						children: [/* @__PURE__ */ jsx(RotateCcw, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ jsx("span", { children: "Reset" })]
					})]
				})
			]
		})]
	});
}
// src/features/innovation/MediaGallery.tsx
function MediaGallery({ assets, enableFilters = false, columns = 2 }) {
	const [selectedCategory, setSelectedCategory] = useState("All");
	const [selectedBranch, setSelectedBranch] = useState("All Branches");
	const [activeIndex, setActiveIndex] = useState(null);
	const touchStartX = useRef(null);
	const categories = useMemo(() => {
		return ["All", ...Array.from(new Set(assets.map((a) => a.galleryCategory).filter((v) => Boolean(v))))];
	}, [assets]);
	const branches = useMemo(() => {
		return ["All Branches", ...Array.from(new Set(assets.map((a) => a.branchTag).filter((v) => Boolean(v))))];
	}, [assets]);
	const filteredAssets = useMemo(() => {
		if (!enableFilters) return assets;
		return assets.filter((a) => {
			const catOk = selectedCategory === "All" || a.galleryCategory === selectedCategory;
			const brOk = selectedBranch === "All Branches" || a.branchTag === selectedBranch;
			return catOk && brOk;
		});
	}, [
		assets,
		enableFilters,
		selectedCategory,
		selectedBranch
	]);
	useEffect(() => {
		if (activeIndex === null) return void 0;
		const onKeyDown = (e) => {
			if (e.key === "Escape") setActiveIndex(null);
			if (e.key === "ArrowRight") setActiveIndex((prev) => prev === null || filteredAssets.length === 0 ? null : (prev + 1) % filteredAssets.length);
			if (e.key === "ArrowLeft") setActiveIndex((prev) => prev === null || filteredAssets.length === 0 ? null : (prev - 1 + filteredAssets.length) % filteredAssets.length);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [activeIndex, filteredAssets.length]);
	useEffect(() => {
		if (activeIndex !== null && activeIndex >= filteredAssets.length) setActiveIndex(null);
	}, [activeIndex, filteredAssets.length]);
	if (assets.length === 0) return null;
	const gridClass = columns === 3 ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "grid grid-cols-1 md:grid-cols-2 gap-6";
	const currentAsset = activeIndex !== null ? filteredAssets[activeIndex] ?? null : null;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			enableFilters && /* @__PURE__ */ jsxs("div", {
				className: "space-y-3 pb-4 border-b border-[var(--border-hairline)]",
				children: [categories.length > 2 && /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2",
					role: "group",
					"aria-label": "Gallery categories",
					children: categories.map((cat) => {
						const active = cat === selectedCategory;
						return /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => setSelectedCategory(cat),
							className: `min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold transition-colors cursor-pointer ${active ? "bg-[var(--sf-green)] text-white" : "bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]"}`,
							children: cat
						}, cat);
					})
				}), branches.length > 2 && /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					role: "group",
					"aria-label": "Campus or branch filter",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-xs font-semibold text-[var(--fg-muted)] mr-1",
						children: "Branch:"
					}), branches.map((br) => {
						const active = br === selectedBranch;
						return /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => setSelectedBranch(br),
							className: `min-h-[34px] px-3 py-1 rounded-[var(--radius-control)] text-xs font-medium transition-colors cursor-pointer ${active ? "bg-[var(--sf-obsidian)] text-[var(--fg-on-dark)]" : "bg-[var(--bg-surface-muted)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"}`,
							children: br
						}, br);
					})]
				})]
			}),
			filteredAssets.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-sm font-semibold text-[var(--fg-primary)]",
					children: "No authentic photographs match both selected filters."
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => {
						setSelectedCategory("All");
						setSelectedBranch("All Branches");
					},
					className: "mt-3 px-4 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-xs font-semibold cursor-pointer",
					children: "Reset Gallery Filters"
				})]
			}) : /* @__PURE__ */ jsx("div", {
				className: gridClass,
				children: filteredAssets.map((asset, idx) => /* @__PURE__ */ jsxs("div", {
					className: "group rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3 sf-card-lift",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx(ResilientImage, {
							src: asset.path,
							webpSrc: asset.webpPath,
							alt: asset.altText,
							width: asset.width,
							height: asset.height,
							zoomOnHover: true,
							aspectClass: "aspect-[16/10]"
						}), /* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[var(--sf-green)]",
								children: [/* @__PURE__ */ jsx("span", { children: asset.galleryCategory ?? "Institutional Media" }), asset.branchTag && /* @__PURE__ */ jsx("span", {
									className: "text-[var(--fg-muted)]",
									children: asset.branchTag
								})]
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "mt-1 text-base font-bold text-[var(--fg-primary)]",
								style: { fontFamily: "var(--font-display)" },
								children: asset.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-xs text-[var(--fg-secondary)] leading-relaxed",
								children: asset.caption
							})
						] })]
					}), /* @__PURE__ */ jsxs("div", {
						className: "pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-[11px] text-[var(--fg-muted)] truncate",
							children: asset.attribution
						}), /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => setActiveIndex(idx),
							className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sf-green)] hover:underline cursor-pointer min-h-[36px] shrink-0",
							children: [/* @__PURE__ */ jsx(Maximize2, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsxs("span", { children: ["Inspect", /* @__PURE__ */ jsxs("span", {
								className: "sr-only",
								children: [" ", asset.title]
							})] })]
						})]
					})]
				}, asset.id))
			}),
			currentAsset && activeIndex !== null && /* @__PURE__ */ jsx("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": currentAsset.title,
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5",
				onClick: (e) => {
					if (e.target === e.currentTarget) setActiveIndex(null);
				},
				children: /* @__PURE__ */ jsxs("div", {
					className: "w-full max-w-5xl rounded-[var(--radius-card)] bg-[var(--bg-surface)] text-[var(--fg-primary)] overflow-hidden border border-[var(--border-hairline)] max-h-[94vh] flex flex-col",
					onTouchStart: (e) => {
						touchStartX.current = e.touches[0]?.clientX ?? null;
					},
					onTouchEnd: (e) => {
						if (touchStartX.current === null || filteredAssets.length <= 1) return;
						const diff = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
						touchStartX.current = null;
						if (Math.abs(diff) > 45) {
							if (diff < 0) setActiveIndex((activeIndex + 1) % filteredAssets.length);
							else setActiveIndex((activeIndex - 1 + filteredAssets.length) % filteredAssets.length);
						}
					},
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between px-5 py-3 border-b border-[var(--border-hairline)] shrink-0",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-sm",
								style: { fontFamily: "var(--font-display)" },
								children: currentAsset.title
							}), /* @__PURE__ */ jsxs("p", {
								className: "text-[11px] text-[var(--fg-muted)]",
								children: [currentAsset.institution || currentAsset.attribution, currentAsset.width && currentAsset.height ? ` · ${currentAsset.width}×${currentAsset.height}` : ""]
							})] }), /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setActiveIndex(null),
								"aria-label": "Close lightbox",
								className: "min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--bg-surface-muted)] cursor-pointer",
								children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
							})]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "bg-[var(--bg-dark)] p-4 flex items-center justify-center flex-1 min-h-[240px] max-h-[55vh]",
							children: /* @__PURE__ */ jsx("img", {
								src: currentAsset.path,
								alt: currentAsset.altText,
								referrerPolicy: "no-referrer",
								className: "max-h-[50vh] w-auto object-contain rounded"
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "p-4 sm:p-5 space-y-3 border-t border-[var(--border-hairline)] shrink-0",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[var(--fg-secondary)]",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "font-semibold text-[var(--fg-primary)]",
											children: currentAsset.caption
										}),
										/* @__PURE__ */ jsxs("p", {
											className: "text-[var(--fg-muted)]",
											children: [
												"Attribution: ",
												currentAsset.attribution,
												" · ",
												currentAsset.usagePermission,
												currentAsset.retrievedDate ? ` · Retrieved ${currentAsset.retrievedDate}` : ""
											]
										}),
										currentAsset.sourceUrl && /* @__PURE__ */ jsxs("a", {
											href: currentAsset.sourceUrl,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "inline-flex items-center gap-1 text-[var(--sf-green)] hover:underline font-medium",
											children: [/* @__PURE__ */ jsx("span", { children: "Original Source URL" }), /* @__PURE__ */ jsx(ExternalLink, {
												className: "w-3 h-3",
												"aria-hidden": "true"
											})]
										})
									]
								}), filteredAssets.length > 1 && /* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [
										/* @__PURE__ */ jsxs("span", {
											className: "text-xs font-mono text-[var(--fg-muted)] mr-1 tabular-nums",
											children: [
												activeIndex + 1,
												" / ",
												filteredAssets.length
											]
										}),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => setActiveIndex((activeIndex - 1 + filteredAssets.length) % filteredAssets.length),
											"aria-label": "Previous image",
											className: "min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] cursor-pointer hover:bg-[var(--bg-surface-muted)]",
											children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-4 h-4" })
										}),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => setActiveIndex((activeIndex + 1) % filteredAssets.length),
											"aria-label": "Next image",
											className: "min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] cursor-pointer hover:bg-[var(--bg-surface-muted)]",
											children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })
										})
									]
								})]
							}), filteredAssets.length > 1 && /* @__PURE__ */ jsx("div", {
								className: "flex items-center gap-2 overflow-x-auto pb-1",
								children: filteredAssets.map((thumb, tIdx) => /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setActiveIndex(tIdx),
									"aria-label": `Select ${thumb.title}`,
									className: `shrink-0 rounded overflow-hidden border-2 transition-all cursor-pointer ${tIdx === activeIndex ? "border-[var(--sf-green)] opacity-100" : "border-transparent opacity-60 hover:opacity-90"}`,
									children: /* @__PURE__ */ jsx("img", {
										src: thumb.path,
										alt: "",
										width: 64,
										height: 42,
										className: "w-16 h-10 object-cover"
									})
								}, thumb.id))
							})]
						})
					]
				})
			})
		]
	});
}
// src/pages/public/HomePage.tsx
var HOME_STEM_TABS = [
	{
		key: "robotics-sensing-control",
		label: "Robotics Arm"
	},
	{
		key: "aerospace-lift-principles",
		label: "Aerospace Wing"
	},
	{
		key: "electronic-circuit-logic",
		label: "DC Breadboard"
	},
	{
		key: "ai-perception-pipeline",
		label: "AI Pipeline"
	},
	{
		key: "mathematical-orbital-geometry",
		label: "Orbital Math"
	}
];
function HomePage() {
	const { snapshot } = useAppData();
	const isPreview = snapshot.settings.companyApprovalMode !== "approved_production";
	const [activeHomeModule, setActiveHomeModule] = useState("robotics-sensing-control");
	const heroFacade = snapshot.media.find((m) => m.id === "media-vijay-nagar-facade");
	const aerialCampus = snapshot.media.find((m) => m.id === "media-vijay-nagar-aerial");
	const labBanner = snapshot.media.find((m) => m.id === "media-robotics-skill-lab-01");
	const parvPortrait = snapshot.media.find((m) => m.id === "media-leadership-parv-jaiswal");
	const supriyaPortrait = snapshot.media.find((m) => m.id === "media-leadership-supriya-jaiswal");
	const showcaseGallery = snapshot.media.filter((m) => [
		"media-vijay-nagar-facade",
		"media-baldeobagh-campus",
		"media-robotics-skill-lab-01",
		"media-robotics-skill-lab-04",
		"media-computer-science-lab",
		"media-swimming-pool",
		"media-tennis-court",
		"media-labs-dubai-office"
	].includes(m.id));
	const topSolutions = snapshot.solutions.slice(0, 6);
	const topInsights = snapshot.insights.slice(0, 3);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("section", {
			className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] border-b border-[var(--border-on-dark)] overflow-hidden",
			children: /* @__PURE__ */ jsx("div", {
				className: "sf-container py-12 lg:py-20",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7 space-y-6",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "type-kicker text-[var(--sf-gold-on-dark)]",
								children: "Stemfield Eduventures Private Limited · Fields of Possibility"
							}),
							/* @__PURE__ */ jsx("h1", {
								className: "type-hero text-[var(--fg-on-dark)] max-w-3xl",
								children: "Education beyond boundaries."
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-lg lg:text-xl text-[var(--fg-on-dark-muted)] max-w-2xl leading-relaxed",
								children: "A proposed corporate digital headquarters uniting K–12 academic foundations, hands-on Robotics & AI Skill Laboratories, athletic excellence, and global STEM collaboration across the Stemfield ecosystem."
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center gap-4 pt-1",
								children: [/* @__PURE__ */ jsxs(LinkButton, {
									to: "/ecosystem",
									variant: "dark",
									size: "lg",
									children: [/* @__PURE__ */ jsx("span", { children: "Explore Ecosystem" }), /* @__PURE__ */ jsx(ArrowRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})]
								}), /* @__PURE__ */ jsx(LinkButton, {
									to: "/partnerships",
									variant: "outline-dark",
									size: "lg",
									children: "Partner with us"
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "pt-4 border-t border-[var(--border-on-dark)] flex flex-col sm:flex-row sm:items-center gap-4",
								children: [heroFacade && /* @__PURE__ */ jsxs(Link, {
									to: "/ecosystem/stemfield-international-school-vijay-nagar",
									className: "group flex items-center gap-3.5 rounded-[var(--radius-control)] border border-[var(--border-on-dark)] bg-[#081A16]/85 p-2.5 hover:border-[#C5A66B] transition-colors max-w-md",
									children: [/* @__PURE__ */ jsx("img", {
										src: heroFacade.path,
										alt: heroFacade.altText,
										width: 96,
										height: 56,
										className: "w-24 h-14 object-cover rounded shrink-0"
									}), /* @__PURE__ */ jsxs("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ jsx("p", {
											className: "text-[11px] font-semibold text-[#D5B97B]",
											children: "Verified Campus Photography"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#FAF9F5] font-medium truncate",
											children: "Vijay Nagar Campus · CBSE 1030708"
										})]
									})]
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--fg-on-dark-muted)] leading-relaxed max-w-xs",
									children: ["CIN Lead: U85211MP2025PTC077921 · Jabalpur, MP.", isPreview && " Research-backed concept presentation awaiting company sign-off."]
								})]
							})
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "lg:col-span-5 relative flex flex-col items-center",
						children: /* @__PURE__ */ jsxs("div", {
							className: "w-full rounded-[var(--radius-card)] border border-[var(--border-on-dark)] bg-[#071814] p-4 sm:p-5",
							children: [/* @__PURE__ */ jsx(HeroOrbitalSculpture, {}), /* @__PURE__ */ jsxs("div", {
								className: "mt-3 pt-3 border-t border-[var(--border-on-dark)] flex items-center justify-between gap-2 text-xs text-[var(--fg-on-dark-muted)]",
								children: [/* @__PURE__ */ jsx("span", { children: "Living Emerald Orbital Core" }), /* @__PURE__ */ jsx("span", {
									className: "text-[#D5B97B] font-semibold",
									children: "Interactive 3D / SVG"
								})]
							})]
						})
					})]
				})
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "ivory",
			children: /* @__PURE__ */ jsx(Container, { children: /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-5 space-y-5",
					children: [
						/* @__PURE__ */ jsx(InstitutionLogo, {
							variant: "group",
							surface: "light"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Proposed Organizational Vision"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "From 2009 school foundations to 2025 corporate venture alignment."
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-[15px] text-[var(--fg-secondary)] leading-relaxed",
							children: [
								"Stemfield’s educational legacy traces to 2009 under Founder/Chairperson",
								" ",
								/* @__PURE__ */ jsx("strong", { children: "Mrs. Madhu Jaiswal" }),
								" and the 2010 establishment of its first school. Since 2020, school modernization and STEM hub growth led by",
								" ",
								/* @__PURE__ */ jsx("strong", { children: "Mr. Parv Jaiswal" }),
								" and ",
								/* @__PURE__ */ jsx("strong", { children: "Mrs. Supriya Jaiswal" }),
								" laid the groundwork for ",
								/* @__PURE__ */ jsx("strong", { children: "Stemfield Eduventures Private Limited" }),
								" ",
								"(incorporated in Jabalpur, MP — maintained legally distinct from associated schools and societies)."
							]
						}),
						aerialCampus && /* @__PURE__ */ jsx(ResilientImage, {
							src: aerialCampus.path,
							webpSrc: aerialCampus.webpPath,
							alt: aerialCampus.altText,
							width: aerialCampus.width,
							height: aerialCampus.height,
							caption: aerialCampus.caption,
							aspectClass: "aspect-[16/10]",
							zoomOnHover: true
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6",
					children: [
						/* @__PURE__ */ jsxs(Card, {
							className: "sf-card-lift",
							children: [
								/* @__PURE__ */ jsx(Compass, {
									className: "w-5 h-5 text-[var(--sf-green)] mb-3",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: "Learning"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
									children: "Structured CBSE academic discipline grounded in clear scientific reasoning, board transparency, and articulate English communication."
								})
							]
						}),
						/* @__PURE__ */ jsxs(Card, {
							className: "sf-card-lift",
							children: [
								/* @__PURE__ */ jsx(Layers, {
									className: "w-5 h-5 text-[var(--sf-green)] mb-3",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: "Discovery"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
									children: "Hands-on Robotics & AI Skill Laboratories, drone engineering, electronics breadboards, and astronomy exploration."
								})
							]
						}),
						/* @__PURE__ */ jsxs(Card, {
							className: "sf-card-lift",
							children: [
								/* @__PURE__ */ jsx(Cpu, {
									className: "w-5 h-5 text-[var(--sf-green)] mb-3",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: "Innovation"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
									children: "Practical laboratory architecture and faculty workshops built from operational K–12 deployment lessons across Jabalpur campuses."
								})
							]
						}),
						/* @__PURE__ */ jsxs(Card, {
							className: "sf-card-lift",
							children: [
								/* @__PURE__ */ jsx(Sparkles, {
									className: "w-5 h-5 text-[var(--sf-green)] mb-3",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: "Opportunity"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
									children: "Institutional partnerships extending high-trust STEM labs, holistic sports academies, and educator capacity nationwide."
								})
							]
						})
					]
				})]
			}) }) })
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "white",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-10",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border-hairline)]",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-3 max-w-2xl",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "type-kicker text-[var(--sf-green)]",
									children: "Educational Ecosystem"
								}),
								/* @__PURE__ */ jsx("h2", {
									className: "type-section text-[var(--fg-primary)]",
									children: "Explore the interconnected Stemfield institutions and corporate anchor."
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-[15px] text-[var(--fg-secondary)]",
									children: "Each associated school, society, sports academy, and international hub maintains transparent entity attribution distinct from Stemfield Eduventures Private Limited."
								})
							]
						}), /* @__PURE__ */ jsx(LinkButton, {
							to: "/ecosystem",
							variant: "secondary",
							children: "Full Ecosystem Directory"
						})]
					}),
					/* @__PURE__ */ jsx(EcosystemNetwork3D, { institutions: snapshot.institutions }),
					/* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
						children: snapshot.institutions.map((inst) => {
							const photo = snapshot.media.find((m) => m.id === inst.mediaId);
							return /* @__PURE__ */ jsxs(Card, {
								className: "flex flex-col justify-between gap-5 sf-card-lift",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "space-y-4",
									children: [photo && /* @__PURE__ */ jsx(ResilientImage, {
										src: photo.path,
										webpSrc: photo.webpPath,
										alt: photo.altText,
										width: photo.width,
										height: photo.height,
										aspectClass: "aspect-[16/10]",
										zoomOnHover: true
									}), /* @__PURE__ */ jsxs("div", {
										className: "space-y-2",
										children: [
											/* @__PURE__ */ jsxs("p", {
												className: "text-xs font-semibold text-[var(--sf-green)]",
												children: [
													inst.category,
													" · ",
													inst.locationLabel
												]
											}),
											/* @__PURE__ */ jsx("h3", {
												className: "type-card text-[var(--fg-primary)]",
												children: inst.name
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
												children: inst.summary
											})
										]
									})]
								}), /* @__PURE__ */ jsxs("div", {
									className: "pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs(Link, {
										to: `/ecosystem/${inst.slug}`,
										className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
										children: [/* @__PURE__ */ jsx("span", { children: "Profile & Attribution" }), /* @__PURE__ */ jsx(ArrowRight, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										})]
									}), inst.externalUrl && /* @__PURE__ */ jsxs("a", {
										href: inst.externalUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										"aria-label": `Visit external site for ${inst.name}`,
										className: "text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)] inline-flex items-center gap-1",
										children: [/* @__PURE__ */ jsx("span", { children: "Portal" }), /* @__PURE__ */ jsx(ExternalLink, {
											className: "w-3 h-3",
											"aria-hidden": "true"
										})]
									})]
								})]
							}, inst.id);
						})
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "ivory",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-8",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-hairline)]",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "space-y-2 max-w-2xl",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "type-kicker text-[var(--sf-green)]",
								children: "Campus & Facility Archive"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-section text-[var(--fg-primary)]",
								children: "Authentic Jabalpur campuses, Robotics Skill Labs & Dubai STEM hub."
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-[15px] text-[var(--fg-secondary)]",
								children: "Verified photographs captured directly from official Stemfield portals—filter by discipline or campus branch, or click Inspect to examine resolution and provenance."
							})
						]
					}), /* @__PURE__ */ jsx(LinkButton, {
						to: "/innovation",
						variant: "secondary",
						children: "All 17 Verified Photos"
					})]
				}), /* @__PURE__ */ jsx(MediaGallery, {
					assets: showcaseGallery,
					enableFilters: true,
					columns: 3
				})]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "dark",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-8",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "lg:col-span-7 space-y-4",
							children: [
								/* @__PURE__ */ jsx(InstitutionLogo, {
									variant: "labs",
									surface: "dark"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "type-kicker text-[var(--sf-gold-on-dark)]",
									children: "Interactive 3D STEM Laboratories"
								}),
								/* @__PURE__ */ jsx("h2", {
									className: "type-section text-[var(--fg-on-dark)]",
									children: "Hands-on physical systems paired with interactive 3D engineering models."
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-[15px] text-[var(--fg-on-dark-muted)] max-w-2xl",
									children: "Switch between all 5 keyboard-accessible conceptual labs below, or view the real Aerobay Robotics & AI Skill Laboratory workbenches operating at Vijay Nagar."
								}),
								/* @__PURE__ */ jsx("div", {
									className: "flex flex-wrap gap-2 pt-1",
									role: "tablist",
									"aria-label": "Select 3D STEM lab",
									children: HOME_STEM_TABS.map((tab) => {
										const active = tab.key === activeHomeModule;
										return /* @__PURE__ */ jsx("button", {
											type: "button",
											role: "tab",
											"aria-selected": active,
											onClick: () => setActiveHomeModule(tab.key),
											className: `px-3.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold border transition-colors cursor-pointer ${active ? "bg-[#0D7452] border-[#C5A66B] text-white" : "bg-[#081A16] border-[var(--border-on-dark)] text-[#C6D6CE] hover:text-white"}`,
											children: tab.label
										}, tab.key);
									})
								})
							]
						}), labBanner && /* @__PURE__ */ jsx("div", {
							className: "lg:col-span-5",
							children: /* @__PURE__ */ jsx(ResilientImage, {
								src: labBanner.path,
								webpSrc: labBanner.webpPath,
								alt: labBanner.altText,
								width: labBanner.width,
								height: labBanner.height,
								caption: "Real Facility Photo: Aerobay Robotics & AI Composite Skill Lab (Vijay Nagar)",
								aspectClass: "aspect-[16/10]"
							})
						})]
					}),
					/* @__PURE__ */ jsx(StemInteractiveModule, { moduleKey: activeHomeModule }),
					/* @__PURE__ */ jsx("div", {
						className: "flex justify-end",
						children: /* @__PURE__ */ jsxs(LinkButton, {
							to: `/innovation/${activeHomeModule}`,
							variant: "dark",
							children: [/* @__PURE__ */ jsx("span", { children: "Inspect Technical Brief & Full Documentation" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})]
						})
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "white",
			children: /* @__PURE__ */ jsxs(Container, { children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border-hairline)]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-2 max-w-2xl",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "B2B Partnership Pathways"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Source-backed technical and institutional capability domains."
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[15px] text-[var(--fg-secondary)]",
							children: "Structured around real lab deployments and stemfieldlabs.com STEM programs without unverified fee schedules."
						})
					]
				}), /* @__PURE__ */ jsx(LinkButton, {
					to: "/solutions",
					variant: "secondary",
					children: "Explore All 9 Solutions"
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: topSolutions.map((sol, idx) => {
					const photo = snapshot.media.find((m) => m.id === sol.mediaId);
					return /* @__PURE__ */ jsxs(Card, {
						className: "flex flex-col justify-between gap-4 sf-card-lift",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [
								photo && /* @__PURE__ */ jsx(ResilientImage, {
									src: photo.path,
									webpSrc: photo.webpPath,
									alt: photo.altText,
									width: photo.width,
									height: photo.height,
									aspectClass: "aspect-[16/10]",
									zoomOnHover: true
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs font-semibold text-[var(--sf-green)] tabular-nums",
									children: [
										"0",
										idx + 1,
										". ",
										sol.category
									]
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: sol.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
									children: sol.summary
								})
							]
						}), /* @__PURE__ */ jsxs(Link, {
							to: `/solutions/${sol.slug}`,
							className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1 pt-2",
							children: [/* @__PURE__ */ jsx("span", { children: "Inspect Framework" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})]
						})]
					}, sol.id);
				})
			})] })
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "ivory",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-12",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-10 border-b border-[var(--border-hairline)]",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-5 space-y-3",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "type-kicker text-[var(--sf-green)]",
								children: "Leadership & Governance"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-section text-[var(--fg-primary)]",
								children: "Stewardship across schooling heritage and corporate STEM direction."
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
								children: [
									"MCA registry leads identify ",
									/* @__PURE__ */ jsx("strong", { children: "Mr. Parv Jaiswal" }),
									" and",
									" ",
									/* @__PURE__ */ jsx("strong", { children: "Mrs. Supriya Jaiswal" }),
									" as directors of Stemfield Eduventures Private Limited and modernization leaders since 2020, building upon the 2009 educational legacy founded by Chairperson ",
									/* @__PURE__ */ jsx("strong", { children: "Mrs. Madhu Jaiswal" }),
									"."
								]
							}),
							/* @__PURE__ */ jsx(LinkButton, {
								to: "/about",
								variant: "secondary",
								size: "sm",
								children: "Read Full Chronology & Legal Entities"
							})
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6",
						children: [parvPortrait && /* @__PURE__ */ jsxs(Card, {
							className: "p-4 space-y-3",
							children: [/* @__PURE__ */ jsx(ResilientImage, {
								src: parvPortrait.path,
								webpSrc: parvPortrait.webpPath,
								alt: parvPortrait.altText,
								width: parvPortrait.width,
								height: parvPortrait.height,
								aspectClass: "aspect-[4/4]"
							}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
								className: "text-base font-bold text-[var(--fg-primary)]",
								children: "Mr. Parv Jaiswal"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[var(--sf-green)] font-semibold",
								children: "Director Lead (MCA) · Visionary (stemfieldlabs.com)"
							})] })]
						}), supriyaPortrait && /* @__PURE__ */ jsxs(Card, {
							className: "p-4 space-y-3",
							children: [/* @__PURE__ */ jsx(ResilientImage, {
								src: supriyaPortrait.path,
								webpSrc: supriyaPortrait.webpPath,
								alt: supriyaPortrait.altText,
								width: supriyaPortrait.width,
								height: supriyaPortrait.height,
								aspectClass: "aspect-[4/4]"
							}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
								className: "text-base font-bold text-[var(--fg-primary)]",
								children: "Mrs. Supriya Jaiswal"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[var(--sf-green)] font-semibold",
								children: "Director Lead (MCA) · Visionary (stemfieldlabs.com)"
							})] })]
						})]
					})]
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--border-hairline)]",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Insights & Briefings"
						}), /* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Publications, forums, and governance updates."
						})]
					}), /* @__PURE__ */ jsx(LinkButton, {
						to: "/insights",
						variant: "secondary",
						children: "All Insights & Events"
					})]
				}), topInsights.length === 0 ? /* @__PURE__ */ jsxs("div", {
					className: "mt-8 rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8",
					children: [/* @__PURE__ */ jsx("p", {
						className: "font-semibold text-[var(--fg-primary)]",
						children: "No verified public announcements have been published yet."
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm text-[var(--fg-secondary)]",
						children: "Official news and institutional events appear here only after corporate approval and editorial publication."
					})]
				}) : /* @__PURE__ */ jsx("div", {
					className: "mt-8 grid grid-cols-1 md:grid-cols-3 gap-6",
					children: topInsights.map((item) => /* @__PURE__ */ jsxs(Card, {
						tone: "muted",
						className: "flex flex-col justify-between gap-4",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "text-xs text-[var(--fg-muted)]",
										children: [
											item.category,
											" · ",
											item.publishedAt.slice(0, 10)
										]
									}), item.isPreviewFixture && /* @__PURE__ */ jsx(StatusIndicator, {
										tone: "warning",
										label: "Preview Fixture"
									})]
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: item.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
									children: item.summary
								})
							]
						}), /* @__PURE__ */ jsxs(Link, {
							to: `/insights/${item.slug}`,
							className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
							children: [/* @__PURE__ */ jsx("span", { children: "Read Brief" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})]
						})]
					}, item.id))
				})] })]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "sage",
			children: /* @__PURE__ */ jsx(Container, { children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-8 space-y-3",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Institutional Collaboration"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Planning a STEM laboratory, curriculum framework, or institutional partnership?"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[var(--fg-secondary)] max-w-2xl",
							children: "Connect with Stemfield Eduventures through our structured partnership workflow. No account registration is required to explore solutions or initiate an enquiry."
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-4 flex flex-wrap lg:justify-end gap-3",
					children: [/* @__PURE__ */ jsx(LinkButton, {
						to: "/partnerships",
						size: "lg",
						children: "Start Partnership Enquiry"
					}), /* @__PURE__ */ jsx(LinkButton, {
						to: "/about",
						variant: "secondary",
						size: "lg",
						children: "Corporate Governance"
					})]
				})]
			}) })
		})
	] });
}
// src/content/provenance.ts
var PROVENANCE_MANIFEST = [
	{
		id: "prov-corp-identity",
		claim: "Stemfield Eduventures Private Limited is recorded in public MCA corporate registry leads with CIN U85211MP2025PTC077921 in Jabalpur, Madhya Pradesh, India (incorporation noted July 2025).",
		legalEntity: "Stemfield Eduventures Private Limited",
		sourceUrl: "https://www.mca.gov.in/",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "source_verified",
		notes: "Dedicated corporate email, direct phone, and signed corporate statutory filings remain pending final corporate authorization."
	},
	{
		id: "prov-corp-directors",
		claim: "MCA corporate registry leads list Parv Surendrakumar Jaiswal and Supriya Parv Jaiswal as Directors; stemfieldlabs.com publishes official leadership portraits and historical roles for Mr. Parv Jaiswal and Mrs. Supriya Jaiswal.",
		legalEntity: "Stemfield Eduventures Private Limited",
		sourceUrl: "https://www.stemfieldlabs.com/stemfield-story",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		mediaUsagePermission: "Authorized leadership photography sourced from stemfieldlabs.com"
	},
	{
		id: "prov-group-origins",
		claim: "Stemfield Group of Education began in 2009 under Founder and Chairperson Mrs. Madhu Jaiswal, establishing its first school in 2010 and expanding the Vijay Nagar CBSE institution in 2020.",
		legalEntity: "Stemfield Group of Education",
		sourceUrl: "https://www.stemfieldlabs.com/stemfield-story",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		notes: "Historical group narrative maintained distinctly from the 2025 corporate incorporation of Stemfield Eduventures Private Limited."
	},
	{
		id: "prov-society-entity",
		claim: "Smt. Madhu Surendra Adarsh Shikshan Samiti is recorded on baldeobagh.stemfield.com as the managing society behind Stemfield International School Baldeobagh (established 2010, CBSE Bhopal Region).",
		legalEntity: "Smt. Madhu Surendra Adarsh Shikshan Samiti",
		sourceUrl: "https://baldeobagh.stemfield.com/",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		notes: "Legally independent educational society separate from Stemfield Eduventures Private Limited."
	},
	{
		id: "prov-dubai-entity",
		claim: "Stemfield Skill Education Service LLC operates at 1606 Silver Tower, Business Bay, Dubai, UAE (+971 54475 7039, +971 50636 7771, info@stemfield.net) as published on stemfieldlabs.com.",
		legalEntity: "Stemfield Skill Education Services LLC (Dubai)",
		sourceUrl: "https://www.stemfieldlabs.com/",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		notes: "Maintained as a distinct international LLC entity sharing Stemfield branding; no assumed subsidiary relationship."
	},
	{
		id: "prov-sis-vijay-nagar",
		claim: "Stemfield International School — Vijay Nagar (CBSE Affiliation 1030708, School Code 50672) operates on an 8,000 sq. mtr. (~3 acre) campus at JDA Scheme 41, Near Prince Viraj Hotel, Gram Kachnari, Behind Vijay Nagar, Jabalpur MP 482002 under Principal Mrs. Manmeet Kohli, with 54 classrooms, Aerobay Labs Robotics & AI Skill Lab, indoor swimming pool, outdoor sports grounds, 78 academic staff, and board disclosures for 2023-24, 2024-25, and 2025-26.",
		legalEntity: "Stemfield International School — Vijay Nagar",
		sourceUrl: "https://www.stemfield.com/stemfield-campus",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		notes: "Verified published contacts: 7224000994, 7224000996, 9893344018; stemfieldschool@gmail.com. Awards noted: ICUC - Ultratech Endowment Award 2020, Scoo News Global Educators Fest, Rexkaramveer Award 2019 by iCONGO."
	},
	{
		id: "prov-sis-baldeobagh",
		claim: "Stemfield International School — Baldeobagh (Anand Colony, Near Sangam Colony, Baldeo Bagh, Cherital Ward, Jabalpur MP 482002) serves Class XII CBSE cohorts on a reported 3-acre campus with 1,500+ students, 60+ teachers, and 20+ co-curricular activities.",
		legalEntity: "Stemfield International School — Baldeobagh (Smt. Madhu Surendra Adarsh Shikshan Samiti)",
		sourceUrl: "https://baldeobagh.stemfield.com/stemfield-campus",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		notes: "Verified published contacts: 0761-4010507, 508, 6264805939, +91-9893056997; stemfieldbaldeobagh@gmail.com."
	},
	{
		id: "prov-sports-academy",
		claim: "Stemfield Sports Academy (ssa.stemfield.com) delivers structured athletic coaching across Cricket, Football, Table Tennis, Shooting, Tennis, Athletics, Swimming, Basketball, and Yoga.",
		legalEntity: "Stemfield Sports Academy",
		sourceUrl: "https://ssa.stemfield.com/",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved"
	},
	{
		id: "prov-innovation-hub",
		claim: "Stemfield Innovation Hub / Stemfield Labs (stemfieldlabs.com) features STEM learning domains across Aerospace, Drones, Coding & AI, Machine Learning, Design Thinking, Astronomy, Rocketry, Woodworking, Pottery, and Entrepreneurship.",
		legalEntity: "Stemfield Innovation Hub (stemfieldlabs.com)",
		sourceUrl: "https://www.stemfieldlabs.com/",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		notes: "Thematic solution catalog entries align with these published capabilities pending commercial contract authorization for Stemfield Eduventures Private Limited."
	},
	{
		id: "prov-english-academy",
		claim: "Stemfield English Academy is documented as an English fluency and spoken/written academic communication initiative associated with the Stemfield ecosystem.",
		legalEntity: "Stemfield English Academy",
		sourceUrl: "https://stemfield.com/home",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "source_verified"
	},
	{
		id: "prov-illustrative-modules",
		claim: "Interactive Three.js & SVG educational modules in the Innovation Lab Showcase are original conceptual STEM demonstrations engineered specifically for this platform.",
		legalEntity: "Digital Concept Demonstration",
		sourceUrl: "https://www.stemfieldlabs.com/",
		verificationDate: "2026-12-02",
		verificationStatus: "source_verified",
		publicationApproval: "approved",
		mediaUsagePermission: "Original Three.js WebGL & SVG educational simulations; clearly distinguished from physical lab equipment."
	}
];
var DISTINCT_LEGAL_ENTITIES = [
	{
		name: "Stemfield Eduventures Private Limited",
		classification: "Corporate Venture Entity (Target Organization)",
		jurisdiction: "Jabalpur, Madhya Pradesh, India",
		identifier: "CIN: U85211MP2025PTC077921 (Incorporation lead July 2025)",
		note: "Corporate headquarters represented by this digital platform. Statutory office street address and dedicated corporate email await formal company confirmation."
	},
	{
		name: "Stemfield Group of Education",
		classification: "Associated Institutional Brand Umbrella (Est. 2009)",
		jurisdiction: "Jabalpur, Madhya Pradesh, India",
		identifier: "Founder & Chairperson: Mrs. Madhu Jaiswal · First School Est. 2010",
		note: "Historical educational group identity maintained distinctly from the 2025 private limited company incorporation."
	},
	{
		name: "Smt. Madhu Surendra Adarsh Shikshan Samiti",
		classification: "Registered Educational Society",
		jurisdiction: "Jabalpur, Madhya Pradesh, India",
		identifier: "Manages Baldeobagh Campus · CBSE Affiliation 1030708 / School Code 50672 (Vijay Nagar records)",
		note: "Independent registered society overseeing K-12 schooling operations; shared Stemfield branding does not constitute parent-subsidiary ownership."
	},
	{
		name: "Stemfield Skill Education Service LLC",
		classification: "International Distinct Entity",
		jurisdiction: "Dubai, United Arab Emirates",
		identifier: "1606 Silver Tower, Business Bay, Dubai · info@stemfield.net",
		note: "Independent UAE-registered entity published at stemfieldlabs.com; no assumed ownership or subsidiary control with the Indian corporate entity."
	}
];
// src/pages/public/AboutPage.tsx
var TIMELINE_MILESTONES = [
	{
		id: "group-2009",
		year: "2009 (Verified Origin Lead)",
		entity: "Stemfield Group of Education",
		title: "Founding Under Mrs. Madhu Jaiswal",
		detail: "Public educational heritage records identify 2009 group origins under Founder & Chairperson Mrs. Madhu Jaiswal. Maintained transparently as broader group background distinct from 2025 corporate incorporation."
	},
	{
		id: "school-2010",
		year: "2010 (Verified School Record)",
		entity: "Smt. Madhu Surendra Adarsh Shikshan Samiti",
		title: "First Campus Establishment — Baldeobagh",
		detail: "Established in 2010 on a 3-acre campus in Baldeobagh, Cherital Ward, Jabalpur (CBSE Bhopal Region up to Class XII), serving 1,500+ students under an independent educational society."
	},
	{
		id: "modernization-2020",
		year: "2020–Present (Verified Expansion)",
		entity: "Vijay Nagar Campus, Sports Academy & Innovation Hub",
		title: "CBSE 1030708, Aerobay Robotics Lab & Dubai STEM Presence",
		detail: "School modernization and STEM initiatives accelerated from 2020 under Mr. Parv Jaiswal and Mrs. Supriya Jaiswal—encompassing Vijay Nagar (CBSE 1030708, 8,000 sq. mtr., 54 classrooms), Sports Academy (9 disciplines), and Innovation Hub (10 STEM programs + Business Bay Dubai entity)."
	},
	{
		id: "corp-2025",
		year: "July 2025 (Registry Lead)",
		entity: "Stemfield Eduventures Private Limited",
		title: "Corporate Incorporation Lead (CIN U85211MP2025PTC077921)",
		detail: "MCA registry records identify Stemfield Eduventures Private Limited in Jabalpur, Madhya Pradesh, India, with reported directors Parv Surendrakumar Jaiswal and Supriya Parv Jaiswal. Dedicated corporate contact channels await formal verification."
	}
];
function AboutPage() {
	const { snapshot } = useAppData();
	const [selectedMilestoneId, setSelectedMilestoneId] = useState(TIMELINE_MILESTONES[3].id);
	const activeMilestone = TIMELINE_MILESTONES.find((m) => m.id === selectedMilestoneId) ?? TIMELINE_MILESTONES[0];
	const aerialCampus = snapshot.media.find((m) => m.id === "media-vijay-nagar-aerial");
	const parvPortrait = snapshot.media.find((m) => m.id === "media-leadership-parv-jaiswal");
	const supriyaPortrait = snapshot.media.find((m) => m.id === "media-leadership-supriya-jaiswal");
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("section", {
			className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ jsx(Breadcrumbs, {
						tone: "dark",
						items: [{
							label: "Home",
							href: "/"
						}, { label: "About" }]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "type-kicker text-[var(--sf-gold-on-dark)]",
						children: "Corporate Identity & Governance"
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
						children: "Stemfield Eduventures Private Limited"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl leading-relaxed",
						children: "Transparently separating MCA registry leads, 2009–2020 educational ecosystem heritage, and distinct legal entities across Jabalpur and Business Bay, Dubai."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "ivory",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-8",
				children: [/* @__PURE__ */ jsx(Alert, {
					variant: "info",
					title: "Factual Attribution Policy",
					children: /* @__PURE__ */ jsxs("p", { children: [
						"Corporate positioning labeled ",
						/* @__PURE__ */ jsx("strong", { children: "Proposed" }),
						" represents strategic identity for Stemfield Eduventures Private Limited. Public MCA registry leads (CIN",
						" ",
						/* @__PURE__ */ jsx("span", {
							className: "font-mono",
							children: "U85211MP2025PTC077921"
						}),
						") are presented alongside verified school, society, and Dubai entity disclosures without implying unverified parent–subsidiary ownership."
					] })
				}), /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6",
						children: [/* @__PURE__ */ jsxs(Card, { children: [
							/* @__PURE__ */ jsx(StatusIndicator, {
								tone: "info",
								label: "Proposed Corporate Mission"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-card mt-3 text-[var(--fg-primary)]",
								children: "Advance structured STEM and experiential learning infrastructure."
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
								children: "Support schools, institutional leaders, and faculty through coherent laboratory architecture, hands-on inquiry frameworks, and sustainable capability building."
							})
						] }), /* @__PURE__ */ jsxs(Card, { children: [
							/* @__PURE__ */ jsx(StatusIndicator, {
								tone: "info",
								label: "Proposed Corporate Vision"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-card mt-3 text-[var(--fg-primary)]",
								children: "Education beyond boundaries."
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-2 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
								children: "Unite foundational CBSE academic rigor with applied robotics, aerospace curiosity, athletic discipline, and articulate English communication."
							})
						] })]
					}), /* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-5 space-y-4",
						children: [/* @__PURE__ */ jsx(InstitutionLogo, {
							variant: "group",
							surface: "light"
						}), aerialCampus && /* @__PURE__ */ jsx(ResilientImage, {
							src: aerialCampus.path,
							webpSrc: aerialCampus.webpPath,
							alt: aerialCampus.altText,
							width: aerialCampus.width,
							height: aerialCampus.height,
							caption: aerialCampus.caption,
							aspectClass: "aspect-[16/10]"
						})]
					})]
				})]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "white",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-8",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "max-w-2xl space-y-2",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "type-kicker text-[var(--sf-green)]",
								children: "Chronology & Legal Distinction"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-section text-[var(--fg-primary)]",
								children: "Distinguishing 2009 Group Origins from 2025 Corporate Incorporation"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-[15px] text-[var(--fg-secondary)]",
								children: "Select any milestone using mouse or keyboard to examine verified institutional context."
							})
						]
					}),
					/* @__PURE__ */ jsx("div", {
						role: "tablist",
						"aria-label": "Organizational History Milestones",
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
						children: TIMELINE_MILESTONES.map((item) => {
							const selected = item.id === activeMilestone.id;
							return /* @__PURE__ */ jsxs("button", {
								role: "tab",
								"aria-selected": selected,
								type: "button",
								onClick: () => setSelectedMilestoneId(item.id),
								className: `text-left p-4 rounded-[var(--radius-control)] border transition-colors min-h-[44px] cursor-pointer ${selected ? "bg-[var(--sf-obsidian)] text-[var(--fg-on-dark)] border-[var(--sf-gold)]" : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"}`,
								children: [/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold opacity-80",
									children: item.year
								}), /* @__PURE__ */ jsx("p", {
									className: "mt-1 text-sm font-semibold",
									style: { fontFamily: "var(--font-display)" },
									children: item.title
								})]
							}, item.id);
						})
					}),
					/* @__PURE__ */ jsx(Card, {
						tone: "muted",
						className: "max-w-4xl",
						children: /* @__PURE__ */ jsxs("div", {
							role: "tabpanel",
							"aria-live": "polite",
							className: "space-y-2",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs font-semibold text-[var(--sf-green)]",
									children: [
										activeMilestone.year,
										" · ",
										activeMilestone.entity
									]
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "type-card text-[var(--fg-primary)]",
									children: activeMilestone.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-[var(--fg-secondary)] leading-relaxed",
									children: activeMilestone.detail
								})
							]
						})
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "ivory",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-8",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "max-w-3xl space-y-2",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Leadership & Governance Records"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Verified Leadership Portraits & Foundational Stewardship"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-[15px] text-[var(--fg-secondary)]",
							children: [
								"Portraits below are sourced directly from official Stemfield Labs visionary publications and paired with MCA director leads. Founder/Chairperson",
								" ",
								/* @__PURE__ */ jsx("strong", { children: "Mrs. Madhu Jaiswal" }),
								" (2009 origins) and Vijay Nagar Principal",
								" ",
								/* @__PURE__ */ jsx("strong", { children: "Mrs. Manmeet Kohli" }),
								" are recognized strictly from official public records without substituting unverified portraits."
							]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
					children: [
						parvPortrait && /* @__PURE__ */ jsxs(Card, {
							className: "p-5 space-y-4",
							children: [/* @__PURE__ */ jsx(ResilientImage, {
								src: parvPortrait.path,
								webpSrc: parvPortrait.webpPath,
								alt: parvPortrait.altText,
								width: parvPortrait.width,
								height: parvPortrait.height,
								aspectClass: "aspect-[4/4]"
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "text-xs font-semibold text-[var(--sf-green)]",
										children: "MCA Director Lead & STEM Visionary"
									}),
									/* @__PURE__ */ jsx("h3", {
										className: "type-card text-[var(--fg-primary)]",
										children: "Mr. Parv Surendrakumar Jaiswal"
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[var(--fg-secondary)] leading-relaxed",
										children: [
											"Reported Director of Stemfield Eduventures Private Limited and driver of school STEM modernization since 2020. Portrait attributed to",
											" ",
											/* @__PURE__ */ jsx("span", {
												className: "font-mono",
												children: "stemfieldlabs.com"
											}),
											"."
										]
									})
								]
							})]
						}),
						supriyaPortrait && /* @__PURE__ */ jsxs(Card, {
							className: "p-5 space-y-4",
							children: [/* @__PURE__ */ jsx(ResilientImage, {
								src: supriyaPortrait.path,
								webpSrc: supriyaPortrait.webpPath,
								alt: supriyaPortrait.altText,
								width: supriyaPortrait.width,
								height: supriyaPortrait.height,
								aspectClass: "aspect-[4/4]"
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "text-xs font-semibold text-[var(--sf-green)]",
										children: "MCA Director Lead & STEM Visionary"
									}),
									/* @__PURE__ */ jsx("h3", {
										className: "type-card text-[var(--fg-primary)]",
										children: "Mrs. Supriya Parv Jaiswal"
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[var(--fg-secondary)] leading-relaxed",
										children: [
											"Reported Director of Stemfield Eduventures Private Limited and academic/STEM modernization leader since 2020. Portrait attributed to",
											" ",
											/* @__PURE__ */ jsx("span", {
												className: "font-mono",
												children: "stemfieldlabs.com"
											}),
											"."
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ jsxs(Card, {
							tone: "muted",
							className: "p-5 flex flex-col justify-between gap-4",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ jsx(InstitutionLogo, {
										variant: "crest",
										surface: "light"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-xs font-semibold text-[var(--sf-green)]",
										children: "Founding Heritage & School Principals"
									}),
									/* @__PURE__ */ jsx("h3", {
										className: "type-card text-[var(--fg-primary)]",
										children: "Mrs. Madhu Jaiswal & Academic Heads"
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[var(--fg-secondary)] leading-relaxed",
										children: [
											/* @__PURE__ */ jsx("strong", { children: "Mrs. Madhu Jaiswal" }),
											" is recorded as Founder & Chairperson of Stemfield Group of Education (2009 origins).",
											" ",
											/* @__PURE__ */ jsx("strong", { children: "Mrs. Manmeet Kohli" }),
											" serves as Principal at Stemfield International School — Vijay Nagar (CBSE 1030708). Portraits are withheld where direct official portrait approvals are not staged locally."
										]
									})
								]
							}), /* @__PURE__ */ jsx("p", {
								className: "text-[11px] font-mono text-[var(--fg-muted)]",
								children: "Source: stemfield.com · stemfieldlabs.com · MCA Leads"
							})]
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "white",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "max-w-2xl space-y-2",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Corporate Structure Integrity"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Legally Distinct Entities & Registry Leads"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[15px] text-[var(--fg-secondary)]",
							children: "Shared Stemfield branding across schools, societies, and international entities does not imply parent–subsidiary ownership without verified legal documentation."
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-6",
					children: DISTINCT_LEGAL_ENTITIES.map((ent) => /* @__PURE__ */ jsxs(Card, {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[var(--fg-muted)]",
								children: ent.classification
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "type-card text-[var(--fg-primary)]",
								children: ent.name
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs font-mono text-[var(--sf-green)]",
								children: ent.identifier
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[var(--fg-muted)]",
								children: ["Jurisdiction: ", ent.jurisdiction]
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-secondary)] pt-1 leading-relaxed",
								children: ent.note
							})
						]
					}, ent.name))
				})]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "sage",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-6",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					className: "type-section text-[var(--fg-primary)]",
					children: "Institutional Enquiries"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-[var(--fg-secondary)]",
					children: "Explore ecosystem initiatives or initiate a formal partnership dialogue."
				})] }), /* @__PURE__ */ jsx(LinkButton, {
					to: "/partnerships",
					size: "lg",
					children: "Partner with us"
				})]
			})
		})
	] });
}
// src/pages/public/NotFoundPage.tsx
function NotFoundPage() {
	const [quickQuery, setQuickQuery] = useState("");
	return /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsx(Container, { children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-2xl mx-auto py-8 lg:py-16 space-y-6",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-green)]",
					children: "HTTP 404 · Page Not Found"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-primary)]",
					children: "The requested record or page could not be found."
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-[var(--fg-secondary)] leading-relaxed",
					children: "The route or identifier may have been archived, renamed, or does not exist in our published directory. You can return to the corporate overview or search published resources below."
				}),
				/* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs("form", {
					action: "/search",
					method: "get",
					className: "flex flex-col sm:flex-row gap-3",
					role: "search",
					"aria-label": "Search site from 404 page",
					children: [
						/* @__PURE__ */ jsx("label", {
							htmlFor: "notfound-search",
							className: "sr-only",
							children: "Search Stemfield Eduventures"
						}),
						/* @__PURE__ */ jsx("input", {
							id: "notfound-search",
							name: "q",
							type: "search",
							value: quickQuery,
							onChange: (e) => setQuickQuery(e.target.value),
							placeholder: "Search solutions, institutions, insights...",
							className: "min-h-[44px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm"
						}),
						/* @__PURE__ */ jsxs(Button, {
							type: "submit",
							children: [/* @__PURE__ */ jsx(Search, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Search" })]
						})
					]
				}) }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-3 pt-2",
					children: [
						/* @__PURE__ */ jsxs(LinkButton, {
							to: "/",
							variant: "primary",
							children: [/* @__PURE__ */ jsx(Home, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Return Home" })]
						}),
						/* @__PURE__ */ jsxs(LinkButton, {
							to: "/ecosystem",
							variant: "secondary",
							children: [/* @__PURE__ */ jsx("span", { children: "Explore Ecosystem" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})]
						}),
						/* @__PURE__ */ jsx(Link, {
							to: "/contact",
							className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 px-2 py-2",
							children: "Contact Corporate Desk"
						})
					]
				})
			]
		}) })
	});
}
// src/pages/public/EcosystemPages.tsx
function resolveInstitutionLogoVariant(slug) {
	if (slug.includes("sports")) return "sports";
	if (slug.includes("innovation")) return "labs";
	if (slug.includes("school")) return "school";
	return "crest";
}
function EcosystemPage() {
	const { snapshot } = useAppData();
	const [searchParams, setSearchParams] = useSearchParams();
	const category = searchParams.get("category") || "all";
	const query = searchParams.get("q") || "";
	const categories = useMemo(() => {
		const set = new Set(snapshot.institutions.map((i) => i.category));
		return ["all", ...Array.from(set)];
	}, [snapshot.institutions]);
	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return snapshot.institutions.filter((inst) => {
			const catMatch = category === "all" || inst.category === category;
			const textMatch = !q || inst.name.toLowerCase().includes(q) || inst.summary.toLowerCase().includes(q) || inst.focusAreas.some((f) => f.toLowerCase().includes(q));
			return catMatch && textMatch;
		});
	}, [
		snapshot.institutions,
		category,
		query
	]);
	const updateFilter = (nextCat, nextQ) => {
		const params = new URLSearchParams();
		if (nextCat !== "all") params.set("category", nextCat);
		if (nextQ.trim()) params.set("q", nextQ);
		setSearchParams(params, { replace: true });
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Ecosystem" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Educational Ecosystem"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "Institutions & Associated Initiatives"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Explore the interactive constellation and verified institutional directory across CBSE schooling, sports, STEM innovation, and communication."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-10",
			children: [
				/* @__PURE__ */ jsx(EcosystemNetwork3D, { institutions: snapshot.institutions }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]",
					children: [/* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap gap-2",
						role: "group",
						"aria-label": "Ecosystem categories",
						children: categories.map((cat) => {
							const active = cat === category;
							return /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-pressed": active,
								onClick: () => updateFilter(cat, query),
								className: `min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[var(--sf-green)] text-white" : "bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]"}`,
								children: cat === "all" ? "All Categories" : cat
							}, cat);
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "relative w-full lg:w-72",
						children: [
							/* @__PURE__ */ jsx("label", {
								htmlFor: "eco-search",
								className: "sr-only",
								children: "Filter ecosystem initiatives"
							}),
							/* @__PURE__ */ jsx(Search, {
								className: "w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-3.5",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx("input", {
								id: "eco-search",
								type: "search",
								value: query,
								onChange: (e) => updateFilter(category, e.target.value),
								placeholder: "Filter directory...",
								className: "min-h-[44px] w-full pl-10 pr-4 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm"
							})
						]
					})]
				}),
				filtered.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "No matching ecosystem initiatives",
					description: "Try clearing your search term or switching back to all categories.",
					action: /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => updateFilter("all", ""),
						className: "min-h-[44px] px-5 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold cursor-pointer",
						children: "Reset Filters"
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
					children: filtered.map((inst) => {
						const photo = snapshot.media.find((m) => m.id === inst.mediaId);
						return /* @__PURE__ */ jsxs(Card, {
							className: "flex flex-col justify-between gap-5 sf-card-lift",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [photo && /* @__PURE__ */ jsx(ResilientImage, {
									src: photo.path,
									webpSrc: photo.webpPath,
									alt: photo.altText,
									width: photo.width,
									height: photo.height,
									aspectClass: "aspect-[16/10]",
									zoomOnHover: true
								}), /* @__PURE__ */ jsxs("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ jsxs("p", {
											className: "text-xs font-semibold text-[var(--sf-green)]",
											children: [
												inst.category,
												" · ",
												inst.locationLabel
											]
										}),
										/* @__PURE__ */ jsx("h2", {
											className: "type-card text-[var(--fg-primary)]",
											children: inst.name
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
											children: inst.summary
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[var(--fg-muted)]",
											children: inst.legalEntity
										})
									]
								})]
							}), /* @__PURE__ */ jsxs("div", {
								className: "pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsxs(Link, {
									to: `/ecosystem/${inst.slug}`,
									className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
									children: [/* @__PURE__ */ jsx("span", { children: "View Profile" }), /* @__PURE__ */ jsx(ArrowRight, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})]
								}), inst.externalUrl && /* @__PURE__ */ jsxs("a", {
									href: inst.externalUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)] inline-flex items-center gap-1",
									children: [/* @__PURE__ */ jsx("span", { children: "Official Portal" }), /* @__PURE__ */ jsx(ExternalLink, {
										className: "w-3 h-3",
										"aria-hidden": "true"
									})]
								})]
							})]
						}, inst.id);
					})
				})
			]
		})
	})] });
}
function EcosystemDetailPage() {
	const { slug } = useParams();
	const { snapshot } = useAppData();
	const inst = snapshot.institutions.find((i) => i.slug === slug);
	if (!inst) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const asset = snapshot.media.find((m) => m.id === inst.mediaId);
	const branchGallery = snapshot.media.filter((m) => m.id !== inst.mediaId && (inst.slug.includes("vijay-nagar") && m.branchTag === "Vijay Nagar" || inst.slug.includes("baldeobagh") && m.branchTag === "Baldeobagh" || inst.slug.includes("sports") && m.branchTag === "Sports Academy" || inst.slug.includes("innovation") && m.branchTag === "Innovation Hub"));
	const provenanceItems = PROVENANCE_MANIFEST.filter((p) => inst.provenanceIds.includes(p.id));
	const relatedSolutions = snapshot.solutions.filter((s) => s.associatedInitiatives.some((initName) => initName.toLowerCase().includes(inst.name.split("—")[0].trim().toLowerCase())));
	const logoVariant = resolveInstitutionLogoVariant(inst.slug);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [
						{
							label: "Home",
							href: "/"
						},
						{
							label: "Ecosystem",
							href: "/ecosystem"
						},
						{ label: inst.name }
					]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "pt-1",
					children: /* @__PURE__ */ jsx(InstitutionLogo, {
						variant: logoVariant,
						surface: "dark"
					})
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: [
						inst.category,
						" · ",
						inst.locationLabel
					]
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-4xl",
					children: inst.name
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: inst.summary
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-8 space-y-6",
				children: [
					/* @__PURE__ */ jsx(Alert, {
						variant: "info",
						title: "Entity & Admissions Attribution",
						children: /* @__PURE__ */ jsx("p", { children: inst.relationshipNote })
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Overview"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-[var(--fg-secondary)] leading-relaxed max-w-prose",
							children: inst.overview
						})]
					}),
					asset && /* @__PURE__ */ jsx(ResilientImage, {
						src: asset.path,
						webpSrc: asset.webpPath,
						alt: asset.altText,
						width: asset.width,
						height: asset.height,
						caption: `${asset.title} — ${asset.caption}`,
						className: "max-w-2xl"
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Observed Focus Areas"
						}), /* @__PURE__ */ jsx("ul", {
							className: "list-disc pl-5 space-y-1.5 text-[var(--fg-secondary)]",
							children: inst.focusAreas.map((area) => /* @__PURE__ */ jsx("li", { children: area }, area))
						})]
					}),
					inst.verifiedDetails?.highlights && inst.verifiedDetails.highlights.length > 0 && /* @__PURE__ */ jsxs(Card, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsx("h3", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Verified Public Institutional Facts"
							}),
							/* @__PURE__ */ jsx("ul", {
								className: "list-disc pl-5 space-y-1.5 text-sm text-[var(--fg-secondary)]",
								children: inst.verifiedDetails.highlights.map((hl) => /* @__PURE__ */ jsx("li", { children: hl }, hl))
							}),
							inst.verifiedDetails.facultySummary && /* @__PURE__ */ jsx("p", {
								className: "text-xs font-medium text-[var(--sf-green)] pt-2 border-t border-[var(--border-hairline)]",
								children: inst.verifiedDetails.facultySummary
							})
						]
					}),
					branchGallery.length > 0 && /* @__PURE__ */ jsxs("div", {
						className: "space-y-3 pt-2",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Additional Verified Photographs"
						}), /* @__PURE__ */ jsx("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: branchGallery.slice(0, 4).map((m) => /* @__PURE__ */ jsx(ResilientImage, {
								src: m.path,
								webpSrc: m.webpPath,
								alt: m.altText,
								width: m.width,
								height: m.height,
								caption: m.title,
								aspectClass: "aspect-[16/10]",
								zoomOnHover: true
							}, m.id))
						})]
					}),
					provenanceItems.length > 0 && /* @__PURE__ */ jsxs(Card, {
						tone: "muted",
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "text-sm font-semibold text-[var(--fg-primary)]",
							children: "Source Provenance Manifest"
						}), provenanceItems.map((prov) => /* @__PURE__ */ jsxs("div", {
							className: "text-xs text-[var(--fg-secondary)] space-y-1",
							children: [/* @__PURE__ */ jsx("p", { children: prov.claim }), /* @__PURE__ */ jsxs("p", {
								className: "text-[var(--fg-muted)]",
								children: [
									"Source: ",
									prov.sourceUrl,
									" · Status: ",
									prov.verificationStatus,
									" · Verified:",
									" ",
									prov.verificationDate
								]
							})]
						}, prov.id))]
					})
				]
			}), /* @__PURE__ */ jsxs("aside", {
				className: "lg:col-span-4 space-y-6",
				children: [
					inst.verifiedDetails && (inst.verifiedDetails.address || inst.verifiedDetails.phones?.length || inst.verifiedDetails.email || inst.verifiedDetails.affiliationCode) && /* @__PURE__ */ jsxs(Card, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Published Institutional Details"
							}),
							inst.verifiedDetails.affiliationCode && /* @__PURE__ */ jsx("p", {
								className: "text-xs font-mono font-semibold text-[var(--sf-green)]",
								children: inst.verifiedDetails.affiliationCode
							}),
							inst.verifiedDetails.address && /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2.5 text-sm text-[var(--fg-secondary)]",
								children: [/* @__PURE__ */ jsx(MapPin, {
									className: "w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: inst.verifiedDetails.address })]
							}),
							inst.verifiedDetails.phones && inst.verifiedDetails.phones.length > 0 && /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2.5 text-sm text-[var(--fg-secondary)]",
								children: [/* @__PURE__ */ jsx(Phone, {
									className: "w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("div", {
									className: "flex flex-wrap gap-x-2 gap-y-1",
									children: inst.verifiedDetails.phones.map((ph) => /* @__PURE__ */ jsx("a", {
										href: `tel:${ph.replace(/[^+\d]/g, "")}`,
										className: "hover:underline text-[var(--fg-primary)] font-medium",
										children: ph
									}, ph))
								})]
							}),
							inst.verifiedDetails.email && /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2.5 text-sm text-[var(--fg-secondary)]",
								children: [/* @__PURE__ */ jsx(Mail, {
									className: "w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("a", {
									href: `mailto:${inst.verifiedDetails.email}`,
									className: "hover:underline text-[var(--sf-green)] font-medium break-all",
									children: inst.verifiedDetails.email
								})]
							})
						]
					}),
					/* @__PURE__ */ jsxs(Card, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "External & Corporate Links"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-secondary)]",
								children: "School-specific admissions and direct parent enquiries are handled exclusively on each institution’s dedicated web portal."
							}),
							inst.externalUrl && /* @__PURE__ */ jsxs("a", {
								href: inst.externalUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold px-4",
								children: [/* @__PURE__ */ jsxs("span", { children: ["Visit ", inst.sourceLabel.split(" ")[0]] }), /* @__PURE__ */ jsx(ExternalLink, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})]
							}),
							/* @__PURE__ */ jsx(LinkButton, {
								to: "/partnerships",
								variant: "secondary",
								className: "w-full",
								children: "Corporate Partnership Enquiry"
							})
						]
					}),
					relatedSolutions.length > 0 && /* @__PURE__ */ jsxs(Card, {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "text-base font-semibold text-[var(--fg-primary)]",
							children: "Related Solution Themes"
						}), /* @__PURE__ */ jsx("ul", {
							className: "space-y-2 text-sm",
							children: relatedSolutions.map((sol) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: `/solutions/${sol.slug}`,
								className: "text-[var(--sf-green)] hover:underline underline-offset-4",
								children: sol.title
							}) }, sol.id))
						})]
					})
				]
			})]
		})
	})] });
}
// src/pages/public/SolutionsPages.tsx
function SolutionsPage() {
	const { snapshot } = useAppData();
	const [searchParams, setSearchParams] = useSearchParams();
	const activeCategory = searchParams.get("category") || "all";
	const categories = useMemo(() => {
		const set = new Set(snapshot.solutions.map((s) => s.category));
		return ["all", ...Array.from(set)];
	}, [snapshot.solutions]);
	const filtered = useMemo(() => {
		if (activeCategory === "all") return snapshot.solutions;
		return snapshot.solutions.filter((s) => s.category === activeCategory);
	}, [snapshot.solutions, activeCategory]);
	const setCat = (cat) => {
		const params = new URLSearchParams();
		if (cat !== "all") params.set("category", cat);
		setSearchParams(params, { replace: true });
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Solutions" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Educational Solutions Catalog"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "STEM, Curriculum & Institutional Learning Frameworks"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Structured educational solution categories synthesized from Stemfield Innovation Hub and verified Jabalpur school laboratory practices. No unverified pricing or guaranteed outcome claims are made."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-8",
			children: [/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-2 pb-6 border-b border-[var(--border-hairline)]",
				role: "group",
				"aria-label": "Solution categories",
				children: categories.map((cat) => {
					const active = cat === activeCategory;
					return /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-pressed": active,
						onClick: () => setCat(cat),
						className: `min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[var(--sf-green)] text-white" : "bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]"}`,
						children: cat === "all" ? "All Solutions" : cat
					}, cat);
				})
			}), filtered.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "No solutions in this category",
				description: "Select another category to view available educational solution frameworks.",
				action: /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setCat("all"),
					className: "min-h-[44px] px-5 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold cursor-pointer",
					children: "Show All Solutions"
				})
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: filtered.map((sol) => {
					const photo = snapshot.media.find((m) => m.id === sol.mediaId);
					return /* @__PURE__ */ jsxs(Card, {
						className: "flex flex-col justify-between gap-5 sf-card-lift",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [photo && /* @__PURE__ */ jsx(ResilientImage, {
								src: photo.path,
								webpSrc: photo.webpPath,
								alt: photo.altText,
								width: photo.width,
								height: photo.height,
								aspectClass: "aspect-[16/10]",
								zoomOnHover: true
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "text-xs font-semibold text-[var(--sf-green)]",
										children: sol.category
									}),
									/* @__PURE__ */ jsx("h2", {
										className: "type-card text-[var(--fg-primary)]",
										children: sol.title
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
										children: sol.summary
									})
								]
							})]
						}), /* @__PURE__ */ jsx("div", {
							className: "pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between",
							children: /* @__PURE__ */ jsxs(Link, {
								to: `/solutions/${sol.slug}`,
								className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
								children: [/* @__PURE__ */ jsx("span", { children: "View Specification" }), /* @__PURE__ */ jsx(ArrowRight, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})]
							})
						})]
					}, sol.id);
				})
			})]
		})
	})] });
}
function SolutionDetailPage() {
	const { slug } = useParams();
	const { snapshot } = useAppData();
	const sol = snapshot.solutions.find((s) => s.slug === slug);
	if (!sol) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const asset = snapshot.media.find((m) => m.id === sol.mediaId);
	const related = snapshot.solutions.filter((s) => sol.relatedSlugs.includes(s.slug));
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [
						{
							label: "Home",
							href: "/"
						},
						{
							label: "Solutions",
							href: "/solutions"
						},
						{ label: sol.title }
					]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: sol.category
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-4xl",
					children: sol.title
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: sol.summary
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-8 space-y-8",
				children: [
					/* @__PURE__ */ jsx(Alert, {
						variant: "info",
						title: "Commercial & Provenance Note",
						children: /* @__PURE__ */ jsx("p", { children: sol.attributionNote })
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Overview"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-[var(--fg-secondary)] leading-relaxed max-w-prose",
							children: sol.overview
						})]
					}),
					asset && /* @__PURE__ */ jsx(ResilientImage, {
						src: asset.path,
						webpSrc: asset.webpPath,
						alt: asset.altText,
						width: asset.width,
						height: asset.height,
						caption: `${asset.title} — ${asset.caption}`,
						className: "max-w-2xl"
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-6",
						children: [/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx("h3", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Educational Objectives"
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-3 list-disc pl-5 space-y-2 text-sm text-[var(--fg-secondary)]",
							children: sol.educationalObjectives.map((obj) => /* @__PURE__ */ jsx("li", { children: obj }, obj))
						})] }), /* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsx("h3", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Implementation Approaches"
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-3 list-disc pl-5 space-y-2 text-sm text-[var(--fg-secondary)]",
							children: sol.implementationApproaches.map((imp) => /* @__PURE__ */ jsx("li", { children: imp }, imp))
						})] })]
					}),
					/* @__PURE__ */ jsxs(Card, {
						tone: "muted",
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsx("h3", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Intended Audiences & Initiatives"
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-[var(--fg-secondary)]",
								children: [
									/* @__PURE__ */ jsx("strong", { children: "Audiences:" }),
									" ",
									sol.intendedAudiences.join(" · ")
								]
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-[var(--fg-secondary)]",
								children: [
									/* @__PURE__ */ jsx("strong", { children: "Associated Initiatives:" }),
									" ",
									sol.associatedInitiatives.join(" · ")
								]
							})
						]
					})
				]
			}), /* @__PURE__ */ jsxs("aside", {
				className: "lg:col-span-4 space-y-6",
				children: [/* @__PURE__ */ jsxs(Card, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Institutional Enquiry"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)]",
							children: "Discuss how this framework can be adapted to your school or organization."
						}),
						/* @__PURE__ */ jsxs(LinkButton, {
							to: `/partnerships?solution=${encodeURIComponent(sol.title)}`,
							className: "w-full",
							children: ["Enquire About ", sol.category]
						})
					]
				}), related.length > 0 && /* @__PURE__ */ jsxs(Card, {
					className: "space-y-3",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-semibold text-[var(--fg-primary)]",
						children: "Related Solutions"
					}), /* @__PURE__ */ jsx("ul", {
						className: "space-y-2 text-sm",
						children: related.map((rel) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
							to: `/solutions/${rel.slug}`,
							className: "text-[var(--sf-green)] hover:underline underline-offset-4",
							children: rel.title
						}) }, rel.id))
					})]
				})]
			})]
		})
	})] });
}
// src/pages/public/InnovationPages.tsx
function InnovationPage() {
	const { snapshot } = useAppData();
	const [searchParams, setSearchParams] = useSearchParams();
	const category = searchParams.get("category") || "all";
	const categories = useMemo(() => {
		const set = new Set(snapshot.projects.map((p) => p.category));
		return ["all", ...Array.from(set)];
	}, [snapshot.projects]);
	const filtered = useMemo(() => {
		return snapshot.projects.filter((p) => category === "all" || p.category === category);
	}, [snapshot.projects, category]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Innovation" }]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "pt-1",
					children: /* @__PURE__ */ jsx(InstitutionLogo, {
						variant: "labs",
						surface: "dark"
					})
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "STEM Innovation Showcase & Verified Campus Archive"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "Interactive 3D Engineering Modules & Authentic Laboratory Media"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Keyboard-accessible 3D & SVG demonstrations across robotics, aerodynamics, circuit logic, AI perception, and orbital mathematics—paired with our verified institutional photo archive."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-12",
			children: [
				/* @__PURE__ */ jsx(Alert, {
					variant: "info",
					title: "Interactive 3D Models vs Verified Photography",
					children: /* @__PURE__ */ jsx("p", { children: "The five interactive 3D and SVG laboratory simulations are original conceptual learning demonstrations. All photographs in the media gallery below are verified institutional images attributed directly to official Stemfield portals." })
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2 pb-6 border-b border-[var(--border-hairline)]",
					role: "group",
					"aria-label": "Innovation discipline filter",
					children: categories.map((cat) => {
						const active = cat === category;
						return /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => {
								const next = new URLSearchParams();
								if (cat !== "all") next.set("category", cat);
								setSearchParams(next, { replace: true });
							},
							className: `min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[var(--sf-green)] text-white" : "bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]"}`,
							children: cat === "all" ? "All Disciplines" : cat
						}, cat);
					})
				}),
				filtered.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "No matching STEM modules",
					description: "Reset the discipline filter to view all five interactive concept modules."
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
					children: filtered.map((proj, idx) => {
						const thumb = proj.galleryMediaIds.map((id) => snapshot.media.find((m) => m.id === id)).find((m) => Boolean(m));
						return /* @__PURE__ */ jsxs(Card, {
							className: "flex flex-col justify-between gap-5 sf-card-lift",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [thumb && /* @__PURE__ */ jsx(ResilientImage, {
									src: thumb.path,
									webpSrc: thumb.webpPath,
									alt: thumb.altText,
									width: thumb.width,
									height: thumb.height,
									aspectClass: "aspect-[16/10]",
									zoomOnHover: true
								}), /* @__PURE__ */ jsxs("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ jsxs("p", {
											className: "text-xs font-semibold text-[var(--sf-green)] tabular-nums",
											children: [
												"0",
												idx + 1,
												". ",
												proj.category,
												" · Interactive 3D & SVG Lab"
											]
										}),
										/* @__PURE__ */ jsx("h2", {
											className: "type-card text-[var(--fg-primary)]",
											children: proj.title
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
											children: proj.summary
										})
									]
								})]
							}), /* @__PURE__ */ jsxs("div", {
								className: "pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsxs(Link, {
									to: `/innovation/${proj.slug}`,
									className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
									children: [/* @__PURE__ */ jsx("span", { children: "Launch Interactive Lab" }), /* @__PURE__ */ jsx(ArrowRight, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})]
								}), /* @__PURE__ */ jsx(Cpu, {
									className: "w-4 h-4 text-[var(--fg-muted)]",
									"aria-hidden": "true"
								})]
							})]
						}, proj.id);
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "pt-10 border-t border-[var(--border-hairline)] space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "space-y-2 max-w-3xl",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "type-kicker text-[var(--sf-green)]",
								children: "Complete Campus & Facility Media Gallery"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-section text-[var(--fg-primary)]",
								children: "Verified School Campuses, Robotics Skill Labs, Sports & Dubai Hub"
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-[var(--fg-secondary)]",
								children: [
									"Browse all ",
									snapshot.media.length,
									" authenticated photographs stored locally with WebP optimization, branch tags, and source attribution. Click any card to inspect full resolution and licensing metadata."
								]
							})
						]
					}), /* @__PURE__ */ jsx(MediaGallery, {
						assets: snapshot.media,
						enableFilters: true,
						columns: 3
					})]
				})
			]
		})
	})] });
}
function InnovationDetailPage() {
	const { slug } = useParams();
	const { snapshot } = useAppData();
	const project = snapshot.projects.find((p) => p.slug === slug);
	if (!project) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const galleryAssets = snapshot.media.filter((m) => project.galleryMediaIds.includes(m.id));
	const relatedSolutions = snapshot.solutions.filter((s) => project.relatedSlugs.includes(s.slug));
	const provenanceItems = PROVENANCE_MANIFEST.filter((p) => project.provenanceIds.includes(p.id));
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [
						{
							label: "Home",
							href: "/"
						},
						{
							label: "Innovation",
							href: "/innovation"
						},
						{ label: project.title }
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: [project.category, " · Illustrative 3D Learning Module"]
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-4xl",
					children: project.title
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: project.summary
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-10",
			children: [project.moduleKey && /* @__PURE__ */ jsx(StemInteractiveModule, { moduleKey: project.moduleKey }), /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-8 space-y-6",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-section text-[var(--fg-primary)]",
								children: "Technical & Pedagogical Architecture"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-[var(--fg-secondary)] leading-relaxed max-w-prose",
								children: project.technicalExplanation
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Core Learning Outcomes"
							}), /* @__PURE__ */ jsx("ul", {
								className: "list-disc pl-5 space-y-2 text-[var(--fg-secondary)]",
								children: project.learningOutcomes.map((item) => /* @__PURE__ */ jsx("li", {
									className: "leading-relaxed",
									children: item
								}, item))
							})]
						}),
						galleryAssets.length > 0 && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4 pt-4",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Associated Verified Laboratory Photography"
							}), /* @__PURE__ */ jsx(MediaGallery, {
								assets: galleryAssets,
								columns: 2
							})]
						}),
						provenanceItems.length > 0 && /* @__PURE__ */ jsxs(Card, {
							tone: "muted",
							className: "space-y-3",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-sm font-semibold text-[var(--fg-primary)]",
								children: "Source Provenance Manifest"
							}), provenanceItems.map((prov) => /* @__PURE__ */ jsxs("div", {
								className: "text-xs text-[var(--fg-secondary)] space-y-1",
								children: [/* @__PURE__ */ jsx("p", { children: prov.claim }), /* @__PURE__ */ jsxs("p", {
									className: "text-[var(--fg-muted)]",
									children: [
										"Source: ",
										prov.sourceUrl,
										" · Status: ",
										prov.verificationStatus
									]
								})]
							}, prov.id))]
						})
					]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "lg:col-span-4 space-y-6",
					children: [/* @__PURE__ */ jsxs(Card, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Institutional Implementation"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-secondary)]",
								children: "Interested in structured lab design or educator training around this discipline? Initiate an institutional enquiry."
							}),
							/* @__PURE__ */ jsx(LinkButton, {
								to: "/partnerships",
								className: "w-full",
								children: "Discuss Institutional Deployment"
							}),
							/* @__PURE__ */ jsx(LinkButton, {
								to: "/innovation",
								variant: "secondary",
								className: "w-full",
								children: "All Interactive Modules"
							})
						]
					}), relatedSolutions.length > 0 && /* @__PURE__ */ jsxs(Card, {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "text-base font-semibold text-[var(--fg-primary)]",
							children: "Related Solution Frameworks"
						}), /* @__PURE__ */ jsx("ul", {
							className: "space-y-2 text-sm",
							children: relatedSolutions.map((sol) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: `/solutions/${sol.slug}`,
								className: "text-[var(--sf-green)] hover:underline underline-offset-4",
								children: sol.title
							}) }, sol.id))
						})]
					})]
				})]
			})]
		})
	})] });
}
// src/features/forms/EnquiryForm.tsx
function EnquiryForm({ defaultCategory = "Institutional Partnership", defaultSolution = "" }) {
	const { snapshot } = useAppData();
	const liveEnabled = snapshot.settings.liveFormsEnabled;
	const isProdApproved = snapshot.settings.companyApprovalMode === "approved_production";
	const [demoMode, setDemoMode] = useState(!liveEnabled);
	const [contactName, setContactName] = useState("");
	const [organization, setOrganization] = useState("");
	const [professionalRole, setProfessionalRole] = useState("");
	const [email, setEmail] = useState("");
	const [telephone, setTelephone] = useState("");
	const [category, setCategory] = useState(defaultCategory);
	const [relatedSolution, setRelatedSolution] = useState(defaultSolution);
	const [message, setMessage] = useState("");
	const [privacyAck, setPrivacyAck] = useState(false);
	const [idempotencyKey, setIdempotencyKey] = useState(() => typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `enq-${Date.now()}-${Math.random().toString(16).slice(2)}`);
	const [submitting, setSubmitting] = useState(false);
	const [errorMsg, setErrorMsg] = useState(null);
	const [receipt, setReceipt] = useState(null);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setErrorMsg(null);
		if (contactName.trim().length < 2) {
			setErrorMsg("Please enter your full name (minimum 2 characters).");
			return;
		}
		if (organization.trim().length < 2) {
			setErrorMsg("Please enter your organization or school name.");
			return;
		}
		if (message.trim().length < 20) {
			setErrorMsg("Please provide at least 20 characters describing your enquiry.");
			return;
		}
		if (!privacyAck) {
			setErrorMsg("Please acknowledge the provisional privacy notice before submitting.");
			return;
		}
		setSubmitting(true);
		try {
			const res = await apiRequest("/api/enquiries", {
				method: "POST",
				body: JSON.stringify({
					contactName,
					organization,
					professionalRole,
					email,
					telephone,
					category,
					relatedSolution,
					message,
					privacyAcknowledged: true,
					demoMode,
					idempotencyKey
				})
			});
			if (!res.ok) setErrorMsg(res.error.message);
			else setReceipt(res.data);
		} catch {
			setErrorMsg("Network failure while transmitting enquiry. Please retry safely.");
		} finally {
			setSubmitting(false);
		}
	};
	const resetForm = () => {
		setContactName("");
		setOrganization("");
		setProfessionalRole("");
		setEmail("");
		setTelephone("");
		setMessage("");
		setPrivacyAck(false);
		setReceipt(null);
		setErrorMsg(null);
		setIdempotencyKey(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `enq-${Date.now()}-${Math.random().toString(16).slice(2)}`);
	};
	if (receipt) return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsxs(Alert, {
			variant: "success",
			title: "Enquiry Recorded",
			children: [/* @__PURE__ */ jsxs("p", { children: [
				"Reference Number:",
				" ",
				/* @__PURE__ */ jsx("strong", {
					className: "font-mono tabular-nums",
					children: receipt.referenceCode
				})
			] }), /* @__PURE__ */ jsx("p", {
				className: "mt-1",
				children: receipt.isDemoSubmission ? "Recorded in isolated Synthetic Demonstration storage only. No real corporate dispatch occurred." : "Your institutional enquiry has been recorded for administrative review."
			})]
		}), /* @__PURE__ */ jsx(Button, {
			variant: "secondary",
			onClick: resetForm,
			children: "Submit Another Enquiry"
		})]
	});
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "space-y-5",
		children: [
			!liveEnabled && /* @__PURE__ */ jsx(Alert, {
				variant: "warning",
				title: "Live Personal-Data Collection Disabled",
				children: /* @__PURE__ */ jsxs("p", { children: [
					"Official live enquiry collection is disabled pending company authorization, approved privacy policies, and bot protection configuration.",
					" ",
					!isProdApproved && "You can switch to Synthetic Demonstration Mode below to test validation and receipt generation with fictional test data."
				] })
			}),
			!isProdApproved && /* @__PURE__ */ jsxs("div", {
				className: "rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
					className: "text-sm font-semibold text-[var(--fg-primary)]",
					children: ["Submission Mode: ", demoMode ? "Synthetic Demonstration Mode" : "Live Submission Mode"]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs text-[var(--fg-muted)]",
					children: demoMode ? "Isolated preview storage. Do not enter sensitive personal data." : "Requires LIVE_FORMS_ENABLED=true and approved privacy governance."
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex gap-2 shrink-0",
					children: [/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: demoMode ? "primary" : "secondary",
						onClick: () => setDemoMode(true),
						children: "Demo Mode"
					}), /* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: !demoMode ? "primary" : "secondary",
						onClick: () => setDemoMode(false),
						children: "Live Mode"
					})]
				})]
			}),
			errorMsg && /* @__PURE__ */ jsx(Alert, {
				variant: "danger",
				title: "Submission Error",
				children: /* @__PURE__ */ jsx("p", { children: errorMsg })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ jsx(InputField, {
					id: "enq-name",
					label: "Contact Name",
					required: true,
					value: contactName,
					onChange: (e) => setContactName(e.target.value),
					placeholder: demoMode ? "Sample Coordinator" : "Full name"
				}), /* @__PURE__ */ jsx(InputField, {
					id: "enq-org",
					label: "Institution / Organization",
					required: true,
					value: organization,
					onChange: (e) => setOrganization(e.target.value),
					placeholder: demoMode ? "Example Academy" : "Organization name"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ jsx(InputField, {
					id: "enq-role",
					label: "Professional Role",
					required: true,
					value: professionalRole,
					onChange: (e) => setProfessionalRole(e.target.value),
					placeholder: "Principal, Trustee, Academic Lead"
				}), /* @__PURE__ */ jsx(InputField, {
					id: "enq-email",
					type: "email",
					label: "Email Address",
					required: true,
					value: email,
					onChange: (e) => setEmail(e.target.value),
					placeholder: demoMode ? "demo@example.invalid" : "name@institution.org"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ jsx(InputField, {
					id: "enq-phone",
					type: "tel",
					label: "Telephone (Optional)",
					value: telephone,
					onChange: (e) => setTelephone(e.target.value),
					placeholder: "Optional contact number"
				}), /* @__PURE__ */ jsx(SelectField, {
					id: "enq-category",
					label: "Enquiry Category",
					required: true,
					value: category,
					onChange: (e) => setCategory(e.target.value),
					options: [
						{
							value: "Institutional Partnership",
							label: "Institutional Partnership"
						},
						{
							value: "STEM Laboratory Solutions",
							label: "STEM Laboratory Solutions"
						},
						{
							value: "Curriculum & Educator Development",
							label: "Curriculum & Educator Development"
						},
						{
							value: "Ecosystem Collaboration",
							label: "Ecosystem Collaboration"
						},
						{
							value: "General Corporate Enquiry",
							label: "General Corporate Enquiry"
						}
					]
				})]
			}),
			/* @__PURE__ */ jsx(SelectField, {
				id: "enq-solution",
				label: "Relevant Solution Area (Optional)",
				value: relatedSolution,
				onChange: (e) => setRelatedSolution(e.target.value),
				options: [{
					value: "",
					label: "Select a focus area (optional)"
				}, ...snapshot.solutions.map((s) => ({
					value: s.title,
					label: s.title
				}))]
			}),
			/* @__PURE__ */ jsx(TextareaField, {
				id: "enq-message",
				label: "Enquiry Details",
				required: true,
				value: message,
				onChange: (e) => setMessage(e.target.value),
				placeholder: "Describe your institutional context, goals, and timeline...",
				hint: "Minimum 20 characters. Do not include student records or sensitive personal documents."
			}),
			/* @__PURE__ */ jsx(CheckboxField, {
				id: "enq-privacy",
				checked: privacyAck,
				onChange: (e) => setPrivacyAck(e.target.checked),
				label: /* @__PURE__ */ jsxs("span", { children: [
					"I acknowledge the",
					" ",
					/* @__PURE__ */ jsx(Link, {
						to: "/privacy",
						className: "underline text-[var(--sf-green)]",
						children: "provisional privacy notice"
					}),
					" ",
					"and understand whether this form is operating in demonstration or authorized mode."
				] })
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap items-center gap-3 pt-2",
				children: /* @__PURE__ */ jsx(Button, {
					type: "submit",
					disabled: submitting,
					children: submitting ? "Submitting..." : demoMode ? "Submit Demo Enquiry" : "Submit Institutional Enquiry"
				})
			})
		]
	});
}
// src/pages/public/PartnershipsAndContactPages.tsx
var PARTNERSHIP_FAQS = [
	{
		id: "faq-entities",
		question: "Does Stemfield Eduventures handle admissions for Stemfield International School?",
		answer: "No. School-specific admissions, parent enquiries, and campus operations are managed directly by the respective schools (stemfield.com for Vijay Nagar and baldeobagh.stemfield.com for Baldeobagh). Stemfield Eduventures Private Limited serves as the corporate educational venture identity."
	},
	{
		id: "faq-pricing",
		question: "Are standard package prices or commercial fee schedules published online?",
		answer: "No commercial pricing schedules have been authorized or published. Institutional collaborations are scoped individually following formal discovery and company-approved governance review."
	},
	{
		id: "faq-demo",
		question: "How does the partnership form work during preview mode?",
		answer: "Until company legal sign-off sets LIVE_FORMS_ENABLED=true, live personal-data collection remains disabled. You can switch to Synthetic Demonstration Mode with fictional test data to inspect form validation and reference receipt generation."
	},
	{
		id: "faq-scope",
		question: "What collaboration themes can institutions enquire about?",
		answer: "Themes documented from ecosystem research include K–12 Robotics & AI Skill Laboratories, Aerospace/Drone/Rocketry labs, Electronics & Coding studios, educator capacity sessions, and athletic/communication co-curricular design."
	}
];
function PartnershipsPage() {
	const [searchParams] = useSearchParams();
	const prefilledSolution = searchParams.get("solution") || "";
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Partnerships" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Institutional Collaborations"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "Partnering with Schools, Academies & Educational Leaders"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Structured pathways for STEM laboratory architecture, curriculum alignment, and faculty capability development."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-5 space-y-6",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Collaboration Workflow"
						}), /* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Four clear steps from initial discovery to implementation."
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "space-y-4",
						children: [
							{
								step: "01",
								title: "Institutional Discovery",
								body: "Clarifying student age cohorts, existing campus space, and academic priorities."
							},
							{
								step: "02",
								title: "Pedagogical & Lab Scoping",
								body: "Mapping safety requirements, curriculum alignment, and hands-on tooling domains."
							},
							{
								step: "03",
								title: "Governance & Authorization",
								body: "Formal proposal review by authorized representatives of Stemfield Eduventures."
							},
							{
								step: "04",
								title: "Educator Onboarding & Support",
								body: "Structured orientation so faculty can sustain inquiry-led classroom delivery."
							}
						].map((item) => /* @__PURE__ */ jsxs(Card, {
							className: "p-5",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs font-semibold text-[var(--sf-green)] tabular-nums",
									children: ["Step ", item.step]
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "text-base font-semibold text-[var(--fg-primary)] mt-1",
									children: item.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)] mt-1 leading-relaxed",
									children: item.body
								})
							]
						}, item.step))
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "pt-4 space-y-4",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Frequently Asked Questions"
						}), /* @__PURE__ */ jsx(Accordion, { items: PARTNERSHIP_FAQS })]
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "lg:col-span-7",
				children: /* @__PURE__ */ jsxs(Card, {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-start gap-3 pb-4 border-b border-[var(--border-hairline)]",
						children: [/* @__PURE__ */ jsx(Handshake, {
							className: "w-5 h-5 text-[var(--sf-green)] mt-1 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Institutional Partnership Enquiry"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)] mt-1",
							children: "No login account is needed. Submit structured details to generate a tracked reference number."
						})] })]
					}), /* @__PURE__ */ jsx(EnquiryForm, {
						defaultCategory: "Institutional Partnership",
						defaultSolution: prefilledSolution
					})]
				})
			})]
		})
	})] });
}
function ContactPage() {
	const { snapshot } = useAppData();
	const entitiesWithContacts = snapshot.institutions.filter((inst) => inst.verifiedDetails && (inst.verifiedDetails.address || inst.verifiedDetails.phones?.length || inst.verifiedDetails.email));
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Contact" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Corporate Desk & Ecosystem Contacts"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "Contact & Official Entity Disclosure"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Strict separation between Stemfield Eduventures Private Limited corporate records and verified external school/hub contact desks."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-5 space-y-6",
					children: [/* @__PURE__ */ jsx(Alert, {
						variant: "warning",
						title: "Corporate Direct Channels Pending Sign-Off",
						children: /* @__PURE__ */ jsxs("p", { children: [
							"Dedicated corporate email, direct telephone line, and street-level registered office address for ",
							/* @__PURE__ */ jsx("strong", { children: "Stemfield Eduventures Private Limited" }),
							" await statutory sign-off. School and Dubai hub channels below belong strictly to their respective legal entities."
						] })
					}), /* @__PURE__ */ jsxs(Card, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3",
								children: [/* @__PURE__ */ jsx(Building2, {
									className: "w-5 h-5 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("h2", {
										className: "type-card text-[var(--fg-primary)]",
										children: "Registered Corporate Entity Lead"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-[var(--fg-secondary)] mt-1",
										children: "Stemfield Eduventures Private Limited"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-xs text-[var(--fg-muted)] mt-1 font-mono",
										children: "CIN Lead: U85211MP2025PTC077921"
									})
								] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3 pt-4 border-t border-[var(--border-hairline)]",
								children: [/* @__PURE__ */ jsx(MapPin, {
									className: "w-5 h-5 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-sm font-semibold text-[var(--fg-primary)]",
									children: "Reported Corporate Jurisdiction"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)] mt-0.5",
									children: "Jabalpur, Madhya Pradesh, India (subject to official MCA extract confirmation)"
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3 pt-4 border-t border-[var(--border-hairline)]",
								children: [/* @__PURE__ */ jsx(Info, {
									className: "w-5 h-5 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-sm font-semibold text-[var(--fg-primary)]",
										children: "Ecosystem Directory Routing"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-[var(--fg-secondary)] mt-0.5",
										children: "Inspect complete legal attributions and public board/campus records in our Ecosystem Directory."
									}),
									/* @__PURE__ */ jsx("div", {
										className: "mt-3",
										children: /* @__PURE__ */ jsx(LinkButton, {
											to: "/ecosystem",
											variant: "secondary",
											size: "sm",
											children: "Open Ecosystem Directory"
										})
									})
								] })]
							})
						]
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "lg:col-span-7",
					children: /* @__PURE__ */ jsxs(Card, {
						className: "space-y-6",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "type-card text-[var(--fg-primary)]",
							children: "General Corporate Enquiry"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)] mt-1",
							children: "Submit a structured corporate message with explicit consent and mode transparency."
						})] }), /* @__PURE__ */ jsx(EnquiryForm, { defaultCategory: "General Corporate Enquiry" })]
					})
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "pt-8 border-t border-[var(--border-hairline)] space-y-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "max-w-3xl space-y-2",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "type-kicker text-[var(--sf-green)]",
							children: "Legally Distinct Associated Entity Desks"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "type-section text-[var(--fg-primary)]",
							children: "Verified School & Innovation Hub Contact Records"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)]",
							children: "Published directly by the respective associated portals listed below. Shared Stemfield branding does not imply corporate parent-subsidiary ownership."
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-6",
					children: entitiesWithContacts.map((inst) => /* @__PURE__ */ jsxs(Card, {
						className: "space-y-3 flex flex-col justify-between",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold text-[var(--sf-green)]",
									children: inst.legalEntity
								}),
								/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[var(--fg-primary)]",
									children: inst.name
								}),
								inst.verifiedDetails?.address && /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--fg-secondary)] flex items-start gap-2",
									children: [/* @__PURE__ */ jsx(MapPin, {
										className: "w-3.5 h-3.5 text-[var(--sf-green)] mt-0.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: inst.verifiedDetails.address })]
								}),
								inst.verifiedDetails?.phones && /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--fg-primary)] flex items-start gap-2",
									children: [/* @__PURE__ */ jsx(Phone, {
										className: "w-3.5 h-3.5 text-[var(--sf-green)] mt-0.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: inst.verifiedDetails.phones.join(" · ") })]
								}),
								inst.verifiedDetails?.email && /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--sf-green)] flex items-start gap-2",
									children: [/* @__PURE__ */ jsx(Mail, {
										className: "w-3.5 h-3.5 mt-0.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("a", {
										href: `mailto:${inst.verifiedDetails.email}`,
										className: "hover:underline break-all",
										children: inst.verifiedDetails.email
									})]
								})
							]
						}), /* @__PURE__ */ jsxs("div", {
							className: "pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ jsx(Link, {
								to: `/ecosystem/${inst.slug}`,
								className: "font-semibold text-[var(--sf-green)] hover:underline",
								children: "Entity Profile"
							}), inst.externalUrl && /* @__PURE__ */ jsxs("a", {
								href: inst.externalUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "text-[var(--fg-muted)] hover:text-[var(--fg-primary)] inline-flex items-center gap-1",
								children: [/* @__PURE__ */ jsx("span", { children: "Portal" }), /* @__PURE__ */ jsx(ExternalLink, {
									className: "w-3 h-3",
									"aria-hidden": "true"
								})]
							})]
						})]
					}, inst.id))
				})]
			})]
		})
	})] });
}
// src/lib/security.ts
function sanitizeHref(url) {
	if (!url) return "#";
	const trimmed = url.trim();
	if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.toString();
	} catch {
		return "#";
	}
	return "#";
}
// src/components/ui/StructuredBlocksRenderer.tsx
function StructuredBlocksRenderer({ blocks, mediaList = [] }) {
	return /* @__PURE__ */ jsx("div", {
		className: "space-y-6",
		children: blocks.map((block, index) => {
			if (block.type === "heading") {
				if (block.level === 2) return /* @__PURE__ */ jsx("h2", {
					className: "type-section text-[var(--fg-primary)] pt-4",
					children: block.text
				}, index);
				return /* @__PURE__ */ jsx("h3", {
					className: "type-card text-[var(--fg-primary)] pt-2",
					children: block.text
				}, index);
			}
			if (block.type === "paragraph") return /* @__PURE__ */ jsx("p", {
				className: "text-[var(--fg-secondary)] max-w-prose leading-relaxed",
				children: block.text
			}, index);
			if (block.type === "list") return /* @__PURE__ */ jsx("ul", {
				className: "space-y-2.5 pl-5 list-disc text-[var(--fg-secondary)] max-w-prose",
				children: block.items.map((item, idx) => /* @__PURE__ */ jsx("li", {
					className: "leading-relaxed",
					children: item
				}, idx))
			}, index);
			if (block.type === "image") {
				const asset = mediaList.find((m) => m.id === block.mediaId);
				return /* @__PURE__ */ jsx(ResilientImage, {
					src: asset?.path,
					alt: asset?.altText || block.caption || "Illustrative visual",
					caption: block.caption || asset?.caption,
					className: "max-w-3xl my-6"
				}, index);
			}
			if (block.type === "quotation") return /* @__PURE__ */ jsxs("figure", {
				className: "my-8 py-6 border-y border-[var(--border-hairline)] max-w-2xl",
				children: [/* @__PURE__ */ jsxs("blockquote", {
					className: "text-xl lg:text-2xl font-medium text-[var(--fg-primary)] leading-snug",
					style: { fontFamily: "var(--font-display)" },
					children: [
						"“",
						block.quote,
						"”"
					]
				}), /* @__PURE__ */ jsxs("figcaption", {
					className: "mt-3 text-sm text-[var(--fg-muted)]",
					children: ["— ", block.attribution]
				})]
			}, index);
			if (block.type === "statistic") return /* @__PURE__ */ jsxs("div", {
				className: "rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 max-w-md",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-2xl font-semibold tabular-nums text-[var(--fg-primary)]",
						style: { fontFamily: "var(--font-display)" },
						children: block.value
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm font-semibold text-[var(--fg-secondary)] mt-1",
						children: block.label
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-[var(--fg-muted)] mt-1",
						children: block.sourceNote
					})
				]
			}, index);
			if (block.type === "cta") {
				const safeHref = sanitizeHref(block.href);
				const isExternal = safeHref.startsWith("http");
				return /* @__PURE__ */ jsxs("div", {
					className: "rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-2xl",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
						className: "font-semibold text-[var(--fg-primary)]",
						style: { fontFamily: "var(--font-display)" },
						children: block.label
					}), block.description && /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[var(--fg-secondary)] mt-1",
						children: block.description
					})] }), isExternal ? /* @__PURE__ */ jsx("a", {
						href: safeHref,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold whitespace-nowrap shrink-0",
						children: block.label
					}) : /* @__PURE__ */ jsx(Link, {
						to: safeHref,
						className: "inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[var(--radius-control)] bg-[var(--sf-green)] text-white text-sm font-semibold whitespace-nowrap shrink-0",
						children: block.label
					})]
				}, index);
			}
			if (block.type === "interactive_module") return /* @__PURE__ */ jsxs("div", {
				className: "rounded-[var(--radius-card)] border border-[var(--border-hairline)] bg-[var(--bg-surface-sage)] p-5 max-w-2xl",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-xs font-semibold text-[var(--sf-green)]",
						children: "Interactive Educational Module"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "font-semibold text-[var(--fg-primary)] mt-1",
						children: block.title
					}),
					/* @__PURE__ */ jsx(Link, {
						to: `/innovation/${block.moduleId}`,
						className: "inline-block mt-2 text-sm font-semibold text-[var(--sf-green)] underline underline-offset-4",
						children: "Open Interactive Simulation"
					})
				]
			}, index);
			return null;
		})
	});
}
// src/pages/public/InsightsPages.tsx
function InsightsPage() {
	const { snapshot } = useAppData();
	const [searchParams, setSearchParams] = useSearchParams();
	const kind = searchParams.get("kind") || "all";
	const query = searchParams.get("q") || "";
	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return snapshot.insights.filter((item) => {
			const kindMatch = kind === "all" || item.kind === kind;
			const textMatch = !q || item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
			return kindMatch && textMatch;
		});
	}, [
		snapshot.insights,
		kind,
		query
	]);
	const updateFilter = (nextKind, nextQ) => {
		const params = new URLSearchParams();
		if (nextKind !== "all") params.set("kind", nextKind);
		if (nextQ.trim()) params.set("q", nextQ);
		setSearchParams(params, { replace: true });
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Insights" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Insights, Articles & Events"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "Publications & Institutional Briefings"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Editorial briefings and structured announcements. Preview-mode fixtures are explicitly labelled and isolated from verified corporate releases."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-8",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]",
				children: [/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2",
					role: "group",
					"aria-label": "Insight kind filter",
					children: [
						{
							key: "all",
							label: "All Entries"
						},
						{
							key: "article",
							label: "Articles"
						},
						{
							key: "event",
							label: "Events"
						},
						{
							key: "announcement",
							label: "Announcements"
						}
					].map((opt) => {
						const active = opt.key === kind;
						return /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => updateFilter(opt.key, query),
							className: `min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[var(--sf-green)] text-white" : "bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]"}`,
							children: opt.label
						}, opt.key);
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "relative w-full lg:w-72",
					children: [
						/* @__PURE__ */ jsx("label", {
							htmlFor: "insights-search",
							className: "sr-only",
							children: "Search insights and events"
						}),
						/* @__PURE__ */ jsx(Search, {
							className: "w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-3.5",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ jsx("input", {
							id: "insights-search",
							type: "search",
							value: query,
							onChange: (e) => updateFilter(kind, e.target.value),
							placeholder: "Search insights...",
							className: "min-h-[44px] w-full pl-10 pr-4 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm"
						})
					]
				})]
			}), filtered.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "No published insights match your filter",
				description: "Official articles and events appear here once approved and published. Try clearing filters or returning to the ecosystem overview.",
				action: /* @__PURE__ */ jsx(Button, {
					variant: "secondary",
					onClick: () => updateFilter("all", ""),
					children: "Show All Entries"
				})
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: filtered.map((item) => /* @__PURE__ */ jsxs(Card, {
					className: "flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsxs("span", {
									className: "text-xs text-[var(--fg-muted)] capitalize",
									children: [
										item.kind,
										" · ",
										item.publishedAt.slice(0, 10)
									]
								}), item.isPreviewFixture && /* @__PURE__ */ jsx(StatusIndicator, {
									tone: "warning",
									label: "Preview Fixture"
								})]
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: item.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
								children: item.summary
							}),
							item.kind === "event" && item.eventDate && /* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[var(--fg-muted)] flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsx(Calendar, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("span", { children: [
									item.eventDate,
									" · ",
									item.eventState || "upcoming"
								] })]
							})
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "pt-4 border-t border-[var(--border-hairline)]",
						children: /* @__PURE__ */ jsxs(Link, {
							to: `/insights/${item.slug}`,
							className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
							children: [/* @__PURE__ */ jsx("span", { children: "Read Full Entry" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})]
						})
					})]
				}, item.id))
			})]
		})
	})] });
}
function InsightDetailPage() {
	const { slug } = useParams();
	const { snapshot } = useAppData();
	const [copied, setCopied] = useState(false);
	const item = snapshot.insights.find((i) => i.slug === slug);
	if (!item) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const related = snapshot.insights.filter((other) => other.slug !== item.slug && item.relatedSlugs.includes(other.slug));
	const provenanceItems = PROVENANCE_MANIFEST.filter((p) => item.provenanceIds.includes(p.id));
	const handleCopyUrl = async () => {
		try {
			if (typeof window !== "undefined" && navigator.clipboard) {
				await navigator.clipboard.writeText(window.location.href);
				setCopied(true);
				window.setTimeout(() => setCopied(false), 2500);
			}
		} catch {
			setCopied(false);
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [
						{
							label: "Home",
							href: "/"
						},
						{
							label: "Insights",
							href: "/insights"
						},
						{ label: item.title }
					]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap items-center gap-3",
					children: /* @__PURE__ */ jsxs("span", {
						className: "type-kicker text-[var(--sf-gold-on-dark)]",
						children: [
							item.kind,
							" · ",
							item.category,
							" · ",
							item.publishedAt.slice(0, 10)
						]
					})
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-4xl",
					children: item.title
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: item.summary
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
			children: [/* @__PURE__ */ jsxs("article", {
				className: "lg:col-span-8 space-y-6",
				children: [
					item.isPreviewFixture && /* @__PURE__ */ jsx(Alert, {
						variant: "warning",
						title: "Preview Sample Fixture",
						children: /* @__PURE__ */ jsx("p", { children: "This entry is a clearly labelled preview fixture included to verify CMS editorial formatting and detail rendering. Official news releases require formal company approval." })
					}),
					item.kind === "event" && /* @__PURE__ */ jsxs(Card, {
						tone: "muted",
						className: "grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ jsx(Calendar, {
									className: "w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[var(--fg-muted)]",
									children: "Schedule"
								}), /* @__PURE__ */ jsx("p", {
									className: "font-semibold text-[var(--fg-primary)]",
									children: item.eventDate || "To be announced"
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ jsx(MapPin, {
									className: "w-4 h-4 text-[var(--sf-green)] mt-0.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[var(--fg-muted)]",
									children: "Location / Format"
								}), /* @__PURE__ */ jsx("p", {
									className: "font-semibold text-[var(--fg-primary)]",
									children: item.eventVenue || "Pending venue confirmation"
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[var(--fg-muted)]",
								children: "Event State"
							}), /* @__PURE__ */ jsx("div", {
								className: "mt-1",
								children: /* @__PURE__ */ jsx(StatusIndicator, {
									tone: item.eventState === "cancelled" ? "danger" : item.eventState === "past" ? "neutral" : "info",
									label: (item.eventState || "upcoming").toUpperCase()
								})
							})] })
						]
					}),
					/* @__PURE__ */ jsx(StructuredBlocksRenderer, {
						blocks: item.blocks,
						mediaList: snapshot.media
					}),
					provenanceItems.length > 0 && /* @__PURE__ */ jsxs(Card, {
						tone: "muted",
						className: "space-y-3 mt-8",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-sm font-semibold text-[var(--fg-primary)]",
							children: "Editorial Provenance"
						}), provenanceItems.map((prov) => /* @__PURE__ */ jsxs("div", {
							className: "text-xs text-[var(--fg-secondary)]",
							children: [/* @__PURE__ */ jsx("p", { children: prov.claim }), /* @__PURE__ */ jsxs("p", {
								className: "text-[var(--fg-muted)] mt-0.5",
								children: [
									"Source: ",
									prov.sourceUrl,
									" · Verified: ",
									prov.verificationDate
								]
							})]
						}, prov.id))]
					})
				]
			}), /* @__PURE__ */ jsxs("aside", {
				className: "lg:col-span-4 space-y-6",
				children: [/* @__PURE__ */ jsxs(Card, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Share Entry"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)]",
							children: "Copy the canonical link to share this briefing with institutional teams."
						}),
						/* @__PURE__ */ jsx(Button, {
							variant: "secondary",
							onClick: handleCopyUrl,
							className: "w-full",
							children: copied ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Check, {
								className: "w-4 h-4 text-[var(--status-success-fg)]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Link Copied" })] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Share2, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Copy Reference Link" })] })
						}),
						/* @__PURE__ */ jsx(LinkButton, {
							to: "/insights",
							variant: "ghost",
							className: "w-full",
							children: "Back to All Insights"
						})
					]
				}), related.length > 0 && /* @__PURE__ */ jsxs(Card, {
					className: "space-y-3",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-semibold text-[var(--fg-primary)]",
						children: "Related Insights"
					}), /* @__PURE__ */ jsx("ul", {
						className: "space-y-2 text-sm",
						children: related.map((r) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
							to: `/insights/${r.slug}`,
							className: "text-[var(--sf-green)] hover:underline underline-offset-4",
							children: r.title
						}) }, r.id))
					})]
				})]
			})]
		})
	})] });
}
// src/features/forms/ApplicationForm.tsx
function ApplicationForm({ vacancy }) {
	const { snapshot } = useAppData();
	const liveEnabled = snapshot.settings.liveFormsEnabled;
	const isProdApproved = snapshot.settings.companyApprovalMode === "approved_production";
	const [demoMode, setDemoMode] = useState(!liveEnabled);
	const [applicantName, setApplicantName] = useState("");
	const [email, setEmail] = useState("");
	const [telephone, setTelephone] = useState("");
	const [currentLocation, setCurrentLocation] = useState("");
	const [yearsExperience, setYearsExperience] = useState("2");
	const [professionalSummary, setProfessionalSummary] = useState("");
	const [portfolioUrl, setPortfolioUrl] = useState("");
	const [adultConfirmed, setAdultConfirmed] = useState(false);
	const [privacyAck, setPrivacyAck] = useState(false);
	const [idempotencyKey] = useState(() => typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `app-${Date.now()}-${Math.random().toString(16).slice(2)}`);
	const [submitting, setSubmitting] = useState(false);
	const [errorMsg, setErrorMsg] = useState(null);
	const [receipt, setReceipt] = useState(null);
	if (vacancy.vacancyStatus !== "open") return /* @__PURE__ */ jsx(Alert, {
		variant: "info",
		title: "Vacancy Closed",
		children: /* @__PURE__ */ jsxs("p", { children: [
			"This position is currently ",
			/* @__PURE__ */ jsx("strong", { children: vacancy.vacancyStatus }),
			" and is not accepting new applications."
		] })
	});
	if (receipt) return /* @__PURE__ */ jsxs(Alert, {
		variant: "success",
		title: "Application Recorded",
		children: [/* @__PURE__ */ jsxs("p", { children: [
			"Reference Number:",
			" ",
			/* @__PURE__ */ jsx("strong", {
				className: "font-mono tabular-nums",
				children: receipt.referenceCode
			})
		] }), /* @__PURE__ */ jsxs("p", {
			className: "mt-1",
			children: [
				"Role: ",
				receipt.jobTitle,
				".",
				" ",
				receipt.isDemoSubmission ? "Stored in isolated Synthetic Demonstration storage only." : "Thank you for submitting your structured application."
			]
		})]
	});
	const handleSubmit = async (e) => {
		e.preventDefault();
		setErrorMsg(null);
		if (!adultConfirmed) {
			setErrorMsg("You must confirm you are 18 years of age or older.");
			return;
		}
		if (!privacyAck) {
			setErrorMsg("You must acknowledge the provisional application notice.");
			return;
		}
		setSubmitting(true);
		try {
			const res = await apiRequest("/api/applications", {
				method: "POST",
				body: JSON.stringify({
					jobId: vacancy.id,
					applicantName,
					email,
					telephone,
					currentLocation,
					yearsExperience: Number(yearsExperience) || 0,
					professionalSummary,
					portfolioUrl,
					adultConfirmed: true,
					privacyAcknowledged: true,
					demoMode,
					idempotencyKey
				})
			});
			if (!res.ok) setErrorMsg(res.error.message);
			else setReceipt(res.data);
		} catch {
			setErrorMsg("Network failure while submitting application. Please try again.");
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "space-y-5",
		children: [
			!liveEnabled && /* @__PURE__ */ jsx(Alert, {
				variant: "warning",
				title: "Live Candidate Collection Disabled",
				children: /* @__PURE__ */ jsx("p", { children: "Official applicant data collection requires company authorization and approved privacy terms. Use Synthetic Demonstration Mode below to verify application validation and reference receipting." })
			}),
			!isProdApproved && /* @__PURE__ */ jsxs("div", {
				className: "rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-4 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "text-sm font-semibold",
					children: ["Mode: ", demoMode ? "Synthetic Demonstration" : "Live Submission"]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: demoMode ? "primary" : "secondary",
						onClick: () => setDemoMode(true),
						children: "Demo Mode"
					}), /* @__PURE__ */ jsx(Button, {
						size: "sm",
						variant: !demoMode ? "primary" : "secondary",
						onClick: () => setDemoMode(false),
						children: "Live Mode"
					})]
				})]
			}),
			errorMsg && /* @__PURE__ */ jsx(Alert, {
				variant: "danger",
				title: "Application Validation Error",
				children: /* @__PURE__ */ jsx("p", { children: errorMsg })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ jsx(InputField, {
					id: "app-name",
					label: "Full Name",
					required: true,
					value: applicantName,
					onChange: (e) => setApplicantName(e.target.value)
				}), /* @__PURE__ */ jsx(InputField, {
					id: "app-email",
					type: "email",
					label: "Email Address",
					required: true,
					value: email,
					onChange: (e) => setEmail(e.target.value),
					placeholder: demoMode ? "applicant@example.invalid" : "you@domain.com"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ jsx(InputField, {
						id: "app-phone",
						type: "tel",
						label: "Telephone (Optional)",
						value: telephone,
						onChange: (e) => setTelephone(e.target.value)
					}),
					/* @__PURE__ */ jsx(InputField, {
						id: "app-location",
						label: "Current City / Region",
						required: true,
						value: currentLocation,
						onChange: (e) => setCurrentLocation(e.target.value)
					}),
					/* @__PURE__ */ jsx(InputField, {
						id: "app-exp",
						type: "number",
						min: 0,
						max: 60,
						label: "Years of Experience",
						required: true,
						value: yearsExperience,
						onChange: (e) => setYearsExperience(e.target.value)
					})
				]
			}),
			/* @__PURE__ */ jsx(InputField, {
				id: "app-portfolio",
				type: "url",
				label: "Professional Profile / Portfolio URL (Optional)",
				value: portfolioUrl,
				onChange: (e) => setPortfolioUrl(e.target.value),
				placeholder: "https://..."
			}),
			/* @__PURE__ */ jsx(TextareaField, {
				id: "app-summary",
				label: "Structured Professional Summary",
				required: true,
				value: professionalSummary,
				onChange: (e) => setProfessionalSummary(e.target.value),
				hint: "Minimum 30 characters. Do not submit identity document numbers, sensitive personal records, or file uploads."
			}),
			/* @__PURE__ */ jsx(CheckboxField, {
				id: "app-adult",
				checked: adultConfirmed,
				onChange: (e) => setAdultConfirmed(e.target.checked),
				label: "I confirm that I am 18 years of age or older."
			}),
			/* @__PURE__ */ jsx(CheckboxField, {
				id: "app-privacy",
				checked: privacyAck,
				onChange: (e) => setPrivacyAck(e.target.checked),
				label: /* @__PURE__ */ jsxs("span", { children: [
					"I acknowledge the",
					" ",
					/* @__PURE__ */ jsx(Link, {
						to: "/privacy",
						className: "underline text-[var(--sf-green)]",
						children: "provisional privacy notice"
					}),
					" ",
					"governing structured application data."
				] })
			}),
			/* @__PURE__ */ jsx(Button, {
				type: "submit",
				disabled: submitting,
				children: submitting ? "Submitting..." : demoMode ? "Submit Demo Application" : "Submit Application"
			})
		]
	});
}
// src/pages/public/CareersPages.tsx
function CareersPage() {
	const { snapshot } = useAppData();
	const [searchParams, setSearchParams] = useSearchParams();
	const department = searchParams.get("department") || "all";
	const locationFilter = searchParams.get("location") || "all";
	const departments = useMemo(() => {
		const set = new Set(snapshot.jobs.map((j) => j.department));
		return ["all", ...Array.from(set)];
	}, [snapshot.jobs]);
	const locations = useMemo(() => {
		const set = new Set(snapshot.jobs.map((j) => j.location));
		return ["all", ...Array.from(set)];
	}, [snapshot.jobs]);
	const filtered = useMemo(() => {
		return snapshot.jobs.filter((job) => {
			const deptMatch = department === "all" || job.department === department;
			const locMatch = locationFilter === "all" || job.location === locationFilter;
			return deptMatch && locMatch;
		});
	}, [
		snapshot.jobs,
		department,
		locationFilter
	]);
	const updateFilter = (nextDept, nextLoc) => {
		const params = new URLSearchParams();
		if (nextDept !== "all") params.set("department", nextDept);
		if (nextLoc !== "all") params.set("location", nextLoc);
		setSearchParams(params, { replace: true });
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Careers" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Academic & Engineering Talent"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-3xl",
					children: "Careers at Stemfield Eduventures"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Structured career opportunities across STEM curriculum design, hands-on laboratory instruction, and institutional operations."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-8",
			children: [
				/* @__PURE__ */ jsx(Alert, {
					variant: "info",
					title: "Preview Vacancy Fixtures & Live Hiring Notice",
					children: /* @__PURE__ */ jsx("p", { children: "Roles marked as Preview Fixtures demonstrate structured vacancy and application validation workflows. Official recruitment postings require corporate authorization and published privacy sign-off." })
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]",
					children: [/* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap gap-2",
						role: "group",
						"aria-label": "Department filter",
						children: departments.map((dept) => {
							const active = dept === department;
							return /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-pressed": active,
								onClick: () => updateFilter(dept, locationFilter),
								className: `min-h-[40px] px-4 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[var(--sf-green)] text-white" : "bg-[var(--bg-surface)] text-[var(--fg-secondary)] border border-[var(--border-hairline)] hover:text-[var(--fg-primary)]"}`,
								children: dept === "all" ? "All Departments" : dept
							}, dept);
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "career-loc",
							className: "text-xs font-semibold text-[var(--fg-muted)]",
							children: "Location:"
						}), /* @__PURE__ */ jsx("select", {
							id: "career-loc",
							value: locationFilter,
							onChange: (e) => updateFilter(department, e.target.value),
							className: "min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm",
							children: locations.map((loc) => /* @__PURE__ */ jsx("option", {
								value: loc,
								children: loc === "all" ? "All Locations" : loc
							}, loc))
						})]
					})]
				}),
				filtered.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "No matching vacancies",
					description: "No open roles match your current department or location filters. You can still reach our general corporate desk.",
					action: /* @__PURE__ */ jsx(LinkButton, {
						to: "/contact",
						variant: "secondary",
						children: "Contact Corporate Desk"
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-6",
					children: filtered.map((job) => /* @__PURE__ */ jsxs(Card, {
						className: "flex flex-col justify-between gap-5",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "text-xs text-[var(--fg-muted)]",
										children: [
											job.department,
											" · ",
											job.employmentType
										]
									}), /* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2",
										children: [job.isPreviewFixture && /* @__PURE__ */ jsx(StatusIndicator, {
											tone: "warning",
											label: "Preview Fixture"
										}), /* @__PURE__ */ jsx(StatusIndicator, {
											tone: job.vacancyStatus === "open" ? "success" : "neutral",
											label: job.vacancyStatus.toUpperCase()
										})]
									})]
								}),
								/* @__PURE__ */ jsx("h2", {
									className: "type-card text-[var(--fg-primary)]",
									children: job.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
									children: job.summary
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--fg-muted)] flex items-center gap-1.5",
									children: [/* @__PURE__ */ jsx(MapPin, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: job.location })]
								})
							]
						}), /* @__PURE__ */ jsx("div", {
							className: "pt-4 border-t border-[var(--border-hairline)]",
							children: /* @__PURE__ */ jsxs(Link, {
								to: `/careers/${job.slug}`,
								className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1",
								children: [/* @__PURE__ */ jsx("span", { children: "View Role & Structured Application" }), /* @__PURE__ */ jsx(ArrowRight, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})]
							})
						})]
					}, job.id))
				})
			]
		})
	})] });
}
function CareerDetailPage() {
	const { slug } = useParams();
	const { snapshot } = useAppData();
	const vacancy = snapshot.jobs.find((j) => j.slug === slug);
	if (!vacancy) return /* @__PURE__ */ jsx(NotFoundPage, {});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-20 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [
						{
							label: "Home",
							href: "/"
						},
						{
							label: "Careers",
							href: "/careers"
						},
						{ label: vacancy.title }
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: [
						vacancy.department,
						" · ",
						vacancy.location,
						" · ",
						vacancy.employmentType
					]
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)] max-w-4xl",
					children: vacancy.title
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-lg text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: vacancy.summary
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-10",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-5 space-y-6",
				children: [vacancy.isPreviewFixture && /* @__PURE__ */ jsx(Alert, {
					variant: "warning",
					title: "Preview Career Fixture",
					children: /* @__PURE__ */ jsx("p", { children: "This vacancy fixture demonstrates structured role specifications and privacy-compliant application validation." })
				}), /* @__PURE__ */ jsxs(Card, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]",
								children: [/* @__PURE__ */ jsx(Briefcase, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "Vacancy Status" })]
							}), /* @__PURE__ */ jsx(StatusIndicator, {
								tone: vacancy.vacancyStatus === "open" ? "success" : "neutral",
								label: vacancy.vacancyStatus.toUpperCase()
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2 pt-2 border-t border-[var(--border-hairline)]",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "Key Responsibilities"
							}), /* @__PURE__ */ jsx("ul", {
								className: "list-disc pl-5 space-y-1.5 text-sm text-[var(--fg-secondary)]",
								children: vacancy.responsibilities.map((item) => /* @__PURE__ */ jsx("li", {
									className: "leading-relaxed",
									children: item
								}, item))
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2 pt-2 border-t border-[var(--border-hairline)]",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-base font-semibold text-[var(--fg-primary)]",
								children: "Qualifications & Background"
							}), /* @__PURE__ */ jsx("ul", {
								className: "list-disc pl-5 space-y-1.5 text-sm text-[var(--fg-secondary)]",
								children: vacancy.qualifications.map((q) => /* @__PURE__ */ jsx("li", {
									className: "leading-relaxed",
									children: q
								}, q))
							})]
						})
					]
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "lg:col-span-7",
				children: /* @__PURE__ */ jsxs(Card, {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "pb-4 border-b border-[var(--border-hairline)]",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-card text-[var(--fg-primary)]",
							children: "Structured Role Application"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)] mt-1",
							children: "Submit structured background data directly without external file uploads. Applicants must confirm they are 18 years of age or older."
						})]
					}), /* @__PURE__ */ jsx(ApplicationForm, { vacancy })]
				})
			})]
		})
	})] });
}
// src/lib/search.ts
function normalizeSearchQuery(rawQuery) {
	return rawQuery.toLowerCase().replace(/[^\w\s-]/g, " ").replace(/\s+/g, " ").trim();
}
function scoreField(text, tokens, weight) {
	const lower = text.toLowerCase();
	let score = 0;
	for (const token of tokens) if (lower === token) score += weight * 2;
	else if (lower.includes(token)) score += weight;
	return score;
}
function buildSnippet(text, maxLen = 180) {
	const clean = text.trim();
	if (clean.length <= maxLen) return clean;
	return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}
function searchPublicContent(corpus, rawQuery, categoryFilter = "all", limit = 20) {
	const normalized = normalizeSearchQuery(rawQuery);
	const tokens = normalized ? normalized.split(" ").filter((t) => t.length >= 2) : [];
	const candidates = [];
	for (const inst of corpus.institutions) {
		if (inst.status !== "published") continue;
		const score = tokens.length === 0 ? 10 : scoreField(inst.name, tokens, 12) + scoreField(inst.category, tokens, 6) + scoreField(inst.summary, tokens, 5) + scoreField(inst.overview, tokens, 3) + scoreField(inst.focusAreas.join(" "), tokens, 4);
		if (score > 0) candidates.push({
			id: inst.id,
			type: "institution",
			title: inst.name,
			category: inst.category,
			snippet: buildSnippet(inst.summary),
			href: `/ecosystem/${inst.slug}`,
			score,
			isPreviewFixture: inst.isPreviewFixture
		});
	}
	for (const sol of corpus.solutions) {
		if (sol.status !== "published") continue;
		const score = tokens.length === 0 ? 10 : scoreField(sol.title, tokens, 12) + scoreField(sol.category, tokens, 6) + scoreField(sol.summary, tokens, 5) + scoreField(sol.overview, tokens, 3) + scoreField(sol.educationalObjectives.join(" "), tokens, 3);
		if (score > 0) candidates.push({
			id: sol.id,
			type: "solution",
			title: sol.title,
			category: sol.category,
			snippet: buildSnippet(sol.summary),
			href: `/solutions/${sol.slug}`,
			score,
			isPreviewFixture: sol.isPreviewFixture
		});
	}
	for (const proj of corpus.projects) {
		if (proj.status !== "published") continue;
		const score = tokens.length === 0 ? 10 : scoreField(proj.title, tokens, 12) + scoreField(proj.category, tokens, 6) + scoreField(proj.summary, tokens, 5) + scoreField(proj.technicalExplanation, tokens, 3);
		if (score > 0) candidates.push({
			id: proj.id,
			type: "project",
			title: proj.title,
			category: proj.category,
			snippet: buildSnippet(proj.summary),
			href: `/innovation/${proj.slug}`,
			score,
			isPreviewFixture: proj.isPreviewFixture
		});
	}
	for (const item of corpus.insights) {
		if (item.status !== "published") continue;
		const score = tokens.length === 0 ? 10 : scoreField(item.title, tokens, 12) + scoreField(item.category, tokens, 6) + scoreField(item.summary, tokens, 5);
		if (score > 0) candidates.push({
			id: item.id,
			type: item.kind === "event" ? "event" : "article",
			title: item.title,
			category: item.category,
			snippet: buildSnippet(item.summary),
			href: `/insights/${item.slug}`,
			score,
			isPreviewFixture: item.isPreviewFixture
		});
	}
	for (const job of corpus.jobs) {
		if (job.vacancyStatus !== "open" && job.vacancyStatus !== "closed") continue;
		const score = tokens.length === 0 ? 8 : scoreField(job.title, tokens, 12) + scoreField(job.department, tokens, 6) + scoreField(job.summary, tokens, 5) + scoreField(job.location, tokens, 4);
		if (score > 0) candidates.push({
			id: job.id,
			type: "job",
			title: job.title,
			category: `${job.department} · ${job.location}`,
			snippet: buildSnippet(job.summary),
			href: `/careers/${job.slug}`,
			score,
			isPreviewFixture: job.isPreviewFixture
		});
	}
	const corpScore = tokens.length === 0 ? 6 : scoreField("stemfield eduventures private limited corporate about partnerships jabalpur governance", tokens, 8);
	if (corpScore > 0) candidates.push({
		id: "corporate-about",
		type: "corporate",
		title: "About Stemfield Eduventures Private Limited",
		category: "Corporate Identity",
		snippet: "Corporate profile, governance distinctions across associated Stemfield entities, and proposed organizational vision.",
		href: "/about",
		score: corpScore,
		isPreviewFixture: false
	});
	return (categoryFilter === "all" ? candidates : candidates.filter((item) => item.type === categoryFilter)).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, Math.max(1, Math.min(limit, 50)));
}
// src/pages/public/SearchPage.tsx
var SEARCH_CATEGORIES = [
	{
		value: "all",
		label: "All Published Records"
	},
	{
		value: "institution",
		label: "Ecosystem Institutions"
	},
	{
		value: "solution",
		label: "Educational Solutions"
	},
	{
		value: "project",
		label: "STEM Innovation"
	},
	{
		value: "article",
		label: "Articles & Events"
	},
	{
		value: "job",
		label: "Careers"
	}
];
function SearchPage() {
	const { snapshot } = useAppData();
	const [searchParams, setSearchParams] = useSearchParams();
	const urlQ = searchParams.get("q") || "";
	const urlCat = searchParams.get("category") || "all";
	const [inputQ, setInputQ] = useState(urlQ);
	const [results, setResults] = useState(() => searchPublicContent({
		institutions: snapshot.institutions,
		solutions: snapshot.solutions,
		projects: snapshot.projects,
		insights: snapshot.insights,
		jobs: snapshot.jobs
	}, urlQ, urlCat, 30));
	const [loading, setLoading] = useState(false);
	useEffect(() => {
		setInputQ(urlQ);
		let active = true;
		setLoading(true);
		const params = new URLSearchParams();
		if (urlQ) params.set("q", urlQ);
		if (urlCat && urlCat !== "all") params.set("category", urlCat);
		apiRequest(`/api/search?${params.toString()}`).then((res) => {
			if (!active) return;
			if (res.ok) setResults(res.data.results);
			else setResults(searchPublicContent({
				institutions: snapshot.institutions,
				solutions: snapshot.solutions,
				projects: snapshot.projects,
				insights: snapshot.insights,
				jobs: snapshot.jobs
			}, urlQ, urlCat, 30));
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		urlQ,
		urlCat,
		snapshot
	]);
	const handleSubmit = (e) => {
		e.preventDefault();
		const next = new URLSearchParams();
		if (inputQ.trim()) next.set("q", inputQ.trim());
		if (urlCat !== "all") next.set("category", urlCat);
		setSearchParams(next);
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 lg:py-16 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Search" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Site Directory"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)]",
					children: "Search Published Resources"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-[var(--fg-on-dark-muted)] max-w-2xl",
					children: "Searches exclusively across published public institutions, solution frameworks, interactive STEM modules, insights, and open career fixtures."
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-8",
			children: [
				/* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					className: "flex flex-col md:flex-row gap-3",
					role: "search",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "relative flex-1",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: "global-search-input",
									className: "sr-only",
									children: "Search query"
								}),
								/* @__PURE__ */ jsx(Search, {
									className: "w-4 h-4 text-[var(--fg-muted)] absolute left-3.5 top-3.5",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("input", {
									id: "global-search-input",
									type: "search",
									value: inputQ,
									onChange: (e) => setInputQ(e.target.value),
									placeholder: "Search robotics, aerospace, Jabalpur, STEM labs...",
									className: "min-h-[44px] w-full pl-10 pr-4 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm"
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "global-search-cat",
							className: "sr-only",
							children: "Category filter"
						}), /* @__PURE__ */ jsx("select", {
							id: "global-search-cat",
							value: urlCat,
							onChange: (e) => {
								const next = new URLSearchParams();
								if (inputQ.trim()) next.set("q", inputQ.trim());
								if (e.target.value !== "all") next.set("category", e.target.value);
								setSearchParams(next);
							},
							className: "min-h-[44px] w-full md:w-56 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm",
							children: SEARCH_CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", {
								value: c.value,
								children: c.label
							}, c.value))
						})] }),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							children: "Search"
						})
					]
				}) }),
				/* @__PURE__ */ jsx("div", {
					className: "flex items-center justify-between text-sm text-[var(--fg-muted)]",
					"aria-live": "polite",
					children: /* @__PURE__ */ jsx("span", { children: loading ? "Searching published catalog..." : `${results.length} matching published ${results.length === 1 ? "record" : "records"}` })
				}),
				results.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "No matching published records",
					description: "Try a broader keyword such as STEM, robotics, aerospace, or explore our solutions catalog directly.",
					action: /* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						onClick: () => {
							setInputQ("");
							setSearchParams(new URLSearchParams());
						},
						children: "Clear Search"
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-5",
					children: results.map((item) => /* @__PURE__ */ jsxs(Card, {
						className: "flex flex-col justify-between gap-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "text-xs text-[var(--fg-muted)] capitalize",
										children: [
											item.type,
											" · ",
											item.category
										]
									}), item.isPreviewFixture && /* @__PURE__ */ jsx(StatusIndicator, {
										tone: "warning",
										label: "Preview Fixture"
									})]
								}),
								/* @__PURE__ */ jsx("h2", {
									className: "type-card text-[var(--fg-primary)]",
									children: item.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)] leading-relaxed",
									children: item.snippet
								})
							]
						}), /* @__PURE__ */ jsxs(Link, {
							to: item.href,
							className: "text-sm font-semibold text-[var(--sf-green)] hover:underline underline-offset-4 inline-flex items-center gap-1 pt-2",
							children: [/* @__PURE__ */ jsx("span", { children: "Open Record" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})]
						})]
					}, `${item.type}-${item.id}`))
				})
			]
		})
	})] });
}
// src/pages/public/LegalPages.tsx
function PrivacyPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] py-14 lg:py-16 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Privacy Notice" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Provisional Policy Structure · Pending Official Legal Review"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)]",
					children: "Privacy Notice"
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "max-w-3xl space-y-6",
			children: [
				/* @__PURE__ */ jsx(Alert, {
					variant: "warning",
					title: "Provisional Governance Notice",
					children: /* @__PURE__ */ jsx("p", { children: "This privacy structure is a proposed compliance framework prepared for review by authorized officers of Stemfield Eduventures Private Limited prior to enabling live personal-data collection." })
				}),
				/* @__PURE__ */ jsxs(Card, {
					className: "space-y-5 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "1. Corporate Data Fiduciary Scope"
							}), /* @__PURE__ */ jsx("p", { children: "Upon formal approval, Stemfield Eduventures Private Limited will act as the corporate fiduciary for enquiries and structured career applications submitted through this domain, in alignment with India’s Digital Personal Data Protection Act, 2023 (DPDPA) principles." })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "2. Synthetic Demonstration Mode Isolation"
							}), /* @__PURE__ */ jsx("p", { children: "While official live collection is disabled (`LIVE_FORMS_ENABLED=false`), the public partnership and career workflows allow testing exclusively via Synthetic Demonstration Mode using fictional sample entries. Do not submit sensitive personal information during demonstration previews." })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "3. Minimization, Retention & Minor Protection"
							}), /* @__PURE__ */ jsx("p", { children: "Forms do not permit arbitrary file attachments, government ID uploads, or unsolicited child data collection. Career application workflows require explicit confirmation that the applicant is 18 years of age or older." })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "4. Cookies & Session Integrity"
							}), /* @__PURE__ */ jsx("p", { children: "Public visitors do not require accounts or advertising tracking cookies. An `HttpOnly`, `SameSite=Lax` signed session cookie is issued strictly when authorized staff authenticate to the administrative portal." })]
						})
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "text-sm text-[var(--fg-muted)]",
					children: [
						"Related governance document:",
						" ",
						/* @__PURE__ */ jsx(Link, {
							to: "/terms",
							className: "underline text-[var(--sf-green)]",
							children: "Provisional Terms of Use"
						}),
						"."
					]
				})
			]
		})
	})] });
}
function TermsPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("section", {
		className: "dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] py-14 lg:py-16 border-b border-[var(--border-on-dark)]",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsx(Breadcrumbs, {
					tone: "dark",
					items: [{
						label: "Home",
						href: "/"
					}, { label: "Terms of Use" }]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "type-kicker text-[var(--sf-gold-on-dark)]",
					children: "Provisional Policy Structure · Pending Official Legal Review"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "type-page text-[var(--fg-on-dark)]",
					children: "Terms of Use"
				})
			]
		})
	}), /* @__PURE__ */ jsx(Section, {
		tone: "ivory",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "max-w-3xl space-y-6",
			children: [
				/* @__PURE__ */ jsx(Alert, {
					variant: "warning",
					title: "Provisional Governance Notice",
					children: /* @__PURE__ */ jsx("p", { children: "These terms outline provisional usage boundaries for this corporate concept platform and remain subject to formal company legal counsel review." })
				}),
				/* @__PURE__ */ jsxs(Card, {
					className: "space-y-5 text-[15px] text-[var(--fg-secondary)] leading-relaxed",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "1. Informational & Concept Nature"
							}), /* @__PURE__ */ jsx("p", { children: "Content labelled as a concept proposal, preview fixture, or illustrative learning concept is provided for architectural and editorial review and does not constitute a binding commercial offer, syllabus guarantee, or public pricing schedule." })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "2. Distinct Entity Boundaries"
							}), /* @__PURE__ */ jsx("p", { children: "Associated schools and hubs linked from the Educational Ecosystem directory maintain independent portals and governance responsibilities. Please review each entity’s official website for institutional policies and admissions rules." })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "type-card text-[var(--fg-primary)]",
								children: "3. Authorized Administrative Access"
							}), /* @__PURE__ */ jsx("p", { children: "Access to `/admin` endpoints is strictly limited to explicitly invited and verified staff members. Unauthorized automated scraping, credential probing, or mutation attempts are logged and rate-limited." })]
						})
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "text-sm text-[var(--fg-muted)]",
					children: [
						"Related governance document:",
						" ",
						/* @__PURE__ */ jsx(Link, {
							to: "/privacy",
							className: "underline text-[var(--sf-green)]",
							children: "Provisional Privacy Notice"
						}),
						"."
					]
				})
			]
		})
	})] });
}
// src/pages/public/DesignSystemPage.tsx
var TOKENS = [
	{
		name: "Obsidian Forest Canvas",
		hex: "#091F1A",
		token: "--sf-obsidian"
	},
	{
		name: "Signature Emerald",
		hex: "#0D7452",
		token: "--sf-green"
	},
	{
		name: "Fresh Jade Highlight",
		hex: "#37B88A",
		token: "--sf-jade"
	},
	{
		name: "Warm Porcelain Surface",
		hex: "#FAF9F5",
		token: "--sf-ivory"
	},
	{
		name: "Mist Sage Soft Ground",
		hex: "#E3EDE7",
		token: "--sf-mist"
	},
	{
		name: "Champagne Brass Gold",
		hex: "#C5A66B",
		token: "--sf-gold"
	}
];
function DesignSystemPage() {
	const [dialogOpen, setDialogOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("section", {
			className: "dark-surface sf-emerald-atmosphere text-[var(--fg-on-dark)] py-14 border-b border-[var(--border-on-dark)]",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ jsx(Breadcrumbs, {
						tone: "dark",
						items: [{
							label: "Home",
							href: "/"
						}, { label: "Design System (Internal)" }]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "type-kicker text-[var(--sf-gold-on-dark)]",
						children: "Living Emerald v2.1 Design Reference · Noindex"
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "type-page text-[var(--fg-on-dark)]",
						children: "Stemfield Corporate Design System"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-[var(--fg-on-dark-muted)] max-w-2xl",
						children: "Tokenized specification covering Living Emerald colors, Manrope + Source Sans 3 editorial typography, light/dark logo polarity rules, Three.js orbital motif, and accessible primitives."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(Section, {
			tone: "ivory",
			children: /* @__PURE__ */ jsxs(Container, {
				className: "space-y-12",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section",
							children: "1. Living Emerald Color Tokens"
						}), /* @__PURE__ */ jsx("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
							children: TOKENS.map((t) => /* @__PURE__ */ jsxs(Card, {
								className: "flex items-center gap-4 p-4",
								children: [/* @__PURE__ */ jsx("div", {
									className: "w-12 h-12 rounded-[8px] border border-[var(--border-hairline)] shrink-0",
									style: { backgroundColor: t.hex },
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
									className: "font-semibold text-sm text-[var(--fg-primary)]",
									children: t.name
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-xs font-mono text-[var(--fg-muted)]",
									children: [
										t.hex,
										" · var(",
										t.token,
										")"
									]
								})] })]
							}, t.token))
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section",
							children: "2. Brand Wordmark, Official Logos & Orbital 3D Sculpture"
						}), /* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ jsxs(Card, {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "text-xs font-semibold text-[var(--fg-muted)]",
											children: "Light Surface Lockups"
										}),
										/* @__PURE__ */ jsx(Wordmark, { tone: "dark" }),
										/* @__PURE__ */ jsxs("div", {
											className: "pt-2 flex flex-wrap gap-3",
											children: [
												/* @__PURE__ */ jsx(InstitutionLogo, {
													variant: "school",
													surface: "light"
												}),
												/* @__PURE__ */ jsx(InstitutionLogo, {
													variant: "group",
													surface: "light"
												}),
												/* @__PURE__ */ jsx(InstitutionLogo, {
													variant: "sports",
													surface: "light"
												})
											]
										})
									]
								}), /* @__PURE__ */ jsxs(Card, {
									tone: "dark",
									className: "space-y-4",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "text-xs font-semibold text-[#C6D6CE]",
											children: "Dark Surface Lockups"
										}),
										/* @__PURE__ */ jsx(Wordmark, { tone: "light" }),
										/* @__PURE__ */ jsxs("div", {
											className: "pt-2 flex flex-wrap gap-3",
											children: [/* @__PURE__ */ jsx(InstitutionLogo, {
												variant: "labs",
												surface: "dark"
											}), /* @__PURE__ */ jsx(InstitutionLogo, {
												variant: "school",
												surface: "dark"
											})]
										})
									]
								})]
							}), /* @__PURE__ */ jsx(Card, {
								tone: "dark",
								className: "lg:col-span-5 p-4",
								children: /* @__PURE__ */ jsx(HeroOrbitalSculpture, {})
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section",
							children: "3. Typography Scale"
						}), /* @__PURE__ */ jsxs(Card, {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "type-kicker text-[var(--sf-green)]",
									children: "Kicker · Eyebrow Label"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "type-hero",
									children: "Hero Headline Scale"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "type-page",
									children: "Page Title Scale"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "type-section",
									children: "Section Heading Scale"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "type-card",
									children: "Card Heading Scale"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "max-w-prose text-[var(--fg-secondary)]",
									children: "Body text renders in Source Sans 3 at an accessible line length (60–75 characters) with calm editorial rhythm and high foreground contrast."
								})
							]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section",
							children: "4. Buttons, Status Indicators & Alerts"
						}), /* @__PURE__ */ jsxs(Card, {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap gap-3",
									children: [
										/* @__PURE__ */ jsx(Button, {
											variant: "primary",
											children: "Primary Action"
										}),
										/* @__PURE__ */ jsx(Button, {
											variant: "secondary",
											children: "Secondary Action"
										}),
										/* @__PURE__ */ jsx(Button, {
											variant: "ghost",
											children: "Ghost Action"
										}),
										/* @__PURE__ */ jsx(Button, {
											variant: "danger",
											children: "Destructive Action"
										}),
										/* @__PURE__ */ jsx(Button, {
											variant: "primary",
											onClick: () => setDialogOpen(true),
											children: "Open Accessible Dialog"
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap gap-3",
									children: [
										/* @__PURE__ */ jsx(StatusIndicator, {
											tone: "neutral",
											label: "DRAFT"
										}),
										/* @__PURE__ */ jsx(StatusIndicator, {
											tone: "info",
											label: "IN_REVIEW"
										}),
										/* @__PURE__ */ jsx(StatusIndicator, {
											tone: "success",
											label: "PUBLISHED"
										}),
										/* @__PURE__ */ jsx(StatusIndicator, {
											tone: "warning",
											label: "PREVIEW FIXTURE"
										}),
										/* @__PURE__ */ jsx(StatusIndicator, {
											tone: "danger",
											label: "ARCHIVED"
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-1 md:grid-cols-2 gap-4",
									children: [/* @__PURE__ */ jsx(Alert, {
										variant: "info",
										title: "Informational Alert",
										children: "Clear system state without deceptive telemetry."
									}), /* @__PURE__ */ jsx(Alert, {
										variant: "success",
										title: "Success Confirmation",
										children: "Action verified and persisted."
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "type-section",
							children: "5. Form Inputs"
						}), /* @__PURE__ */ jsxs(Card, {
							className: "grid grid-cols-1 md:grid-cols-2 gap-4",
							children: [
								/* @__PURE__ */ jsx(InputField, {
									id: "ds-in",
									label: "Organization Name",
									placeholder: "Example Academy"
								}),
								/* @__PURE__ */ jsx(SelectField, {
									id: "ds-sel",
									label: "Category",
									options: [{
										value: "stem",
										label: "STEM Laboratories"
									}, {
										value: "partner",
										label: "Institutional Partnership"
									}]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "md:col-span-2",
									children: /* @__PURE__ */ jsx(TextareaField, {
										id: "ds-ta",
										label: "Structured Summary",
										placeholder: "Notes..."
									})
								})
							]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(AccessibleDialog, {
			open: dialogOpen,
			onClose: () => setDialogOpen(false),
			title: "Accessible Confirmation Dialog",
			description: "Supports Escape dismissal, backdrop click close, and focus restoration.",
			children: /* @__PURE__ */ jsx("div", {
				className: "flex justify-end gap-3 pt-2",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "secondary",
					onClick: () => setDialogOpen(false),
					children: "Close Dialog"
				})
			})
		})
	] });
}
// src/pages/admin/AdminLayout.tsx
function AdminLayout({ requireAdmin = false }) {
	const { authState, refreshAuthSession } = useAppData();
	if (!authState.loaded) return /* @__PURE__ */ jsx("div", {
		className: "min-h-screen bg-[var(--bg-canvas)] p-8",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "space-y-4",
			children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-64" }), /* @__PURE__ */ jsx(Skeleton, { className: "h-64 w-full" })]
		})
	});
	if (!authState.authenticated || !authState.staff) return /* @__PURE__ */ jsx(Navigate, {
		to: "/admin/login",
		replace: true
	});
	const staff = authState.staff;
	const isAdmin = staff.role === "administrator";
	const handleSignOut = async () => {
		await apiRequest("/api/auth/session", { method: "DELETE" });
		await signOutFirebaseClient();
		await refreshAuthSession();
	};
	const visibleNav = ADMIN_NAV_ITEMS.filter((item) => item.adminOnly ? isAdmin : true);
	return /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]",
		children: [/* @__PURE__ */ jsx("header", {
			className: "dark-surface bg-[var(--bg-dark)] text-[var(--fg-on-dark)] border-b border-[var(--border-on-dark)]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "sf-container h-16 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ jsx(Link, {
						to: "/admin",
						className: "inline-flex items-center gap-3",
						children: /* @__PURE__ */ jsx(Wordmark, {
							tone: "light",
							compact: true
						})
					}), /* @__PURE__ */ jsx("span", {
						className: "hidden sm:inline-block text-xs text-[var(--sf-gold-on-dark)] font-semibold",
						children: "Governance Console"
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "hidden md:flex items-center gap-2 text-xs text-[var(--fg-on-dark-muted)]",
							children: [
								/* @__PURE__ */ jsx(ShieldCheck, {
									className: "w-4 h-4 text-[var(--sf-gold-on-dark)]",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("span", { children: staff.email }),
								/* @__PURE__ */ jsxs("span", {
									className: "uppercase font-semibold text-white",
									children: [
										"(",
										staff.role,
										")"
									]
								})
							]
						}),
						/* @__PURE__ */ jsxs(Link, {
							to: "/",
							className: "min-h-[36px] px-3 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-on-dark)] text-xs font-semibold text-[var(--fg-on-dark)] hover:bg-[var(--bg-dark-elevated)]",
							children: [/* @__PURE__ */ jsx(ArrowLeft, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Public Site" })]
						}),
						/* @__PURE__ */ jsxs(Button, {
							size: "sm",
							variant: "secondary",
							onClick: handleSignOut,
							className: "text-xs",
							children: [/* @__PURE__ */ jsx(LogOut, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Sign Out" })]
						})
					]
				})]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "sf-container flex-1 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8",
			children: [/* @__PURE__ */ jsx("aside", {
				className: "lg:col-span-3 space-y-4",
				children: /* @__PURE__ */ jsxs(Card, {
					className: "p-4 space-y-3",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "pb-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
							className: "text-sm font-semibold text-[var(--fg-primary)]",
							children: staff.displayName
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-[var(--fg-muted)] capitalize",
							children: ["Role: ", staff.role]
						})] }), authState.isDemoSession && /* @__PURE__ */ jsx(StatusIndicator, {
							tone: "warning",
							label: "Demo Session"
						})]
					}), /* @__PURE__ */ jsx("nav", {
						"aria-label": "Admin Portal Navigation",
						className: "flex flex-col gap-1",
						children: visibleNav.map((item) => /* @__PURE__ */ jsx(NavLink, {
							to: item.href,
							end: item.href === "/admin",
							className: ({ isActive }) => `min-h-[40px] px-3 py-2 rounded-[var(--radius-control)] text-sm font-medium flex items-center transition-colors ${isActive ? "bg-[var(--sf-green)] text-white" : "text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--fg-primary)]"}`,
							children: item.label
						}, item.href))
					})]
				})
			}), /* @__PURE__ */ jsx("main", {
				id: "admin-main",
				className: "lg:col-span-9 space-y-6",
				children: requireAdmin && !isAdmin ? /* @__PURE__ */ jsx(Alert, {
					variant: "danger",
					title: "403 · Insufficient Staff Privileges",
					children: /* @__PURE__ */ jsxs("p", { children: [
						"Your account holds the ",
						/* @__PURE__ */ jsx("strong", { children: "editor" }),
						" role. Access to enquiries, career applicants, staff management, audit logs, and corporate settings requires the ",
						/* @__PURE__ */ jsx("strong", { children: "administrator" }),
						" role."
					] })
				}) : /* @__PURE__ */ jsx(Outlet, {})
			})]
		})]
	});
}
// src/pages/admin/AdminLoginPage.tsx
function AdminLoginPage() {
	const { authState, refreshAuthSession } = useAppData();
	const [loading, setLoading] = useState(false);
	const [errorMsg, setErrorMsg] = useState(null);
	const [showProvision, setShowProvision] = useState(false);
	const [provisionToken, setProvisionToken] = useState("");
	if (authState.loaded && authState.authenticated) return /* @__PURE__ */ jsx(Navigate, {
		to: "/admin",
		replace: true
	});
	const firebaseReady = isFirebaseClientConfigured();
	const handleGoogleSignIn = async () => {
		setErrorMsg(null);
		setLoading(true);
		try {
			const idToken = await signInWithGooglePopup();
			const res = await apiRequest("/api/auth/session", {
				method: "POST",
				body: JSON.stringify({ idToken })
			});
			if (!res.ok) setErrorMsg(res.error.message);
			else await refreshAuthSession();
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Google Sign-In could not be completed in this browser window.");
		} finally {
			setLoading(false);
		}
	};
	const handleBootstrapAdmin = async (e) => {
		e.preventDefault();
		setErrorMsg(null);
		if (!provisionToken.trim()) {
			setErrorMsg("Enter the server-configured FIRST_ADMIN_PROVISION_TOKEN.");
			return;
		}
		setLoading(true);
		try {
			const idToken = await signInWithGooglePopup();
			const res = await apiRequest("/api/auth/bootstrap-admin", {
				method: "POST",
				body: JSON.stringify({
					idToken,
					provisionToken
				})
			});
			if (!res.ok) setErrorMsg(res.error.message);
			else await refreshAuthSession();
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Provisioning failed.");
		} finally {
			setLoading(false);
		}
	};
	const handleDemoSignIn = async (role) => {
		setErrorMsg(null);
		setLoading(true);
		try {
			const res = await apiRequest("/api/auth/demo-session", {
				method: "POST",
				body: JSON.stringify({ role })
			});
			if (!res.ok) setErrorMsg(res.error.message);
			else await refreshAuthSession();
		} catch {
			setErrorMsg("Unable to start isolated demo staff session.");
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ jsx("div", {
		className: "min-h-screen bg-[var(--bg-canvas)] flex flex-col justify-center py-12",
		children: /* @__PURE__ */ jsxs(Container, {
			className: "max-w-lg space-y-6",
			children: [/* @__PURE__ */ jsxs("header", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ jsx(Link, {
					to: "/",
					"aria-label": "Stemfield Eduventures Home",
					children: /* @__PURE__ */ jsx(Wordmark, { tone: "dark" })
				}), /* @__PURE__ */ jsx(Link, {
					to: "/",
					className: "text-sm font-semibold text-[var(--sf-green)] hover:underline",
					children: "Return to Public Site"
				})]
			}), /* @__PURE__ */ jsx("main", {
				id: "main-content",
				children: /* @__PURE__ */ jsxs(Card, {
					className: "space-y-6",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2 border-b border-[var(--border-hairline)] pb-4",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "type-kicker text-[var(--sf-green)]",
									children: "Authorized Staff Only"
								}),
								/* @__PURE__ */ jsx("h1", {
									className: "type-section text-[var(--fg-primary)]",
									children: "Administrative Sign-In"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[var(--fg-secondary)]",
									children: "Staff authentication verifies a Firebase Google ID token on the server and issues a signed `HttpOnly` session cookie for explicitly registered accounts."
								})
							]
						}),
						errorMsg && /* @__PURE__ */ jsx(Alert, {
							variant: "danger",
							title: "Authentication Error",
							children: /* @__PURE__ */ jsx("p", { children: errorMsg })
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ jsxs(Button, {
								onClick: handleGoogleSignIn,
								disabled: loading || !firebaseReady,
								className: "w-full",
								children: [/* @__PURE__ */ jsx(ShieldCheck, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: firebaseReady ? "Sign in with Google (Firebase Auth)" : "Firebase Client Config Missing" })]
							}), authState.firstAdminProvisioningRequired && /* @__PURE__ */ jsxs("div", {
								className: "pt-2",
								children: [/* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: () => setShowProvision((v) => !v),
									className: "text-xs font-semibold text-[var(--sf-green)] hover:underline cursor-pointer inline-flex items-center gap-1",
									children: [/* @__PURE__ */ jsx(KeyRound, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: "First-Time Administrator Provisioning" })]
								}), showProvision && /* @__PURE__ */ jsxs("form", {
									onSubmit: handleBootstrapAdmin,
									className: "mt-3 p-4 rounded-[var(--radius-control)] border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] space-y-3",
									children: [
										/* @__PURE__ */ jsxs("p", {
											className: "text-xs text-[var(--fg-secondary)]",
											children: [
												"No production administrator exists yet. Enter the one-time",
												" ",
												/* @__PURE__ */ jsx("code", { children: "FIRST_ADMIN_PROVISION_TOKEN" }),
												" from your server environment and authenticate with Google to claim the initial administrator role."
											]
										}),
										/* @__PURE__ */ jsx(InputField, {
											id: "provision-token",
											type: "password",
											label: "Server Provisioning Token",
											value: provisionToken,
											onChange: (e) => setProvisionToken(e.target.value)
										}),
										/* @__PURE__ */ jsx(Button, {
											type: "submit",
											size: "sm",
											disabled: loading,
											children: "Verify Token & Sign In with Google"
										})
									]
								})]
							})]
						}),
						authState.demoLoginAvailable && /* @__PURE__ */ jsxs("div", {
							className: "pt-5 border-t border-[var(--border-hairline)] space-y-3",
							children: [/* @__PURE__ */ jsx(Alert, {
								variant: "warning",
								title: "Isolated Preview Demo Staff Access",
								children: /* @__PURE__ */ jsx("p", { children: "Available strictly in non-production preview environments to verify CMS publishing, RBAC enforcement, and enquiry workflows without a live Firebase staff whitelist." })
							}), /* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ jsxs(Button, {
									variant: "secondary",
									disabled: loading,
									onClick: () => handleDemoSignIn("administrator"),
									children: [/* @__PURE__ */ jsx(UserCog, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: "Demo Administrator" })]
								}), /* @__PURE__ */ jsx(Button, {
									variant: "secondary",
									disabled: loading,
									onClick: () => handleDemoSignIn("editor"),
									children: /* @__PURE__ */ jsx("span", { children: "Demo Editor (RBAC)" })
								})]
							})]
						})
					]
				})
			})]
		})
	});
}
// src/pages/admin/AdminDashboardPage.tsx
function AdminDashboardPage() {
	const { authState, snapshot } = useAppData();
	const [metrics, setMetrics] = useState(null);
	const [error, setError] = useState(null);
	const isAdmin = authState.staff?.role === "administrator";
	useEffect(() => {
		apiRequest("/api/admin/overview").then((res) => {
			if (res.ok) setMetrics(res.data);
			else setError(res.error.message);
		});
	}, []);
	if (error) return /* @__PURE__ */ jsx(Alert, {
		variant: "danger",
		title: "Failed to Load Overview",
		children: /* @__PURE__ */ jsx("p", { children: error })
	});
	if (!metrics) return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-24 w-full" }), /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" })]
	});
	const statCards = [
		{
			label: "Ecosystem Institutions",
			value: metrics.institutionsCount,
			href: "/admin/institutions"
		},
		{
			label: "Educational Solutions",
			value: metrics.solutionsCount,
			href: "/admin/solutions"
		},
		{
			label: "CMS Draft Records",
			value: metrics.draftsCount,
			href: "/admin/content"
		},
		{
			label: "Published CMS Records",
			value: metrics.publishedCount,
			href: "/admin/content"
		},
		...isAdmin ? [
			{
				label: "Recorded Enquiries",
				value: metrics.enquiriesCount,
				href: "/admin/enquiries"
			},
			{
				label: "Open Vacancies",
				value: metrics.openVacanciesCount,
				href: "/admin/careers"
			},
			{
				label: "Applications",
				value: metrics.applicationsCount,
				href: "/admin/careers"
			},
			{
				label: "Registered Staff",
				value: metrics.staffCount,
				href: "/admin/users"
			}
		] : []
	];
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "type-section text-[var(--fg-primary)]",
					children: "Corporate CMS Overview"
				}), /* @__PURE__ */ jsxs("p", {
					className: "text-sm text-[var(--fg-secondary)]",
					children: [
						"Active governance mode:",
						" ",
						/* @__PURE__ */ jsx("strong", {
							className: "font-mono",
							children: snapshot.settings.companyApprovalMode
						}),
						" · Live forms:",
						" ",
						/* @__PURE__ */ jsx("strong", { children: snapshot.settings.liveFormsEnabled ? "Enabled" : "Disabled" })
					]
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ jsx(LinkButton, {
						to: "/admin/content",
						size: "sm",
						children: "Manage CMS Content"
					}), isAdmin && /* @__PURE__ */ jsx(LinkButton, {
						to: "/admin/enquiries",
						variant: "secondary",
						size: "sm",
						children: "Review Enquiries"
					})]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: statCards.map((s) => /* @__PURE__ */ jsx(Link, {
					to: s.href,
					className: "block",
					children: /* @__PURE__ */ jsxs(Card, {
						className: "p-5 hover:border-[var(--sf-green)] transition-colors",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-2xl font-semibold tabular-nums text-[var(--fg-primary)]",
							style: { fontFamily: "var(--font-display)" },
							children: s.value
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[var(--fg-muted)] mt-1",
							children: s.label
						})]
					})
				}, s.label))
			}),
			/* @__PURE__ */ jsxs(Card, {
				className: "space-y-4",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "type-card text-[var(--fg-primary)]",
						children: "Recent Audit Activity"
					}), isAdmin && /* @__PURE__ */ jsx(Link, {
						to: "/admin/audit",
						className: "text-xs font-semibold text-[var(--sf-green)] hover:underline",
						children: "Full Audit Log"
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ jsxs("table", {
						className: "w-full text-left text-xs",
						children: [/* @__PURE__ */ jsx("thead", {
							className: "border-b border-[var(--border-hairline)] text-[var(--fg-muted)]",
							children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: "Timestamp"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: "Action"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2 pr-4",
									children: "Actor"
								}),
								/* @__PURE__ */ jsx("th", {
									className: "py-2",
									children: "Summary"
								})
							] })
						}), /* @__PURE__ */ jsx("tbody", {
							className: "divide-y divide-[var(--border-hairline)]",
							children: metrics.recentAudit.map((entry) => /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("td", {
									className: "py-2.5 pr-4 font-mono text-[var(--fg-muted)] whitespace-nowrap",
									children: entry.createdAt.slice(0, 19).replace("T", " ")
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-2.5 pr-4",
									children: /* @__PURE__ */ jsx(StatusIndicator, {
										tone: "neutral",
										label: entry.action
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-2.5 pr-4 text-[var(--fg-secondary)]",
									children: entry.actorEmail
								}),
								/* @__PURE__ */ jsx("td", {
									className: "py-2.5 text-[var(--fg-primary)]",
									children: entry.summary
								})
							] }, entry.id))
						})]
					})
				})]
			})
		]
	});
}
// src/lib/slug.ts
function normalizeSlug(input) {
	return input.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
// src/pages/admin/AdminContentPage.tsx
function AdminContentPage() {
	const { authState, refreshPublicSnapshot } = useAppData();
	const isAdmin = authState.staff?.role === "administrator";
	const [items, setItems] = useState([]);
	const [typeFilter, setTypeFilter] = useState("all");
	const [search, setSearch] = useState("");
	const [selectedId, setSelectedId] = useState(null);
	const [selectedItem, setSelectedItem] = useState(null);
	const [revisions, setRevisions] = useState([]);
	const [editTitle, setEditTitle] = useState("");
	const [editSlug, setEditSlug] = useState("");
	const [editSummary, setEditSummary] = useState("");
	const [editCategory, setEditCategory] = useState("");
	const [editBodyParagraph, setEditBodyParagraph] = useState("");
	const [editApproval, setEditApproval] = useState("source_verified");
	const [editStatus, setEditStatus] = useState("draft");
	const [createOpen, setCreateOpen] = useState(false);
	const [newType, setNewType] = useState("article");
	const [newTitle, setNewTitle] = useState("");
	const [newSlug, setNewSlug] = useState("");
	const [newSummary, setNewSummary] = useState("");
	const [newCategory, setNewCategory] = useState("Corporate Brief");
	const [newParagraph, setNewParagraph] = useState("");
	const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
	const [feedback, setFeedback] = useState(null);
	const [saving, setSaving] = useState(false);
	const loadList = useCallback(async () => {
		const params = new URLSearchParams();
		if (typeFilter !== "all") params.set("type", typeFilter);
		if (search.trim()) params.set("search", search.trim());
		const res = await apiRequest(`/api/admin/content?${params.toString()}`);
		if (res.ok) {
			setItems(res.data.items);
			if (!selectedId && res.data.items.length > 0) setSelectedId(res.data.items[0].id);
		}
	}, [
		typeFilter,
		search,
		selectedId
	]);
	const loadDetail = useCallback(async (id) => {
		const res = await apiRequest(`/api/admin/content/${id}`);
		if (res.ok) {
			const item = res.data.item;
			setSelectedItem(item);
			setRevisions(res.data.revisions);
			setEditTitle(item.title);
			setEditSlug(item.slug);
			setEditSummary(item.summary);
			setEditCategory(item.category);
			const firstPara = item.blocks.find((b) => b.type === "paragraph");
			setEditBodyParagraph(firstPara && firstPara.type === "paragraph" ? firstPara.text : "");
			setEditApproval(item.approvalStatus);
			setEditStatus(item.status === "in_review" ? "in_review" : "draft");
		}
	}, []);
	useEffect(() => {
		loadList();
	}, [loadList]);
	useEffect(() => {
		if (selectedId) loadDetail(selectedId);
	}, [selectedId, loadDetail]);
	const handleCreateDraft = async (e) => {
		e.preventDefault();
		setFeedback(null);
		setSaving(true);
		const slugVal = normalizeSlug(newSlug || newTitle);
		const res = await apiRequest("/api/admin/content", {
			method: "POST",
			body: JSON.stringify({
				type: newType,
				title: newTitle,
				slug: slugVal,
				summary: newSummary,
				category: newCategory,
				legalEntityAttribution: "Stemfield Eduventures Private Limited",
				blocks: newParagraph.trim() ? [{
					type: "paragraph",
					text: newParagraph.trim()
				}] : [],
				seoTitle: `${newTitle} | Stemfield Eduventures`,
				seoDescription: newSummary.slice(0, 155),
				provenanceIds: [PROVENANCE_MANIFEST[0].id],
				approvalStatus: isAdmin ? "source_verified" : "unverified",
				isPreviewFixture: true
			})
		});
		setSaving(false);
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setCreateOpen(false);
			setNewTitle("");
			setNewSlug("");
			setNewSummary("");
			setNewParagraph("");
			setSelectedId(res.data.item.id);
			setFeedback({
				variant: "success",
				text: `Created draft "${res.data.item.title}" (rev 1).`
			});
			await loadList();
		}
	};
	const handleSaveDraft = async () => {
		if (!selectedItem) return;
		setFeedback(null);
		setSaving(true);
		const nextBlocks = selectedItem.blocks.length ? selectedItem.blocks.map((b, idx) => idx === 0 && b.type === "paragraph" ? {
			...b,
			text: editBodyParagraph
		} : b) : [{
			type: "paragraph",
			text: editBodyParagraph
		}];
		const res = await apiRequest(`/api/admin/content/${selectedItem.id}`, {
			method: "PATCH",
			body: JSON.stringify({
				expectedRevision: selectedItem.revision,
				title: editTitle,
				slug: normalizeSlug(editSlug),
				summary: editSummary,
				category: editCategory,
				blocks: nextBlocks,
				status: editStatus,
				...isAdmin ? { approvalStatus: editApproval } : {}
			})
		});
		setSaving(false);
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "success",
				text: `Saved revision ${res.data.item.revision}.`
			});
			await loadList();
			await loadDetail(selectedItem.id);
		}
	};
	const handlePublish = async () => {
		if (!selectedItem) return;
		setFeedback(null);
		setSaving(true);
		const res = await apiRequest(`/api/admin/content/${selectedItem.id}/publish`, {
			method: "POST",
			body: JSON.stringify({
				expectedRevision: selectedItem.revision,
				note: "Published via Administrator Console"
			})
		});
		setSaving(false);
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: res.data.cacheWarning ? "warning" : "success",
				text: res.data.cacheWarning || `Published "${res.data.record.title}" at revision ${res.data.record.revision}.`
			});
			await loadList();
			await loadDetail(selectedItem.id);
			await refreshPublicSnapshot();
		}
	};
	const handleRestore = async (targetRevision) => {
		if (!selectedItem) return;
		setFeedback(null);
		setSaving(true);
		const res = await apiRequest(`/api/admin/content/${selectedItem.id}/restore`, {
			method: "POST",
			body: JSON.stringify({
				targetRevision,
				expectedRevision: selectedItem.revision,
				note: `Restored revision ${targetRevision}`
			})
		});
		setSaving(false);
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "success",
				text: `Restored revision ${targetRevision} into new draft revision ${res.data.item.revision}.`
			});
			await loadList();
			await loadDetail(selectedItem.id);
		}
	};
	const handleArchive = async () => {
		if (!selectedItem) return;
		setArchiveConfirmOpen(false);
		setSaving(true);
		const res = await apiRequest(`/api/admin/content/${selectedItem.id}/archive`, {
			method: "POST",
			body: JSON.stringify({})
		});
		setSaving(false);
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "warning",
				text: `Archived "${res.data.item.title}".`
			});
			await loadList();
			await loadDetail(selectedItem.id);
			await refreshPublicSnapshot();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "type-section text-[var(--fg-primary)]",
					children: "Structured Content CMS"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-[var(--fg-secondary)]",
					children: "Draft, review, publish, restore revisions, and archive records with optimistic revision locking."
				})] }), /* @__PURE__ */ jsxs(Button, {
					onClick: () => setCreateOpen(true),
					children: [/* @__PURE__ */ jsx(Plus, {
						className: "w-4 h-4",
						"aria-hidden": "true"
					}), /* @__PURE__ */ jsx("span", { children: "New Draft" })]
				})]
			}),
			!isAdmin && /* @__PURE__ */ jsx(Alert, {
				variant: "info",
				title: "Editor Role Active",
				children: /* @__PURE__ */ jsx("p", { children: "You can create and edit drafts or move records to review. Publishing, restoring, and archiving require the Administrator role." })
			}),
			feedback && /* @__PURE__ */ jsx(Alert, {
				variant: feedback.variant,
				title: "CMS Operation Update",
				children: /* @__PURE__ */ jsx("p", { children: feedback.text })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ jsxs(Card, {
					className: "lg:col-span-5 p-4 space-y-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: [/* @__PURE__ */ jsx("input", {
							type: "search",
							"aria-label": "Search CMS records",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search drafts...",
							className: "min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm"
						}), /* @__PURE__ */ jsxs("select", {
							"aria-label": "Filter content type",
							value: typeFilter,
							onChange: (e) => setTypeFilter(e.target.value),
							className: "min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm",
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "all",
									children: "All Types"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "article",
									children: "Articles"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "event",
									children: "Events"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "solution",
									children: "Solutions"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "institution",
									children: "Institutions"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "page_section",
									children: "Page Sections"
								})
							]
						})]
					}), /* @__PURE__ */ jsx("div", {
						className: "divide-y divide-[var(--border-hairline)]",
						children: items.map((item) => {
							const selected = item.id === selectedId;
							return /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => setSelectedId(item.id),
								className: `w-full text-left py-3 px-2 rounded transition-colors cursor-pointer ${selected ? "bg-[var(--bg-surface-sage)]" : "hover:bg-[var(--bg-surface-muted)]"}`,
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ jsxs("span", {
											className: "text-xs text-[var(--fg-muted)] uppercase",
											children: [
												item.type,
												" · rev ",
												item.revision
											]
										}), /* @__PURE__ */ jsx(StatusIndicator, {
											tone: item.status === "published" ? "success" : item.status === "archived" ? "danger" : "neutral",
											label: item.status.toUpperCase()
										})]
									}),
									/* @__PURE__ */ jsx("p", {
										className: "font-semibold text-sm text-[var(--fg-primary)] mt-1",
										children: item.title
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs font-mono text-[var(--fg-muted)]",
										children: ["/", item.slug]
									})
								]
							}, item.id);
						})
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-7 space-y-6",
					children: [selectedItem && /* @__PURE__ */ jsxs(Card, {
						className: "space-y-5",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]",
								children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--fg-muted)] font-mono",
									children: [
										"ID: ",
										selectedItem.id,
										" · Revision ",
										selectedItem.revision,
										" · Status:",
										" ",
										selectedItem.status
									]
								}), /* @__PURE__ */ jsx("h2", {
									className: "type-card text-[var(--fg-primary)] mt-0.5",
									children: selectedItem.title
								})] }), /* @__PURE__ */ jsxs(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => void loadDetail(selectedItem.id),
									children: [/* @__PURE__ */ jsx(RefreshCw, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: "Reload Latest" })]
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ jsx(InputField, {
									id: "cms-title",
									label: "Title",
									value: editTitle,
									onChange: (e) => setEditTitle(e.target.value)
								}), /* @__PURE__ */ jsx(InputField, {
									id: "cms-slug",
									label: "Slug",
									value: editSlug,
									onChange: (e) => setEditSlug(e.target.value)
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-1 md:grid-cols-3 gap-4",
								children: [
									/* @__PURE__ */ jsx(InputField, {
										id: "cms-cat",
										label: "Category",
										value: editCategory,
										onChange: (e) => setEditCategory(e.target.value)
									}),
									/* @__PURE__ */ jsx(SelectField, {
										id: "cms-status",
										label: "Workflow State",
										value: editStatus,
										onChange: (e) => setEditStatus(e.target.value),
										options: [{
											value: "draft",
											label: "Draft"
										}, {
											value: "in_review",
											label: "In Review"
										}]
									}),
									/* @__PURE__ */ jsx(SelectField, {
										id: "cms-approval",
										label: "Provenance Approval",
										disabled: !isAdmin,
										value: editApproval,
										onChange: (e) => setEditApproval(e.target.value),
										options: [
											{
												value: "unverified",
												label: "Unverified"
											},
											{
												value: "source_verified",
												label: "Source Verified"
											},
											{
												value: "approved",
												label: "Approved"
											},
											{
												value: "rejected",
												label: "Rejected"
											}
										]
									})
								]
							}),
							/* @__PURE__ */ jsx(TextareaField, {
								id: "cms-summary",
								label: "Executive Summary",
								value: editSummary,
								onChange: (e) => setEditSummary(e.target.value)
							}),
							/* @__PURE__ */ jsx(TextareaField, {
								id: "cms-body",
								label: "Primary Editorial Paragraph",
								value: editBodyParagraph,
								onChange: (e) => setEditBodyParagraph(e.target.value)
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-hairline)]",
								children: [/* @__PURE__ */ jsxs(Button, {
									onClick: handleSaveDraft,
									disabled: saving,
									children: [
										"Save Draft (rev ",
										selectedItem.revision,
										")"
									]
								}), isAdmin && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Button, {
									variant: "secondary",
									onClick: handlePublish,
									disabled: saving,
									children: [/* @__PURE__ */ jsx(Send, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", { children: "Publish Live" })]
								}), /* @__PURE__ */ jsx(Button, {
									variant: "danger",
									onClick: () => setArchiveConfirmOpen(true),
									disabled: saving,
									children: "Archive"
								})] })]
							})
						]
					}), revisions.length > 0 && /* @__PURE__ */ jsxs(Card, {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ jsx(History, {
								className: "w-4 h-4 text-[var(--sf-green)]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsxs("h3", {
								className: "text-base font-semibold text-[var(--fg-primary)]",
								children: [
									"Revision History (",
									revisions.length,
									")"
								]
							})]
						}), /* @__PURE__ */ jsx("div", {
							className: "divide-y divide-[var(--border-hairline)] text-xs",
							children: revisions.map((rev) => /* @__PURE__ */ jsxs("div", {
								className: "py-2.5 flex items-center justify-between gap-4",
								children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
									className: "font-semibold text-[var(--fg-primary)]",
									children: [
										"Revision ",
										rev.revision,
										" · ",
										rev.note
									]
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-[var(--fg-muted)]",
									children: [
										rev.actorEmail,
										" · ",
										rev.createdAt.slice(0, 19).replace("T", " ")
									]
								})] }), isAdmin && selectedItem && rev.revision !== selectedItem.revision && /* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => handleRestore(rev.revision),
									children: "Restore"
								})]
							}, rev.id))
						})]
					})]
				})]
			}),
			/* @__PURE__ */ jsx(AccessibleDialog, {
				open: createOpen,
				onClose: () => setCreateOpen(false),
				title: "Create New CMS Draft",
				children: /* @__PURE__ */ jsxs("form", {
					onSubmit: handleCreateDraft,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsx(SelectField, {
							id: "new-type",
							label: "Content Type",
							value: newType,
							onChange: (e) => setNewType(e.target.value),
							options: [
								{
									value: "article",
									label: "Article"
								},
								{
									value: "event",
									label: "Event"
								},
								{
									value: "solution",
									label: "Solution"
								},
								{
									value: "page_section",
									label: "Page Section"
								}
							]
						}),
						/* @__PURE__ */ jsx(InputField, {
							id: "new-title",
							label: "Title",
							required: true,
							value: newTitle,
							onChange: (e) => {
								setNewTitle(e.target.value);
								if (!newSlug) setNewSlug(normalizeSlug(e.target.value));
							}
						}),
						/* @__PURE__ */ jsx(InputField, {
							id: "new-slug",
							label: "URL Slug",
							required: true,
							value: newSlug,
							onChange: (e) => setNewSlug(e.target.value)
						}),
						/* @__PURE__ */ jsx(InputField, {
							id: "new-cat",
							label: "Category",
							required: true,
							value: newCategory,
							onChange: (e) => setNewCategory(e.target.value)
						}),
						/* @__PURE__ */ jsx(TextareaField, {
							id: "new-sum",
							label: "Summary",
							required: true,
							value: newSummary,
							onChange: (e) => setNewSummary(e.target.value)
						}),
						/* @__PURE__ */ jsx(TextareaField, {
							id: "new-para",
							label: "Editorial Content",
							value: newParagraph,
							onChange: (e) => setNewParagraph(e.target.value)
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex justify-end gap-2 pt-2",
							children: [/* @__PURE__ */ jsx(Button, {
								variant: "secondary",
								onClick: () => setCreateOpen(false),
								children: "Cancel"
							}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								disabled: saving,
								children: "Create Draft"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(AccessibleDialog, {
				open: archiveConfirmOpen,
				onClose: () => setArchiveConfirmOpen(false),
				title: "Archive Content Record?",
				description: "Archiving removes the record from public distribution while retaining its revision history.",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex justify-end gap-2 pt-2",
					children: [/* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						onClick: () => setArchiveConfirmOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ jsx(Button, {
						variant: "danger",
						onClick: handleArchive,
						children: "Confirm Archive"
					})]
				})
			})
		]
	});
}
// src/pages/admin/AdminCatalogPages.tsx
function useAdminCatalog() {
	const [data, setData] = useState(null);
	useEffect(() => {
		apiRequest("/api/admin/catalog").then((res) => {
			if (res.ok) setData(res.data);
		});
	}, []);
	return data;
}
function AdminInstitutionsPage() {
	const data = useAdminCatalog();
	if (!data) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-4",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Ecosystem Institutions"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Verified entity attribution directory and public portal links."
			})] }), /* @__PURE__ */ jsx(LinkButton, {
				to: "/admin/content",
				size: "sm",
				children: "Open CMS Drafts"
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-4",
			children: data.institutions.map((inst) => /* @__PURE__ */ jsxs(Card, {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-xs text-[var(--fg-muted)]",
							children: inst.category
						}), /* @__PURE__ */ jsx(StatusIndicator, {
							tone: "success",
							label: inst.approvalStatus.toUpperCase()
						})]
					}),
					/* @__PURE__ */ jsx("h2", {
						className: "type-card",
						children: inst.name
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-[var(--fg-secondary)]",
						children: inst.legalEntity
					}),
					/* @__PURE__ */ jsx(Link, {
						to: `/ecosystem/${inst.slug}`,
						className: "text-xs font-semibold text-[var(--sf-green)] hover:underline",
						children: "View Public Profile"
					})
				]
			}, inst.id))
		})]
	});
}
function AdminSolutionsPage() {
	const data = useAdminCatalog();
	if (!data) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-4",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Educational Solutions Registry"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Source-backed STEM laboratory, curriculum, and partnership domains."
			})] }), /* @__PURE__ */ jsx(LinkButton, {
				to: "/admin/content",
				size: "sm",
				children: "Edit in Content CMS"
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-4",
			children: data.solutions.map((sol) => /* @__PURE__ */ jsxs(Card, {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-xs text-[var(--fg-muted)]",
							children: sol.category
						}), /* @__PURE__ */ jsx(StatusIndicator, {
							tone: "success",
							label: sol.status.toUpperCase()
						})]
					}),
					/* @__PURE__ */ jsx("h2", {
						className: "type-card",
						children: sol.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-[var(--fg-secondary)]",
						children: sol.summary
					}),
					/* @__PURE__ */ jsx(Link, {
						to: `/solutions/${sol.slug}`,
						className: "text-xs font-semibold text-[var(--sf-green)] hover:underline",
						children: "View Public Page"
					})
				]
			}, sol.id))
		})]
	});
}
function AdminArticlesPage() {
	const data = useAdminCatalog();
	if (!data) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	const articles = data.insights.filter((i) => i.kind !== "event");
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-4",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Articles & Announcements"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Editorial entries currently present in the published repository."
			})] }), /* @__PURE__ */ jsx(LinkButton, {
				to: "/admin/content",
				size: "sm",
				children: "Author New Article"
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "space-y-3",
			children: articles.map((art) => /* @__PURE__ */ jsxs(Card, {
				className: "flex flex-wrap items-center justify-between gap-4 p-5",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsx(StatusIndicator, {
							tone: art.isPreviewFixture ? "warning" : "success",
							label: art.isPreviewFixture ? "Preview Fixture" : "Published"
						}), /* @__PURE__ */ jsx("span", {
							className: "text-xs text-[var(--fg-muted)]",
							children: art.publishedAt.slice(0, 10)
						})]
					}), /* @__PURE__ */ jsx("h2", {
						className: "text-base font-semibold",
						children: art.title
					})]
				}), /* @__PURE__ */ jsx(Link, {
					to: `/insights/${art.slug}`,
					className: "text-xs font-semibold text-[var(--sf-green)] hover:underline",
					children: "Inspect Public Entry"
				})]
			}, art.id))
		})]
	});
}
function AdminEventsPage() {
	const data = useAdminCatalog();
	if (!data) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	const events = data.insights.filter((i) => i.kind === "event");
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-4",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Events & Institutional Forums"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Scheduled workshops, symposia, and preview demonstration events."
			})] }), /* @__PURE__ */ jsx(LinkButton, {
				to: "/admin/content",
				size: "sm",
				children: "Manage in Content CMS"
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "space-y-3",
			children: events.map((ev) => /* @__PURE__ */ jsxs(Card, {
				className: "flex flex-wrap items-center justify-between gap-4 p-5",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsx(StatusIndicator, {
							tone: "info",
							label: (ev.eventState || "upcoming").toUpperCase()
						}), /* @__PURE__ */ jsxs("span", {
							className: "text-xs text-[var(--fg-muted)]",
							children: [
								ev.eventDate,
								" · ",
								ev.eventVenue
							]
						})]
					}), /* @__PURE__ */ jsx("h2", {
						className: "text-base font-semibold",
						children: ev.title
					})]
				}), /* @__PURE__ */ jsx(Link, {
					to: `/insights/${ev.slug}`,
					className: "text-xs font-semibold text-[var(--sf-green)] hover:underline",
					children: "Open Event Brief"
				})]
			}, ev.id))
		})]
	});
}
// src/lib/workflows.ts
var ENQUIRY_TRANSITIONS = {
	received: [
		"under_review",
		"contacted",
		"archived"
	],
	under_review: [
		"contacted",
		"resolved",
		"archived"
	],
	contacted: ["resolved", "archived"],
	resolved: ["archived"],
	archived: []
};
var APPLICATION_TRANSITIONS = {
	submitted: [
		"shortlisted",
		"interviewing",
		"closed",
		"archived"
	],
	shortlisted: [
		"interviewing",
		"closed",
		"archived"
	],
	interviewing: ["closed", "archived"],
	closed: ["archived"],
	archived: []
};
function canTransitionEnquiryStatus(from, to) {
	if (from === to) return true;
	return ENQUIRY_TRANSITIONS[from].includes(to);
}
function canTransitionApplicationStatus(from, to) {
	if (from === to) return true;
	return APPLICATION_TRANSITIONS[from].includes(to);
}
// src/pages/admin/AdminEnquiriesPage.tsx
var ALL_STATUSES = [
	"received",
	"under_review",
	"contacted",
	"resolved",
	"archived"
];
function AdminEnquiriesPage() {
	const [items, setItems] = useState([]);
	const [statusFilter, setStatusFilter] = useState("all");
	const [search, setSearch] = useState("");
	const [noteInputs, setNoteInputs] = useState({});
	const [deleteTarget, setDeleteTarget] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const load = useCallback(async () => {
		const params = new URLSearchParams();
		if (statusFilter !== "all") params.set("status", statusFilter);
		if (search.trim()) params.set("search", search.trim());
		const res = await apiRequest(`/api/admin/enquiries?${params.toString()}`);
		if (res.ok) setItems(res.data.items);
	}, [statusFilter, search]);
	useEffect(() => {
		load();
	}, [load]);
	const handleTransition = async (enq, nextStatus) => {
		setFeedback(null);
		const note = noteInputs[enq.id]?.trim();
		const res = await apiRequest(`/api/admin/enquiries/${enq.id}`, {
			method: "PATCH",
			body: JSON.stringify({
				status: nextStatus,
				...note ? { note } : {}
			})
		});
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "success",
				text: `Updated ${enq.referenceCode} to ${nextStatus}.`
			});
			setNoteInputs((prev) => ({
				...prev,
				[enq.id]: ""
			}));
			await load();
		}
	};
	const handleDelete = async () => {
		if (!deleteTarget) return;
		const res = await apiRequest(`/api/admin/enquiries/${deleteTarget.id}`, { method: "DELETE" });
		setDeleteTarget(null);
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "success",
				text: `Deleted ${deleteTarget.referenceCode} under retention policy.`
			});
			await load();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Partnership & Corporate Enquiries"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Filter enquiries, advance valid workflow states, add staff notes, and enforce retention cleanup."
			})] }),
			feedback && /* @__PURE__ */ jsx(Alert, {
				variant: feedback.variant,
				title: "Enquiry Workflow Update",
				children: /* @__PURE__ */ jsx("p", { children: feedback.text })
			}),
			/* @__PURE__ */ jsxs(Card, {
				className: "p-4 flex flex-col sm:flex-row gap-3",
				children: [/* @__PURE__ */ jsx("input", {
					type: "search",
					"aria-label": "Search enquiries",
					value: search,
					onChange: (e) => setSearch(e.target.value),
					placeholder: "Search reference code, organization, contact...",
					className: "min-h-[40px] flex-1 rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm"
				}), /* @__PURE__ */ jsxs("select", {
					"aria-label": "Filter enquiry status",
					value: statusFilter,
					onChange: (e) => setStatusFilter(e.target.value),
					className: "min-h-[40px] rounded-[var(--radius-control)] border border-[var(--border-strong)] px-3 text-sm",
					children: [/* @__PURE__ */ jsx("option", {
						value: "all",
						children: "All Statuses"
					}), ALL_STATUSES.map((s) => /* @__PURE__ */ jsx("option", {
						value: s,
						children: s
					}, s))]
				})]
			}),
			items.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "No matching enquiries",
				description: "Try clearing search filters or test submitting a demo enquiry on /partnerships."
			}) : /* @__PURE__ */ jsx("div", {
				className: "space-y-4",
				children: items.map((enq) => /* @__PURE__ */ jsxs(Card, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "font-mono text-xs font-semibold text-[var(--fg-primary)]",
											children: enq.referenceCode
										}),
										/* @__PURE__ */ jsx(StatusIndicator, {
											tone: enq.status === "resolved" ? "success" : enq.status === "archived" ? "neutral" : "info",
											label: enq.status.toUpperCase()
										}),
										enq.isDemoSubmission && /* @__PURE__ */ jsx(StatusIndicator, {
											tone: "warning",
											label: "Demo Submission"
										})
									]
								}),
								/* @__PURE__ */ jsxs("h2", {
									className: "type-card mt-1",
									children: [
										enq.organization,
										" — ",
										enq.contactName
									]
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[var(--fg-muted)]",
									children: [
										enq.professionalRole,
										" · ",
										enq.email,
										" · ",
										enq.category,
										enq.relatedSolution ? ` · Solution: ${enq.relatedSolution}` : ""
									]
								})
							] }), /* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => setDeleteTarget(enq),
								"aria-label": `Delete enquiry ${enq.referenceCode}`,
								children: /* @__PURE__ */ jsx(Trash2, { className: "w-4 h-4 text-[var(--status-danger-fg)]" })
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-[var(--fg-secondary)] leading-relaxed bg-[var(--bg-surface-muted)] p-3 rounded-[var(--radius-control)]",
							children: enq.message
						}),
						enq.notes.length > 0 && /* @__PURE__ */ jsxs("div", {
							className: "text-xs text-[var(--fg-muted)] space-y-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-[var(--fg-secondary)]",
								children: "Staff Notes:"
							}), enq.notes.map((n, i) => /* @__PURE__ */ jsx("p", { children: n }, i))]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-3 border-t border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-3",
							children: [/* @__PURE__ */ jsx("div", {
								className: "flex-1",
								children: /* @__PURE__ */ jsx(InputField, {
									id: `note-${enq.id}`,
									label: "Add Review Note (Optional)",
									value: noteInputs[enq.id] || "",
									onChange: (e) => setNoteInputs((prev) => ({
										...prev,
										[enq.id]: e.target.value
									})),
									placeholder: "Record outreach or follow-up note..."
								})
							}), /* @__PURE__ */ jsx("div", {
								className: "flex flex-wrap gap-2",
								children: ALL_STATUSES.filter((st) => st !== enq.status && canTransitionEnquiryStatus(enq.status, st)).map((nextSt) => /* @__PURE__ */ jsxs(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => handleTransition(enq, nextSt),
									children: ["Mark ", nextSt.replace("_", " ")]
								}, nextSt))
							})]
						})
					]
				}, enq.id))
			}),
			/* @__PURE__ */ jsx(AccessibleDialog, {
				open: Boolean(deleteTarget),
				onClose: () => setDeleteTarget(null),
				title: "Delete Enquiry Under Retention Policy?",
				description: `This permanently removes ${deleteTarget?.referenceCode} and records the deletion in the audit log.`,
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex justify-end gap-2 pt-2",
					children: [/* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						onClick: () => setDeleteTarget(null),
						children: "Cancel"
					}), /* @__PURE__ */ jsx(Button, {
						variant: "danger",
						onClick: handleDelete,
						children: "Confirm Retention Deletion"
					})]
				})
			})
		]
	});
}
// src/pages/admin/AdminCareersPage.tsx
var APP_STATUSES = [
	"submitted",
	"shortlisted",
	"interviewing",
	"closed",
	"archived"
];
function AdminCareersPage() {
	const { refreshPublicSnapshot } = useAppData();
	const [jobs, setJobs] = useState([]);
	const [apps, setApps] = useState([]);
	const [createOpen, setCreateOpen] = useState(false);
	const [deleteApp, setDeleteApp] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [title, setTitle] = useState("");
	const [department, setDepartment] = useState("STEM Curriculum & Labs");
	const [location, setLocation] = useState("Jabalpur, MP");
	const [employmentType, setEmploymentType] = useState("Full-time");
	const [summary, setSummary] = useState("");
	const loadAll = useCallback(async () => {
		const [jobsRes, appsRes] = await Promise.all([apiRequest("/api/admin/careers"), apiRequest("/api/admin/applications")]);
		if (jobsRes.ok) setJobs(jobsRes.data.items);
		if (appsRes.ok) setApps(appsRes.data.items);
	}, []);
	useEffect(() => {
		loadAll();
	}, [loadAll]);
	const handleCreateJob = async (e) => {
		e.preventDefault();
		setFeedback(null);
		const res = await apiRequest("/api/admin/careers", {
			method: "POST",
			body: JSON.stringify({
				title,
				slug: normalizeSlug(title),
				department,
				location,
				employmentType,
				summary,
				responsibilities: ["Curriculum and institutional facilitation aligned to STEM pedagogy."],
				qualifications: ["Demonstrated academic or applied STEM facilitation background."],
				vacancyStatus: "open",
				approvalStatus: "source_verified",
				isPreviewFixture: true
			})
		});
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setCreateOpen(false);
			setTitle("");
			setSummary("");
			setFeedback({
				variant: "success",
				text: `Created vacancy "${res.data.item.title}".`
			});
			await loadAll();
			await refreshPublicSnapshot();
		}
	};
	const handleJobStatus = async (job, vacancyStatus) => {
		if ((await apiRequest(`/api/admin/careers/${job.id}`, {
			method: "PATCH",
			body: JSON.stringify({ vacancyStatus })
		})).ok) {
			setFeedback({
				variant: "success",
				text: `Updated "${job.title}" to ${vacancyStatus}.`
			});
			await loadAll();
			await refreshPublicSnapshot();
		}
	};
	const handleAppTransition = async (app, nextStatus) => {
		const res = await apiRequest(`/api/admin/applications/${app.id}`, {
			method: "PATCH",
			body: JSON.stringify({ status: nextStatus })
		});
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "success",
				text: `Moved ${app.referenceCode} to ${nextStatus}.`
			});
			await loadAll();
		}
	};
	const handleDeleteApp = async () => {
		if (!deleteApp) return;
		const res = await apiRequest(`/api/admin/applications/${deleteApp.id}`, { method: "DELETE" });
		setDeleteApp(null);
		if (res.ok) {
			setFeedback({
				variant: "success",
				text: `Deleted application ${deleteApp.referenceCode}.`
			});
			await loadAll();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "type-section",
					children: "Careers & Applicant Management"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-[var(--fg-secondary)]",
					children: "Manage open/closed vacancies and triage structured candidate submissions."
				})] }), /* @__PURE__ */ jsxs(Button, {
					onClick: () => setCreateOpen(true),
					children: [/* @__PURE__ */ jsx(Plus, {
						className: "w-4 h-4",
						"aria-hidden": "true"
					}), /* @__PURE__ */ jsx("span", { children: "Create Vacancy" })]
				})]
			}),
			feedback && /* @__PURE__ */ jsx(Alert, {
				variant: feedback.variant,
				title: "Careers Update",
				children: /* @__PURE__ */ jsx("p", { children: feedback.text })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ jsxs("h2", {
					className: "type-card",
					children: [
						"Vacancy Listings (",
						jobs.length,
						")"
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-4",
					children: jobs.map((job) => /* @__PURE__ */ jsxs(Card, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-xs text-[var(--fg-muted)]",
									children: job.department
								}), /* @__PURE__ */ jsx(StatusIndicator, {
									tone: job.vacancyStatus === "open" ? "success" : "neutral",
									label: job.vacancyStatus.toUpperCase()
								})]
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "font-semibold text-[var(--fg-primary)]",
								children: job.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[var(--fg-secondary)]",
								children: job.summary
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap gap-2 pt-2 border-t border-[var(--border-hairline)]",
								children: [
									job.vacancyStatus !== "open" && /* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => handleJobStatus(job, "open"),
										children: "Open Role"
									}),
									job.vacancyStatus === "open" && /* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => handleJobStatus(job, "closed"),
										children: "Close Role"
									}),
									job.vacancyStatus !== "archived" && /* @__PURE__ */ jsx(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => handleJobStatus(job, "archived"),
										children: "Archive"
									})
								]
							})
						]
					}, job.id))
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-4 pt-4 border-t border-[var(--border-hairline)]",
				children: [/* @__PURE__ */ jsxs("h2", {
					className: "type-card",
					children: [
						"Structured Applications (",
						apps.length,
						")"
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "space-y-4",
					children: apps.map((app) => /* @__PURE__ */ jsxs(Card, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ jsx("span", {
												className: "font-mono text-xs font-semibold",
												children: app.referenceCode
											}),
											/* @__PURE__ */ jsx(StatusIndicator, {
												tone: "info",
												label: app.status.toUpperCase()
											}),
											app.isDemoSubmission && /* @__PURE__ */ jsx(StatusIndicator, {
												tone: "warning",
												label: "Demo Applicant"
											})
										]
									}),
									/* @__PURE__ */ jsxs("h3", {
										className: "font-semibold text-[var(--fg-primary)] mt-1",
										children: [
											app.applicantName,
											" — ",
											app.jobTitle
										]
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[var(--fg-muted)]",
										children: [
											app.email,
											" · ",
											app.currentLocation,
											" · ",
											app.yearsExperience,
											" yrs experience"
										]
									})
								] }), /* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => setDeleteApp(app),
									"aria-label": `Delete application ${app.referenceCode}`,
									children: /* @__PURE__ */ jsx(Trash2, { className: "w-4 h-4 text-[var(--status-danger-fg)]" })
								})]
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[var(--fg-secondary)]",
								children: app.professionalSummary
							}),
							/* @__PURE__ */ jsx("div", {
								className: "flex flex-wrap gap-2 pt-2 border-t border-[var(--border-hairline)]",
								children: APP_STATUSES.filter((st) => st !== app.status && canTransitionApplicationStatus(app.status, st)).map((st) => /* @__PURE__ */ jsxs(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => handleAppTransition(app, st),
									children: ["Move to ", st]
								}, st))
							})
						]
					}, app.id))
				})]
			}),
			/* @__PURE__ */ jsx(AccessibleDialog, {
				open: createOpen,
				onClose: () => setCreateOpen(false),
				title: "Create Vacancy Fixture",
				children: /* @__PURE__ */ jsxs("form", {
					onSubmit: handleCreateJob,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsx(InputField, {
							id: "job-title",
							label: "Role Title",
							required: true,
							value: title,
							onChange: (e) => setTitle(e.target.value)
						}),
						/* @__PURE__ */ jsx(InputField, {
							id: "job-dept",
							label: "Department",
							required: true,
							value: department,
							onChange: (e) => setDepartment(e.target.value)
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ jsx(InputField, {
								id: "job-loc",
								label: "Location",
								required: true,
								value: location,
								onChange: (e) => setLocation(e.target.value)
							}), /* @__PURE__ */ jsx(InputField, {
								id: "job-type",
								label: "Employment Type",
								required: true,
								value: employmentType,
								onChange: (e) => setEmploymentType(e.target.value)
							})]
						}),
						/* @__PURE__ */ jsx(TextareaField, {
							id: "job-sum",
							label: "Role Summary",
							required: true,
							value: summary,
							onChange: (e) => setSummary(e.target.value)
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex justify-end gap-2",
							children: [/* @__PURE__ */ jsx(Button, {
								variant: "secondary",
								onClick: () => setCreateOpen(false),
								children: "Cancel"
							}), /* @__PURE__ */ jsx(Button, {
								type: "submit",
								children: "Create Vacancy"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(AccessibleDialog, {
				open: Boolean(deleteApp),
				onClose: () => setDeleteApp(null),
				title: "Delete Application Under Retention Policy?",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex justify-end gap-2 pt-2",
					children: [/* @__PURE__ */ jsx(Button, {
						variant: "secondary",
						onClick: () => setDeleteApp(null),
						children: "Cancel"
					}), /* @__PURE__ */ jsx(Button, {
						variant: "danger",
						onClick: handleDeleteApp,
						children: "Confirm Deletion"
					})]
				})
			})
		]
	});
}
// src/pages/admin/AdminGovernancePages.tsx
function AdminMediaPage() {
	const [assets, setAssets] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const load = useCallback(async () => {
		const res = await apiRequest("/api/admin/media");
		if (res.ok) setAssets(res.data.items);
	}, []);
	useEffect(() => {
		load();
	}, [load]);
	if (!assets) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	const handleTogglePermission = async (asset) => {
		const nextPerm = asset.usagePermission.includes("Authorized") || asset.usagePermission.includes("Verified") ? "Internal Concept Illustration Only" : "Verified Approved Institutional Asset";
		if ((await apiRequest(`/api/admin/media/${asset.id}`, {
			method: "PATCH",
			body: JSON.stringify({ usagePermission: nextPerm })
		})).ok) {
			setFeedback(`Updated licensing label for "${asset.title}".`);
			await load();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Media & Provenance Registry"
			}), /* @__PURE__ */ jsxs("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: [
					"Inspect verified institutional photography, WebP dimensions, gallery category, branch tags, source URLs, and usage permissions (",
					assets.length,
					" registered assets)."
				]
			})] }),
			feedback && /* @__PURE__ */ jsx(Alert, {
				variant: "success",
				title: "Media Metadata Updated",
				children: /* @__PURE__ */ jsx("p", { children: feedback })
			}),
			/* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-6",
				children: assets.map((m) => /* @__PURE__ */ jsxs(Card, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ jsx(ResilientImage, {
							src: m.path,
							webpSrc: m.webpPath,
							alt: m.altText,
							width: m.width,
							height: m.height,
							aspectClass: "aspect-[16/10]"
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
								className: "text-base font-semibold",
								children: m.title
							}), (m.institution || m.branchTag) && /* @__PURE__ */ jsx("p", {
								className: "text-xs font-medium text-[var(--sf-green)]",
								children: m.institution || m.branchTag
							})] }), /* @__PURE__ */ jsx(StatusIndicator, {
								tone: m.isIllustrativeConcept ? "warning" : "success",
								label: m.isIllustrativeConcept ? "Illustrative Concept" : "Verified Photo"
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[var(--fg-secondary)]",
							children: m.caption
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "text-[11px] text-[var(--fg-muted)] space-y-0.5 bg-[var(--bg-surface-muted)] p-2.5 rounded",
							children: [
								/* @__PURE__ */ jsxs("p", { children: [
									"Category: ",
									/* @__PURE__ */ jsx("strong", { children: m.galleryCategory ?? "General" }),
									" · Branch:",
									" ",
									/* @__PURE__ */ jsx("strong", { children: m.branchTag ?? "Ecosystem" })
								] }),
								/* @__PURE__ */ jsxs("p", { children: [
									"Format: ",
									m.width ?? "?",
									"×",
									m.height ?? "?",
									" ·",
									" ",
									m.optimizationStatus ?? "Local Static Asset"
								] }),
								/* @__PURE__ */ jsxs("p", { children: [
									"Attribution: ",
									m.attribution,
									" · Permission: ",
									m.usagePermission
								] }),
								m.sourceUrl && /* @__PURE__ */ jsxs("p", {
									className: "truncate font-mono",
									children: ["Source: ", m.sourceUrl]
								})
							]
						}),
						/* @__PURE__ */ jsx(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => handleTogglePermission(m),
							children: "Toggle Permission Tag"
						})
					]
				}, m.id))
			})
		]
	});
}
function AdminUsersPage() {
	const [staff, setStaff] = useState(null);
	const [email, setEmail] = useState("");
	const [displayName, setDisplayName] = useState("");
	const [role, setRole] = useState("editor");
	const [feedback, setFeedback] = useState(null);
	const load = useCallback(async () => {
		const res = await apiRequest("/api/admin/users");
		if (res.ok) setStaff(res.data.items);
	}, []);
	useEffect(() => {
		load();
	}, [load]);
	const handleAdd = async (e) => {
		e.preventDefault();
		setFeedback(null);
		const res = await apiRequest("/api/admin/users", {
			method: "POST",
			body: JSON.stringify({
				email,
				displayName,
				role,
				active: true
			})
		});
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setEmail("");
			setDisplayName("");
			setFeedback({
				variant: "success",
				text: `Added ${role} invite for ${email}.`
			});
			await load();
		}
	};
	const handlePatch = async (member, patch) => {
		setFeedback(null);
		const res = await apiRequest(`/api/admin/users/${member.uid}`, {
			method: "PATCH",
			body: JSON.stringify(patch)
		});
		if (!res.ok) setFeedback({
			variant: "danger",
			text: res.error.message
		});
		else {
			setFeedback({
				variant: "success",
				text: `Updated staff account ${member.email}.`
			});
			await load();
		}
	};
	if (!staff) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Staff & Role Management"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Explicit invitation whitelist and server-enforced last-administrator protection."
			})] }),
			feedback && /* @__PURE__ */ jsx(Alert, {
				variant: feedback.variant,
				title: "Staff Registry Update",
				children: /* @__PURE__ */ jsx("p", { children: feedback.text })
			}),
			/* @__PURE__ */ jsxs(Card, {
				className: "space-y-4",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "type-card",
					children: "Invite Staff Member"
				}), /* @__PURE__ */ jsxs("form", {
					onSubmit: handleAdd,
					className: "grid grid-cols-1 md:grid-cols-4 gap-3 items-end",
					children: [
						/* @__PURE__ */ jsx(InputField, {
							id: "st-email",
							type: "email",
							label: "Google Email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value)
						}),
						/* @__PURE__ */ jsx(InputField, {
							id: "st-name",
							label: "Display Name",
							required: true,
							value: displayName,
							onChange: (e) => setDisplayName(e.target.value)
						}),
						/* @__PURE__ */ jsx(SelectField, {
							id: "st-role",
							label: "Role",
							value: role,
							onChange: (e) => setRole(e.target.value),
							options: [{
								value: "editor",
								label: "Editor"
							}, {
								value: "administrator",
								label: "Administrator"
							}]
						}),
						/* @__PURE__ */ jsxs(Button, {
							type: "submit",
							children: [/* @__PURE__ */ jsx(UserPlus, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Add Staff" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsx(Card, {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ jsxs("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ jsx("thead", {
						className: "border-b border-[var(--border-hairline)] text-xs text-[var(--fg-muted)]",
						children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", {
								className: "py-2 pr-4",
								children: "Staff Member"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "py-2 pr-4",
								children: "Email"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "py-2 pr-4",
								children: "Role"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "py-2 pr-4",
								children: "Status"
							}),
							/* @__PURE__ */ jsx("th", {
								className: "py-2",
								children: "Actions"
							})
						] })
					}), /* @__PURE__ */ jsx("tbody", {
						className: "divide-y divide-[var(--border-hairline)]",
						children: staff.map((m) => /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-3 pr-4 font-medium",
								children: m.displayName
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-3 pr-4 text-[var(--fg-secondary)]",
								children: m.email
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-3 pr-4 capitalize",
								children: m.role
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-3 pr-4",
								children: /* @__PURE__ */ jsx(StatusIndicator, {
									tone: m.active ? "success" : "danger",
									label: m.active ? "ACTIVE" : "INACTIVE"
								})
							}),
							/* @__PURE__ */ jsxs("td", {
								className: "py-3 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => handlePatch(m, { role: m.role === "administrator" ? "editor" : "administrator" }),
									children: m.role === "administrator" ? "Demote to Editor" : "Promote to Admin"
								}), /* @__PURE__ */ jsx(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => handlePatch(m, { active: !m.active }),
									children: m.active ? "Deactivate" : "Activate"
								})]
							})
						] }, m.uid))
					})]
				})
			})
		]
	});
}
function AdminAuditPage() {
	const [logs, setLogs] = useState(null);
	useEffect(() => {
		apiRequest("/api/admin/audit").then((res) => {
			if (res.ok) setLogs(res.data.items);
		});
	}, []);
	if (!logs) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
			className: "type-section",
			children: "Governance Audit Log"
		}), /* @__PURE__ */ jsx("p", {
			className: "text-sm text-[var(--fg-secondary)]",
			children: "Immutable-style activity log covering authentication, CMS mutations, enquiry triage, and staff updates."
		})] }), /* @__PURE__ */ jsx(Card, {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ jsxs("table", {
				className: "w-full text-left text-xs",
				children: [/* @__PURE__ */ jsx("thead", {
					className: "border-b border-[var(--border-hairline)] text-[var(--fg-muted)]",
					children: /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("th", {
							className: "py-2 pr-4",
							children: "Timestamp"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "py-2 pr-4",
							children: "Action"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "py-2 pr-4",
							children: "Actor"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "py-2 pr-4",
							children: "Role"
						}),
						/* @__PURE__ */ jsx("th", {
							className: "py-2",
							children: "Summary"
						})
					] })
				}), /* @__PURE__ */ jsx("tbody", {
					className: "divide-y divide-[var(--border-hairline)]",
					children: logs.map((l) => /* @__PURE__ */ jsxs("tr", { children: [
						/* @__PURE__ */ jsx("td", {
							className: "py-2.5 pr-4 font-mono text-[var(--fg-muted)] whitespace-nowrap",
							children: l.createdAt.slice(0, 19).replace("T", " ")
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2.5 pr-4",
							children: /* @__PURE__ */ jsx(StatusIndicator, {
								tone: "neutral",
								label: l.action
							})
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2.5 pr-4",
							children: l.actorEmail
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2.5 pr-4 capitalize",
							children: l.actorRole
						}),
						/* @__PURE__ */ jsx("td", {
							className: "py-2.5",
							children: l.summary
						})
					] }, l.id))
				})]
			})
		})]
	});
}
function AdminSettingsPage() {
	const { refreshPublicSnapshot } = useAppData();
	const [settings, setSettings] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const load = useCallback(async () => {
		const res = await apiRequest("/api/admin/settings");
		if (res.ok) setSettings(res.data.settings);
	}, []);
	useEffect(() => {
		load();
	}, [load]);
	if (!settings) return /* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" });
	const update = async (patch) => {
		const res = await apiRequest("/api/admin/settings", {
			method: "PATCH",
			body: JSON.stringify(patch)
		});
		if (res.ok) {
			setSettings(res.data.settings);
			setFeedback("Updated governance settings.");
			await refreshPublicSnapshot();
		}
	};
	const retryCache = async () => {
		const res = await apiRequest("/api/admin/cache/retry", {
			method: "POST",
			body: JSON.stringify({})
		});
		if (res.ok) {
			setSettings(res.data.settings);
			setFeedback("Public snapshot cache invalidation completed.");
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
				className: "type-section",
				children: "Governance & Release Settings"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[var(--fg-secondary)]",
				children: "Control preview vs approved corporate publication mode, live submission gating, and cache invalidation recovery."
			})] }),
			feedback && /* @__PURE__ */ jsx(Alert, {
				variant: "success",
				title: "Settings Saved",
				children: /* @__PURE__ */ jsx("p", { children: feedback })
			}),
			/* @__PURE__ */ jsxs(Card, {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-base font-semibold",
							children: "Company Approval Mode"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-[var(--fg-secondary)]",
							children: [
								"Current mode: ",
								/* @__PURE__ */ jsx("code", { children: settings.companyApprovalMode }),
								". Switching to approved_production hides preview fixtures from public pages."
							]
						})] }), /* @__PURE__ */ jsxs(Button, {
							variant: "secondary",
							onClick: () => update({ companyApprovalMode: settings.companyApprovalMode === "preview_concept" ? "approved_production" : "preview_concept" }),
							children: [
								"Switch to",
								" ",
								settings.companyApprovalMode === "preview_concept" ? "approved_production" : "preview_concept"
							]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-base font-semibold",
							children: "Live Personal-Data Collection"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-[var(--fg-secondary)]",
							children: [
								"Currently ",
								/* @__PURE__ */ jsx("strong", { children: settings.liveFormsEnabled ? "ENABLED" : "DISABLED" }),
								". Keep disabled until company authorization & privacy policies are signed off."
							]
						})] }), /* @__PURE__ */ jsxs(Button, {
							variant: settings.liveFormsEnabled ? "danger" : "primary",
							onClick: () => update({ liveFormsEnabled: !settings.liveFormsEnabled }),
							children: [/* @__PURE__ */ jsx(ShieldAlert, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: settings.liveFormsEnabled ? "Disable Live Forms" : "Enable Live Forms" })]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-base font-semibold",
							children: "Public Cache Invalidation"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-xs text-[var(--fg-secondary)]",
							children: [
								"Last invalidated: ",
								settings.cacheLastInvalidatedAt,
								" · Pending retry:",
								" ",
								settings.cacheInvalidationPending ? "Yes" : "No"
							]
						})] }), /* @__PURE__ */ jsxs(Button, {
							variant: "secondary",
							onClick: retryCache,
							children: [/* @__PURE__ */ jsx(RefreshCw, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: "Retry Cache Invalidation" })]
						})]
					})
				]
			})
		]
	});
}
// src/App.tsx
function resolveRouteSeoAndStatus(pathname, snapshot, baseUrl) {
	const cleanPath = pathname.split("?")[0].replace(/\/+$/, "") || "/";
	if (cleanPath === "/") return {
		status: 200,
		seo: {
			title: "Stemfield Eduventures — Education Beyond Boundaries",
			description: "Corporate digital headquarters for Stemfield Eduventures Private Limited. Exploring educational ecosystems, STEM learning solutions, and institutional innovation.",
			canonicalPath: "/",
			structuredData: buildOrganizationJsonLd(baseUrl)
		}
	};
	if (cleanPath === "/about") return {
		status: 200,
		seo: {
			title: "About & Governance | Stemfield Eduventures Private Limited",
			description: "Corporate governance, statutory entity attribution, and educational ecosystem context for Stemfield Eduventures Private Limited.",
			canonicalPath: "/about"
		}
	};
	if (cleanPath === "/ecosystem") return {
		status: 200,
		seo: {
			title: "Educational Ecosystem | Stemfield Eduventures",
			description: "Directory of publicly researched schools, academies, and STEM innovation hubs carrying Stemfield branding with transparent legal entity attribution.",
			canonicalPath: "/ecosystem"
		}
	};
	if (cleanPath.startsWith("/ecosystem/")) {
		const slug = cleanPath.slice(11);
		const inst = snapshot.institutions.find((i) => i.slug === slug);
		if (!inst) return {
			status: 404,
			seo: {
				title: "Institution Not Found | Stemfield Eduventures",
				description: "The requested ecosystem initiative profile was not found.",
				canonicalPath: cleanPath,
				noindex: true
			}
		};
		return {
			status: 200,
			seo: {
				title: `${inst.name} | Ecosystem Profile — Stemfield Eduventures`,
				description: inst.summary,
				canonicalPath: `/ecosystem/${inst.slug}`
			}
		};
	}
	if (cleanPath === "/solutions") return {
		status: 200,
		seo: {
			title: "Institutional Solutions | Stemfield Eduventures",
			description: "Source-backed STEM laboratories, robotics workshops, aerodynamics awareness, and educator capacity frameworks.",
			canonicalPath: "/solutions"
		}
	};
	if (cleanPath.startsWith("/solutions/")) {
		const slug = cleanPath.slice(11);
		const sol = snapshot.solutions.find((s) => s.slug === slug);
		if (!sol) return {
			status: 404,
			seo: {
				title: "Solution Not Found | Stemfield Eduventures",
				description: "The requested educational solution framework was not found.",
				canonicalPath: cleanPath,
				noindex: true
			}
		};
		return {
			status: 200,
			seo: {
				title: `${sol.title} | Institutional Solutions — Stemfield Eduventures`,
				description: sol.summary,
				canonicalPath: `/solutions/${sol.slug}`
			}
		};
	}
	if (cleanPath === "/innovation") return {
		status: 200,
		seo: {
			title: "STEM Innovation Showcase | Stemfield Eduventures",
			description: "Interactive keyboard-accessible STEM engineering modules across robotics, aerodynamics, circuits, AI perception, and orbital mathematics.",
			canonicalPath: "/innovation"
		}
	};
	if (cleanPath.startsWith("/innovation/")) {
		const slug = cleanPath.slice(12);
		const proj = snapshot.projects.find((p) => p.slug === slug);
		if (!proj) return {
			status: 404,
			seo: {
				title: "Innovation Module Not Found | Stemfield Eduventures",
				description: "The requested STEM innovation module was not found.",
				canonicalPath: cleanPath,
				noindex: true
			}
		};
		return {
			status: 200,
			seo: {
				title: `${proj.title} | STEM Innovation — Stemfield Eduventures`,
				description: proj.summary,
				canonicalPath: `/innovation/${proj.slug}`
			}
		};
	}
	if (cleanPath === "/partnerships") return {
		status: 200,
		seo: {
			title: "Institutional Partnerships | Stemfield Eduventures",
			description: "Structured institutional collaboration workflow and partnership enquiry form.",
			canonicalPath: "/partnerships"
		}
	};
	if (cleanPath === "/contact") return {
		status: 200,
		seo: {
			title: "Contact & Corporate Disclosure | Stemfield Eduventures",
			description: "Official entity disclosure and structured corporate enquiry submission for Stemfield Eduventures Private Limited.",
			canonicalPath: "/contact"
		}
	};
	if (cleanPath === "/insights") return {
		status: 200,
		seo: {
			title: "Insights & Events | Stemfield Eduventures",
			description: "Institutional briefings, educational essays, and event updates.",
			canonicalPath: "/insights"
		}
	};
	if (cleanPath.startsWith("/insights/")) {
		const slug = cleanPath.slice(10);
		const item = snapshot.insights.find((i) => i.slug === slug);
		if (!item) return {
			status: 404,
			seo: {
				title: "Insight Not Found | Stemfield Eduventures",
				description: "The requested article or event briefing was not found.",
				canonicalPath: cleanPath,
				noindex: true
			}
		};
		return {
			status: 200,
			seo: {
				title: `${item.title} | Insights — Stemfield Eduventures`,
				description: item.summary,
				canonicalPath: `/insights/${item.slug}`,
				ogType: "article"
			}
		};
	}
	if (cleanPath === "/careers") return {
		status: 200,
		seo: {
			title: "Careers | Stemfield Eduventures",
			description: "Structured role postings and career opportunities in STEM curriculum and academic facilitation.",
			canonicalPath: "/careers"
		}
	};
	if (cleanPath.startsWith("/careers/")) {
		const slug = cleanPath.slice(9);
		const job = snapshot.jobs.find((j) => j.slug === slug);
		if (!job) return {
			status: 404,
			seo: {
				title: "Vacancy Not Found | Stemfield Eduventures",
				description: "The requested vacancy was not found.",
				canonicalPath: cleanPath,
				noindex: true
			}
		};
		return {
			status: 200,
			seo: {
				title: `${job.title} | Careers — Stemfield Eduventures`,
				description: job.summary,
				canonicalPath: `/careers/${job.slug}`
			}
		};
	}
	if (cleanPath === "/search") return {
		status: 200,
		seo: {
			title: "Search | Stemfield Eduventures",
			description: "Search published institutions, solutions, STEM modules, and insights.",
			canonicalPath: "/search",
			noindex: true
		}
	};
	if (cleanPath === "/privacy") return {
		status: 200,
		seo: {
			title: "Provisional Privacy Notice | Stemfield Eduventures",
			description: "Provisional privacy governance structure pending official legal review.",
			canonicalPath: "/privacy"
		}
	};
	if (cleanPath === "/terms") return {
		status: 200,
		seo: {
			title: "Provisional Terms of Use | Stemfield Eduventures",
			description: "Provisional terms of use pending official legal counsel review.",
			canonicalPath: "/terms"
		}
	};
	if (cleanPath === "/dev/design-system") return {
		status: 200,
		seo: {
			title: "Design System Reference | Stemfield Eduventures",
			description: "Internal design system token and component reference.",
			canonicalPath: "/dev/design-system",
			noindex: true
		}
	};
	if ([
		"/admin",
		"/admin/login",
		"/admin/content",
		"/admin/institutions",
		"/admin/solutions",
		"/admin/articles",
		"/admin/events",
		"/admin/enquiries",
		"/admin/careers",
		"/admin/media",
		"/admin/users",
		"/admin/audit",
		"/admin/settings"
	].includes(cleanPath)) return {
		status: 200,
		seo: {
			title: "Governance Portal | Stemfield Eduventures",
			description: "Authorized staff CMS and governance portal.",
			canonicalPath: cleanPath,
			noindex: true
		}
	};
	return {
		status: 404,
		seo: {
			title: "Page Not Found (404) | Stemfield Eduventures",
			description: "The requested page or resource could not be found.",
			canonicalPath: cleanPath,
			noindex: true
		}
	};
}
function PublicLayoutOutlet() {
	return /* @__PURE__ */ jsx(PublicLayout, { children: /* @__PURE__ */ jsx(Outlet, {}) });
}
function RouteSeoAndScrollSync() {
	const { pathname } = useLocation();
	const { snapshot } = useAppData();
	useEffect(() => {
		const baseUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
		const { seo } = resolveRouteSeoAndStatus(pathname, snapshot, baseUrl);
		document.title = seo.title;
		window.scrollTo({
			top: 0,
			behavior: "auto"
		});
	}, [pathname, snapshot]);
	return null;
}
function App() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(RouteSeoAndScrollSync, {}), /* @__PURE__ */ jsxs(Routes, { children: [
		/* @__PURE__ */ jsxs(Route, {
			element: /* @__PURE__ */ jsx(PublicLayoutOutlet, {}),
			children: [
				/* @__PURE__ */ jsx(Route, {
					path: "/",
					element: /* @__PURE__ */ jsx(HomePage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/about",
					element: /* @__PURE__ */ jsx(AboutPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/ecosystem",
					element: /* @__PURE__ */ jsx(EcosystemPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/ecosystem/:slug",
					element: /* @__PURE__ */ jsx(EcosystemDetailPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/solutions",
					element: /* @__PURE__ */ jsx(SolutionsPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/solutions/:slug",
					element: /* @__PURE__ */ jsx(SolutionDetailPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/innovation",
					element: /* @__PURE__ */ jsx(InnovationPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/innovation/:slug",
					element: /* @__PURE__ */ jsx(InnovationDetailPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/partnerships",
					element: /* @__PURE__ */ jsx(PartnershipsPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/contact",
					element: /* @__PURE__ */ jsx(ContactPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/insights",
					element: /* @__PURE__ */ jsx(InsightsPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/insights/:slug",
					element: /* @__PURE__ */ jsx(InsightDetailPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/careers",
					element: /* @__PURE__ */ jsx(CareersPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/careers/:slug",
					element: /* @__PURE__ */ jsx(CareerDetailPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/search",
					element: /* @__PURE__ */ jsx(SearchPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/privacy",
					element: /* @__PURE__ */ jsx(PrivacyPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/terms",
					element: /* @__PURE__ */ jsx(TermsPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "/dev/design-system",
					element: /* @__PURE__ */ jsx(DesignSystemPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "*",
					element: /* @__PURE__ */ jsx(NotFoundPage, {})
				})
			]
		}),
		/* @__PURE__ */ jsx(Route, {
			path: "/admin/login",
			element: /* @__PURE__ */ jsx(AdminLoginPage, {})
		}),
		/* @__PURE__ */ jsxs(Route, {
			path: "/admin",
			element: /* @__PURE__ */ jsx(AdminLayout, { requireAdmin: false }),
			children: [
				/* @__PURE__ */ jsx(Route, {
					index: true,
					element: /* @__PURE__ */ jsx(AdminDashboardPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "content",
					element: /* @__PURE__ */ jsx(AdminContentPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "institutions",
					element: /* @__PURE__ */ jsx(AdminInstitutionsPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "solutions",
					element: /* @__PURE__ */ jsx(AdminSolutionsPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "articles",
					element: /* @__PURE__ */ jsx(AdminArticlesPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "events",
					element: /* @__PURE__ */ jsx(AdminEventsPage, {})
				})
			]
		}),
		/* @__PURE__ */ jsxs(Route, {
			path: "/admin",
			element: /* @__PURE__ */ jsx(AdminLayout, { requireAdmin: true }),
			children: [
				/* @__PURE__ */ jsx(Route, {
					path: "enquiries",
					element: /* @__PURE__ */ jsx(AdminEnquiriesPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "careers",
					element: /* @__PURE__ */ jsx(AdminCareersPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "media",
					element: /* @__PURE__ */ jsx(AdminMediaPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "users",
					element: /* @__PURE__ */ jsx(AdminUsersPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "audit",
					element: /* @__PURE__ */ jsx(AdminAuditPage, {})
				}),
				/* @__PURE__ */ jsx(Route, {
					path: "settings",
					element: /* @__PURE__ */ jsx(AdminSettingsPage, {})
				})
			]
		})
	] })] });
}
// src/entry-server.tsx
function renderApp(url, initialSnapshot, baseUrl) {
	const { status, seo } = resolveRouteSeoAndStatus(url, initialSnapshot, baseUrl);
	return {
		html: renderToString(/* @__PURE__ */ jsx(StaticRouter, {
			location: url,
			children: /* @__PURE__ */ jsx(ThreePreferencesProvider, { children: /* @__PURE__ */ jsx(AppDataProvider, {
				initialSnapshot,
				children: /* @__PURE__ */ jsx(App, {})
			}) })
		})),
		status,
		seo
	};
}
export { renderApp, computeLissajous3DPoints as t };
