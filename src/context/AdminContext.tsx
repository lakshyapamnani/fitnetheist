import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  AdminRole, 
  Lead, 
  LeadStatus, 
  LeadSource, 
  LeadTag, 
  Customer, 
  ClientCheckIn,
  ClientCoachNote,
  Order, 
  Invoice,
  InvoiceStatus,
  Subscription, 
  CMSPage, 
  CMSSection, 
  BlogPost, 
  FAQItem, 
  MediaItem, 
  NavigationItem, 
  SEOConfig, 
  AuditLog, 
  AdminNotification,
  LeadScoringRules,
  OrderStatus,
  SubscriptionStatus,
  PACKAGE_CATALOG,
  findPackageOption,
  getLocalDateString,
  calculateEndDateFromPackage
} from '../types/admin';
import {
  AdminDietPlan,
  DailyDietTrackingRecord
} from '../types';
import {
  INITIAL_LEADS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_INVOICES,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_CMS_PAGES,
  INITIAL_BLOG_POSTS,
  INITIAL_FAQS,
  INITIAL_MEDIA_LIBRARY,
  INITIAL_NAVIGATION_ITEMS,
  INITIAL_SEO_CONFIG,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_LEAD_SCORING_RULES
} from '../data/adminInitialData';
import {
  saveLeadToRealtimeDb,
  deleteLeadFromRealtimeDb,
  listenToRealtimeLeads,
  saveCustomerToRealtimeDb,
  listenToRealtimeCustomers,
  saveInvoiceToRealtimeDb,
  deleteInvoiceFromRealtimeDb,
  listenToRealtimeInvoices,
  CoachingConsentRecord,
  listenToRealtimeConsentForms,
  updateConsentFormStatusInRealtimeDb,
  deleteConsentFormFromRealtimeDb,
  saveConsentFormToRealtimeDb,
  saveCustomDietPlanToRealtimeDb,
  deleteCustomDietPlanFromRealtimeDb,
  listenToRealtimeCustomDietPlans,
  saveDietPlanToRealtimeDb,
  listenToDailyDietTracking,
  saveTestimonialToRealtimeDb,
  deleteTestimonialFromRealtimeDb,
  listenToRealtimeTestimonials
} from '../services/firebase';

export type AdminSubtab = 
  | 'dashboard'
  | 'plans'
  | 'cms'
  | 'leads'
  | 'leads-detail'
  | 'clients'
  | 'clients-detail'
  | 'consent-forms'
  | 'exercise-bank'
  | 'workouts'
  | 'exercises'
  | 'invoices'
  | 'customers'
  | 'challenges'
  | 'diets'
  | 'foods'
  | 'transformations'
  | 'testimonials'
  | 'users'
  | 'orders'
  | 'subscriptions'
  | 'payments'
  | 'cms-pages'
  | 'cms-sections'
  | 'cms-media'
  | 'cms-blog'
  | 'cms-faq'
  | 'cms-navigation'
  | 'cms-seo'
  | 'activity'
  | 'settings';

interface AdminContextType {
  // Authentication & Access control
  isAdminAuthenticated: boolean;
  adminLogin: (username: string, password: string, remember?: boolean) => boolean;
  adminLogout: () => void;
  currentRole: AdminRole;
  setCurrentRole: (role: AdminRole) => void;
  activeSubtab: AdminSubtab;
  setActiveSubtab: (tab: AdminSubtab) => void;
  selectedLeadId: string | null;
  setSelectedLeadId: (id: string | null) => void;
  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;
  
  // Invoices & Receipts
  invoices: Invoice[];
  createInvoice: (invoice: Invoice) => void;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  deleteInvoice: (id: string) => void;
  
  // Leads CRM
  leads: Lead[];
  scoringRules: LeadScoringRules;
  updateScoringRules: (newRules: Partial<LeadScoringRules>) => void;
  trackLeadEvent: (
    eventType: string,
    payload?: {
      source?: string;
      details?: string;
      [key: string]: any;
    }
  ) => void;
  captureLead: (data: {
    name: string;
    email: string;
    phone?: string;
    source: LeadSource;
    goal?: any;
    dietType?: any;
    preferredCuisine?: any;
    age?: number;
    sex?: 'male' | 'female';
    heightCm?: number;
    weightKg?: number;
    activityLevel?: any;
    calculatedCalories?: number;
    challengeInterest?: string;
    packageName?: string;
    packageCategory?: string;
    packagePrice?: number;
    workoutPreferences?: any;
    dietPreferences?: any;
    customNote?: string;
  }) => Lead;
  updateLead: (leadId: string, updates: Partial<Lead>, note?: string) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus, note?: string) => void;
  assignLead: (leadId: string, assignedTo: string) => void;
  addLeadNote: (leadId: string, noteText: string) => void;
  scheduleFollowUp: (leadId: string, date: string, type: 'CALL' | 'WHATSAPP' | 'EMAIL' | 'MEETING', notes: string) => void;
  toggleLeadTag: (leadId: string, tag: LeadTag) => void;
  deleteLead: (leadId: string) => void;

  // Customers & Clients Management
  customers: Customer[];
  addCustomer: (data: Partial<Customer>) => Customer;
  convertLeadToCustomer: (leadId: string, clientDetails?: Partial<Customer>) => Customer;
  convertLeadToClient: (leadId: string, clientDetails?: Partial<Customer>) => Customer;
  updateCustomer: (customerId: string, data: Partial<Customer>) => void;
  deleteCustomer: (customerId: string) => void;
  addClientCheckIn: (customerId: string, checkIn: Omit<ClientCheckIn, 'id'>) => void;
  addClientCoachNote: (customerId: string, note: Omit<ClientCoachNote, 'id' | 'createdAt'>) => void;

  // Admin Diet Plans & Client Daily Tracking
  customDietPlans: AdminDietPlan[];
  saveCustomDietPlan: (plan: AdminDietPlan) => void;
  deleteCustomDietPlan: (id: string) => void;
  assignDietPlanToClient: (client: { id: string; name: string; email?: string } | string, plan: AdminDietPlan | string) => void;
  dailyDietTrackingByClient: Record<string, Record<string, DailyDietTrackingRecord>>;

  // Orders & Subscriptions
  orders: Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  subscriptions: Subscription[];
  updateSubscriptionStatus: (subId: string, status: SubscriptionStatus) => void;

  // CMS
  cmsPages: CMSPage[];
  activePage: CMSPage;
  toggleSection: (pageId: string, sectionId: string) => void;
  reorderSection: (pageId: string, sectionId: string, direction: 'UP' | 'DOWN') => void;
  updateSection: (pageId: string, sectionId: string, updates: Partial<CMSSection>) => void;
  savePageDraft: (pageId: string) => void;
  publishPage: (pageId: string) => void;
  
  // Blog CMS
  blogPosts: BlogPost[];
  saveBlogPost: (post: Partial<BlogPost>) => void;
  deleteBlogPost: (id: string) => void;

  // FAQ CMS
  faqs: FAQItem[];
  saveFaq: (faq: Partial<FAQItem>) => void;
  deleteFaq: (id: string) => void;

  // Media Library
  mediaLibrary: MediaItem[];
  addMediaItem: (item: Omit<MediaItem, 'id' | 'uploadDate'>) => void;
  deleteMediaItem: (id: string) => void;

  // Navigation & SEO
  navItems: NavigationItem[];
  updateNavItems: (items: NavigationItem[]) => void;
  seoConfig: SEOConfig;
  updateSeoConfig: (config: Partial<SEOConfig>) => void;

  // Audit Logs & Notifications
  auditLogs: AuditLog[];
  logAuditAction: (action: string, targetResource: string, oldValue?: string, newValue?: string) => void;
  notifications: AdminNotification[];
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Testimonials queue
  testimonials: {
    id: string;
    name: string;
    photo: string;
    quote: string;
    goal: string;
    challengeName: string;
    rating: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    submittedDate: string;
  }[];
  updateTestimonialStatus: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  updateTestimonial: (id: string, updates: Partial<{
    name: string;
    photo: string;
    quote: string;
    goal: string;
    challengeName: string;
    rating: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
  }>) => void;
  addTestimonial: (testimonial: {
    name: string;
    photo: string;
    quote: string;
    goal: string;
    challengeName: string;
    rating: number;
    status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  }) => void;
  deleteTestimonial: (id: string) => void;

  // Consent Forms & Signed Agreements
  consentForms: CoachingConsentRecord[];
  submitConsentForm: (consent: CoachingConsentRecord) => Promise<void>;
  updateConsentFormStatus: (id: string, status: 'SIGNED' | 'VERIFIED' | 'REVIEWED', notes?: string) => Promise<void>;
  deleteConsentForm: (id: string) => Promise<void>;
}

const INITIAL_CUSTOM_DIET_PLANS: AdminDietPlan[] = [
  {
    id: 'diet_tpl_indian_veg_1800',
    name: '1800 kcal Indian Vegetarian Fat Loss & Postpartum Protocol',
    description: 'High-protein Indian vegetarian nutrition blueprint designed for sustainable fat loss, hormone balance, and postpartum recovery.',
    targetDailyCalories: 1800,
    totalDailyCalories: 1810,
    totalDailyProtein: 118,
    totalDailyCarbs: 182,
    totalDailyFat: 58,
    dietType: 'VEGETARIAN',
    isTemplate: true,
    createdAt: '2026-10-01T08:00:00.000Z',
    updatedAt: '2026-10-01T08:00:00.000Z',
    coachNotes: 'Drink 3.5L water daily. Take 15-min walk after lunch and dinner.',
    meals: [
      {
        id: 'meal_bf_1',
        name: 'Breakfast',
        category: 'BREAKFAST',
        scheduledTime: '08:30 AM',
        notes: 'High protein morning kickstart with slow-digesting carbs.',
        totalCalories: 440,
        totalProtein: 32,
        totalCarbs: 48,
        totalFat: 12,
        items: [
          {
            id: 'dfi_101',
            name: 'Moong Dal Chilla with Paneer Stuffing',
            serving: '2 medium chillas + 60g grated low-fat paneer',
            quantity: 1,
            calories: 320,
            protein: 24,
            carbs: 34,
            fat: 9
          },
          {
            id: 'dfi_102',
            name: 'Greek Yogurt / Hung Curd + Mint Chutney',
            serving: '100g bowl',
            quantity: 1,
            calories: 120,
            protein: 8,
            carbs: 14,
            fat: 3
          }
        ]
      },
      {
        id: 'meal_ln_1',
        name: 'Lunch',
        category: 'LUNCH',
        scheduledTime: '01:30 PM',
        notes: 'Balanced macro plate with fiber-rich salad.',
        totalCalories: 540,
        totalProtein: 34,
        totalCarbs: 62,
        totalFat: 16,
        items: [
          {
            id: 'dfi_103',
            name: 'Multigrain / Whole Wheat Roti',
            serving: '2 medium rotis (60g flour)',
            quantity: 2,
            calories: 210,
            protein: 7,
            carbs: 42,
            fat: 2
          },
          {
            id: 'dfi_104',
            name: 'Soya Chunk & Matar Bhurji / Subzi',
            serving: '50g raw weight soya chunks cooked',
            quantity: 1,
            calories: 240,
            protein: 25,
            carbs: 15,
            fat: 8
          },
          {
            id: 'dfi_105',
            name: 'Cucumber, Tomato & Carrot Salad + 1 tsp Desi Ghee',
            serving: '1 large bowl + 5g ghee',
            quantity: 1,
            calories: 90,
            protein: 2,
            carbs: 5,
            fat: 6
          }
        ]
      },
      {
        id: 'meal_sn_1',
        name: 'Evening Pre-Workout Snack',
        category: 'SNACK',
        scheduledTime: '05:00 PM',
        notes: 'Clean energy & amino acid support before training.',
        totalCalories: 310,
        totalProtein: 26,
        totalCarbs: 32,
        totalFat: 8,
        items: [
          {
            id: 'dfi_106',
            name: 'Whey Protein Isolate Shake (in Water)',
            serving: '1 scoop (30g)',
            quantity: 1,
            calories: 120,
            protein: 24,
            carbs: 2,
            fat: 1
          },
          {
            id: 'dfi_107',
            name: 'Roasted Makhana (Foxnuts) + 6 Soaked Almonds',
            serving: '30g makhana + 6 almonds',
            quantity: 1,
            calories: 190,
            protein: 2,
            carbs: 30,
            fat: 7
          }
        ]
      },
      {
        id: 'meal_dn_1',
        name: 'Dinner',
        category: 'DINNER',
        scheduledTime: '08:30 PM',
        notes: 'Light, protein-dense evening meal 2 hours before sleep.',
        totalCalories: 520,
        totalProtein: 26,
        totalCarbs: 40,
        totalFat: 22,
        items: [
          {
            id: 'dfi_108',
            name: 'Grilled Paneer Tikka + Bell Peppers & Onions',
            serving: '120g paneer + 150g veggies',
            quantity: 1,
            calories: 340,
            protein: 21,
            carbs: 12,
            fat: 20
          },
          {
            id: 'dfi_109',
            name: 'Yellow Dal Tadka + Steamed Brown Rice',
            serving: '150g dal + 80g cooked rice',
            quantity: 1,
            calories: 180,
            protein: 5,
            carbs: 28,
            fat: 2
          }
        ]
      }
    ]
  },
  {
    id: 'diet_tpl_nonveg_recomp_2200',
    name: '2200 kcal Lean Muscle & Body Recomposition (Non-Veg)',
    description: 'High-bioavailability lean protein protocol with Indian & International staples for maximum hypertrophy and fat oxidation.',
    targetDailyCalories: 2200,
    totalDailyCalories: 2190,
    totalDailyProtein: 168,
    totalDailyCarbs: 215,
    totalDailyFat: 64,
    dietType: 'NON-VEGETARIAN',
    isTemplate: true,
    createdAt: '2026-10-05T08:00:00.000Z',
    updatedAt: '2026-10-05T08:00:00.000Z',
    coachNotes: 'Hit protein target every single day. Weigh chicken and rice cooked.',
    meals: [
      {
        id: 'meal_bf_2',
        name: 'Breakfast',
        category: 'BREAKFAST',
        scheduledTime: '08:00 AM',
        totalCalories: 540,
        totalProtein: 36,
        totalCarbs: 52,
        totalFat: 18,
        items: [
          {
            id: 'dfi_201',
            name: 'Whole Eggs + Egg Whites Masala Omelette',
            serving: '3 whole eggs + 3 egg whites',
            quantity: 1,
            calories: 270,
            protein: 28,
            carbs: 3,
            fat: 15
          },
          {
            id: 'dfi_202',
            name: 'Rolled Oats Porridge with Berries & Cinnamon',
            serving: '60g dry oats cooked in water',
            quantity: 1,
            calories: 270,
            protein: 8,
            carbs: 49,
            fat: 3
          }
        ]
      },
      {
        id: 'meal_ln_2',
        name: 'Lunch',
        category: 'LUNCH',
        scheduledTime: '01:30 PM',
        totalCalories: 660,
        totalProtein: 54,
        totalCarbs: 74,
        totalFat: 14,
        items: [
          {
            id: 'dfi_203',
            name: 'Tandoori / Grilled Chicken Breast',
            serving: '180g raw weight (140g cooked)',
            quantity: 1,
            calories: 300,
            protein: 46,
            carbs: 2,
            fat: 8
          },
          {
            id: 'dfi_204',
            name: 'Steamed Basmati Rice + Dal Bowl',
            serving: '180g cooked rice + 100g dal',
            quantity: 1,
            calories: 360,
            protein: 8,
            carbs: 72,
            fat: 6
          }
        ]
      },
      {
        id: 'meal_sn_2',
        name: 'Pre/Post Workout Fuel',
        category: 'SNACK',
        scheduledTime: '05:30 PM',
        totalCalories: 390,
        totalProtein: 32,
        totalCarbs: 45,
        totalFat: 9,
        items: [
          {
            id: 'dfi_205',
            name: 'Whey Protein Isolate + 1 Large Banana',
            serving: '1 scoop (30g) + 1 banana',
            quantity: 1,
            calories: 230,
            protein: 25,
            carbs: 29,
            fat: 1
          },
          {
            id: 'dfi_206',
            name: 'Whole Grain Rice Cakes + Natural Peanut Butter',
            serving: '2 rice cakes + 15g peanut butter',
            quantity: 1,
            calories: 160,
            protein: 7,
            carbs: 16,
            fat: 8
          }
        ]
      },
      {
        id: 'meal_dn_2',
        name: 'Dinner',
        category: 'DINNER',
        scheduledTime: '08:45 PM',
        totalCalories: 600,
        totalProtein: 46,
        totalCarbs: 44,
        totalFat: 23,
        items: [
          {
            id: 'dfi_207',
            name: 'Pan-Seared Fish / Chicken Tikka Breast',
            serving: '180g fillet/breast',
            quantity: 1,
            calories: 340,
            protein: 42,
            carbs: 4,
            fat: 16
          },
          {
            id: 'dfi_208',
            name: 'Sautéed Broccoli, Zucchini & Sweet Potato Mash',
            serving: '150g veggies + 120g sweet potato',
            quantity: 1,
            calories: 260,
            protein: 4,
            carbs: 40,
            fat: 7
          }
        ]
      }
    ]
  }
];

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Admin Authentication State (default credentials: admin / admin123)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const sessionAuth = sessionStorage.getItem('fitnetheist_admin_auth');
      if (sessionAuth === 'true') return true;
      const localAuth = localStorage.getItem('fitnetheist_admin_auth');
      if (localAuth === 'true') return true;
    } catch {}
    return false;
  });

  const adminLogin = (username: string, password: string, remember: boolean = true): boolean => {
    const normalizedUser = (username || '').trim().toLowerCase();
    const normalizedPass = (password || '').trim();

    if (normalizedUser === 'coachneetu@fitnetheist.com' && normalizedPass === 'coachneetu') {
      setIsAdminAuthenticated(true);
      try {
        sessionStorage.setItem('fitnetheist_admin_auth', 'true');
        if (remember) {
          localStorage.setItem('fitnetheist_admin_auth', 'true');
        }
      } catch {}
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('fitnetheist_admin_auth');
      localStorage.removeItem('fitnetheist_admin_auth');
    } catch {}
  };

  const [currentRole, setCurrentRole] = useState<AdminRole>('SUPER_ADMIN');
  const [activeSubtab, setActiveSubtab] = useState<AdminSubtab>('exercise-bank');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Leads state
  const [leads, setLeads] = useState<Lead[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_crm_leads');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const clean = parsed.filter((l: any) => !/^(lead_10[1-9])/i.test(l.id));
          return clean.map((l: any) => ({
            ...l,
            tags: Array.isArray(l.tags) ? l.tags : [],
            notes: Array.isArray(l.notes) ? l.notes : [],
            timeline: Array.isArray(l.timeline) ? l.timeline : [],
            followUpHistory: Array.isArray(l.followUpHistory) ? l.followUpHistory : [],
            activities: Array.isArray(l.activities) ? l.activities : []
          }));
        }
      }
    } catch (e) {
      console.error('Error parsing leads from localStorage', e);
    }
    return INITIAL_LEADS;
  });

  const [scoringRules, setScoringRules] = useState<LeadScoringRules>(INITIAL_LEAD_SCORING_RULES);

  // Customers state
  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_customers');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((c: any) => !/^(cust_0[1-9]|cust_10[1-9])/i.test(c.id));
        }
      }
    } catch (e) {
      console.error('Error parsing customers from localStorage', e);
    }
    return INITIAL_CUSTOMERS;
  });

  // Orders state
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((o: any) => !/^(ORD-984[0-9])/i.test(o.id));
        }
      }
    } catch (e) {
      console.error('Error parsing orders from localStorage', e);
    }
    return INITIAL_ORDERS;
  });

  // Invoices state
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_invoices');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((i: any) => !/^(inv_100[1-9])/i.test(i.id));
        }
      }
    } catch (e) {
      console.error('Error parsing invoices from localStorage', e);
    }
    return INITIAL_INVOICES;
  });

  // Subscriptions state
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_subscriptions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((s: any) => !/^(sub_00[1-9])/i.test(s.id));
        }
      }
    } catch (e) {
      console.error('Error parsing subscriptions from localStorage', e);
    }
    return INITIAL_SUBSCRIPTIONS;
  });

  // CMS state
  const [cmsPages, setCmsPages] = useState<CMSPage[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_cms_pages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error parsing cms pages from localStorage', e);
    }
    return INITIAL_CMS_PAGES;
  });

  // Blog state
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_cms_blog');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error parsing blog posts from localStorage', e);
    }
    return INITIAL_BLOG_POSTS;
  });

  // FAQ state
  const [faqs, setFaqs] = useState<FAQItem[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_cms_faqs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error parsing faqs from localStorage', e);
    }
    return INITIAL_FAQS;
  });

  // Media Library state
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_cms_media');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error parsing media from localStorage', e);
    }
    return INITIAL_MEDIA_LIBRARY;
  });

  // Navigation & SEO
  const [navItems, setNavItems] = useState<NavigationItem[]>(INITIAL_NAVIGATION_ITEMS);
  const [seoConfig, setSeoConfig] = useState<SEOConfig>(INITIAL_SEO_CONFIG);

  // Audit Logs & Notifications
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<AdminNotification[]>(INITIAL_NOTIFICATIONS);

  // Testimonials queue
  const [testimonials, setTestimonials] = useState<{
    id: string;
    name: string;
    photo: string;
    quote: string;
    goal: string;
    challengeName: string;
    rating: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    submittedDate: string;
  }[]>([
    {
      id: 't_01',
      name: 'Rhea Chakraborty',
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
      quote: 'The Mifflin-St Jeor accuracy combined with Indian vegetarian meal swaps helped me lose 8.5kg while retaining lean muscle!',
      goal: 'Fat Loss',
      challengeName: '21 Day Ignite',
      rating: 5,
      status: 'APPROVED',
      submittedDate: '2026-08-20'
    },
    {
      id: 't_02',
      name: 'Sahil Deshmukh',
      photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
      quote: 'Zero fluff, straight science. Smashed my deadlift PR to 190kg during the 60 Day Transform cohort.',
      goal: 'Strength & Hypertrophy',
      challengeName: '60 Day Transform',
      rating: 5,
      status: 'APPROVED',
      submittedDate: '2026-08-22'
    },
    {
      id: 't_03',
      name: 'Varun Grover',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      quote: 'The accountability check-ins in the app keep you dialed in even on days you do not feel motivated.',
      goal: 'Body Recomp',
      challengeName: '90 Day Beast Mode',
      rating: 5,
      status: 'PENDING',
      submittedDate: '2026-08-26'
    }
  ]);

  // Persist important data
  useEffect(() => {
    localStorage.setItem('fitnetheist_crm_leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('fitnetheist_customers', JSON.stringify(customers));
  }, [customers]);

  // Ensure converted leads always show in the customers roster
  useEffect(() => {
    const convertedLeads = (leads || []).filter(l => l && l.status === 'CONVERTED');
    if (convertedLeads.length > 0) {
      setCustomers(prev => {
        let hasNew = false;
        const currentList = [...(prev || [])];
        convertedLeads.forEach(l => {
          const emailLower = (l.email || '').toLowerCase().trim();
          const phoneTrim = (l.phone || '').trim();
          const alreadyInCustomers = currentList.some(c => 
            (c.convertedFromLeadId && c.convertedFromLeadId === l.id) ||
            c.id === l.id ||
            c.id === `cust_${l.id}` ||
            (emailLower && c.email && c.email.toLowerCase().trim() === emailLower) ||
            (phoneTrim && c.phone && c.phone.trim() === phoneTrim)
          );

          if (!alreadyInCustomers) {
            hasNew = true;
            const startingWeight = l.weightKg || 75;
            const targetWeight = l.goal === 'LOSE_WEIGHT' ? startingWeight - 6 : startingWeight + 4;
            const calTarget = l.calculatedCalories || 2100;
            const pkgOpt = findPackageOption(l.packageName || l.challengeInterest) || PACKAGE_CATALOG[0];
            const startStr = getLocalDateString();
            const endStr = calculateEndDateFromPackage(startStr, pkgOpt.name);
            const newCust: Customer = {
              id: `cust_${l.id.replace('lead_', '')}`,
              name: l.name || 'Converted Client',
              email: l.email || `client_${l.id}@domain.com`,
              phone: l.phone || '',
              avatarUrl: l.sex === 'female' 
                ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
                : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
              joinedDate: l.createdAt ? l.createdAt.split('T')[0] : startStr,
              totalSpent: l.packagePrice || l.estimatedValue || pkgOpt.price,
              status: 'ACTIVE',
              programTier: l.packageName || l.challengeInterest || pkgOpt.name,
              packageName: l.packageName || pkgOpt.name,
              packageCategory: l.packageCategory || pkgOpt.category,
              packagePrice: l.packagePrice || pkgOpt.price,
              assignedCoach: l.assignedTo && l.assignedTo !== 'Unassigned' ? l.assignedTo : 'Coach Neetu (Head Coach)',
              startDate: startStr,
              endDate: endStr,
              age: l.age || 28,
              gender: l.sex === 'female' ? 'FEMALE' : 'MALE',
              city: 'India',
              emergencyContact: '',
              heightCm: l.heightCm || 175,
              startingWeightKg: startingWeight,
              currentWeightKg: startingWeight,
              targetWeightKg: targetWeight,
              targetDate: '',
              injuriesOrMedicalConditions: 'None reported.',
              dietGoal: (l.goal as any) || 'BUILD_MUSCLE',
              dietType: (l.dietType as any) || 'VEGETARIAN',
              dailyCalories: calTarget,
              proteinGrams: Math.round(startingWeight * 2),
              carbsGrams: Math.round((calTarget * 0.45) / 4),
              fatsGrams: Math.round((calTarget * 0.25) / 9),
              waterLitres: 3.5,
              mealsPerDay: l.dietPreferences?.mealsPerDay || 4,
              allergiesOrRestrictions: l.dietPreferences?.restrictions?.join(', ') || 'None',
              cheatMealProtocol: '1 clean cheat meal weekly',
              workoutSplit: l.workoutPreferences?.daysPerWeek === 4 ? '4-Day Upper / Lower' : 'Push / Pull / Legs 6-Day',
              trainingDaysPerWeek: l.workoutPreferences?.daysPerWeek || 4,
              experienceLevel: (l.workoutPreferences?.experience as any) || 'INTERMEDIATE',
              cardioProtocol: '8,500 daily steps',
              strengthBenchmarks: { benchPressKg: 70, squatKg: 90, deadliftKg: 120, overheadPressKg: 40 },
              streakDays: 1,
              lastActivity: 'Converted from Lead',
              orderIds: [],
              convertedFromLeadId: l.id
            };
            currentList.unshift(newCust);
          }
        });
        return hasNew ? currentList : prev;
      });
    }
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('fitnetheist_cms_pages', JSON.stringify(cmsPages));
  }, [cmsPages]);

  useEffect(() => {
    localStorage.setItem('fitnetheist_invoices', JSON.stringify(invoices));
  }, [invoices]);

  // Consent Forms State
  const [consentForms, setConsentForms] = useState<CoachingConsentRecord[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_consent_forms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    localStorage.setItem('fitnetheist_consent_forms', JSON.stringify(consentForms));
  }, [consentForms]);

  // Custom Diet Plans State (Admin Only)
  const [customDietPlans, setCustomDietPlans] = useState<AdminDietPlan[]>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_custom_diet_plans');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_CUSTOM_DIET_PLANS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('fitnetheist_custom_diet_plans', JSON.stringify(customDietPlans));
    } catch (e) {}
  }, [customDietPlans]);

  // Daily Diet Tracking Records across all clients (for Admin monitoring)
  const [dailyDietTrackingByClient, setDailyDietTrackingByClient] = useState<Record<string, Record<string, DailyDietTrackingRecord>>>(() => {
    try {
      const saved = localStorage.getItem('fitnetheist_daily_diet_tracking_all');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem('fitnetheist_daily_diet_tracking_all', JSON.stringify(dailyDietTrackingByClient));
    } catch (e) {}
  }, [dailyDietTrackingByClient]);

  const saveCustomDietPlan = (plan: AdminDietPlan) => {
    // Recalculate meal & daily totals strictly before saving
    const recalculatedMeals = (plan.meals || []).map(meal => {
      const items = Array.isArray(meal.items) ? meal.items : [];
      const totalCalories = items.reduce((s, item) => s + (Number(item.calories) || 0), 0);
      const totalProtein = items.reduce((s, item) => s + (Number(item.protein) || 0), 0);
      const totalCarbs = items.reduce((s, item) => s + (Number(item.carbs) || 0), 0);
      const totalFat = items.reduce((s, item) => s + (Number(item.fat) || 0), 0);
      return {
        ...meal,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat
      };
    });

    const totalDailyCalories = recalculatedMeals.reduce((s, m) => s + m.totalCalories, 0);
    const totalDailyProtein = recalculatedMeals.reduce((s, m) => s + m.totalProtein, 0);
    const totalDailyCarbs = recalculatedMeals.reduce((s, m) => s + m.totalCarbs, 0);
    const totalDailyFat = recalculatedMeals.reduce((s, m) => s + m.totalFat, 0);

    const normalizedPlan: AdminDietPlan = {
      ...plan,
      meals: recalculatedMeals,
      totalDailyCalories,
      totalDailyProtein,
      totalDailyCarbs,
      totalDailyFat,
      targetDailyCalories: Number(plan.targetDailyCalories) || totalDailyCalories,
      updatedAt: new Date().toISOString()
    };

    setCustomDietPlans(prev => {
      const list = prev || [];
      const idx = list.findIndex(p => p.id === normalizedPlan.id);
      if (idx >= 0) {
        const next = [...list];
        next[idx] = normalizedPlan;
        return next;
      }
      return [normalizedPlan, ...list];
    });

    saveCustomDietPlanToRealtimeDb(normalizedPlan);
    logAuditAction('SAVED_CUSTOM_DIET_PLAN', normalizedPlan.name, undefined, `${normalizedPlan.totalDailyCalories} kcal (${normalizedPlan.meals.length} meals)`);
  };

  const deleteCustomDietPlan = (id: string) => {
    setCustomDietPlans(prev => (prev || []).filter(p => p.id !== id));
    deleteCustomDietPlanFromRealtimeDb(id);
    logAuditAction('DELETED_CUSTOM_DIET_PLAN', id);
  };

  const assignDietPlanToClient = (
    clientInput: { id: string; name: string; email?: string } | string,
    planInput: AdminDietPlan | string
  ) => {
    let client: { id: string; name: string; email: string };
    if (typeof clientInput === 'string') {
      const found = (customers || []).find(c => c.id === clientInput) || (leads || []).find(l => l.id === clientInput);
      if (found) {
        client = { id: found.id, name: found.name, email: found.email || '' };
      } else {
        client = { id: clientInput, name: 'Client', email: '' };
      }
    } else {
      client = {
        id: clientInput.id,
        name: clientInput.name,
        email: clientInput.email || ''
      };
    }

    let plan: AdminDietPlan | undefined;
    if (typeof planInput === 'string') {
      plan = (customDietPlans || []).find(p => p.id === planInput);
    } else {
      plan = planInput;
    }

    if (!plan) {
      console.warn('Cannot assign diet plan: plan not found', { planInput });
      return;
    }

    // Deep-clone the diet plan so future template edits never overwrite the client's active or historical diet plan
    const clonedMeals = (plan.meals || []).map(meal => {
      const items = (meal.items || []).map(item => ({ ...item }));
      const totalCalories = items.reduce((s, i) => s + (Number(i.calories) || 0), 0);
      const totalProtein = items.reduce((s, i) => s + (Number(i.protein) || 0), 0);
      const totalCarbs = items.reduce((s, i) => s + (Number(i.carbs) || 0), 0);
      const totalFat = items.reduce((s, i) => s + (Number(i.fat) || 0), 0);
      return {
        ...meal,
        items,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat
      };
    });

    const totalDailyCalories = clonedMeals.reduce((s, m) => s + m.totalCalories, 0);
    const totalDailyProtein = clonedMeals.reduce((s, m) => s + m.totalProtein, 0);
    const totalDailyCarbs = clonedMeals.reduce((s, m) => s + m.totalCarbs, 0);
    const totalDailyFat = clonedMeals.reduce((s, m) => s + m.totalFat, 0);

    const assignedSnapshot: AdminDietPlan = {
      ...plan,
      meals: clonedMeals,
      weeklySchedule: plan.weeklySchedule ? JSON.parse(JSON.stringify(plan.weeklySchedule)) : undefined,
      totalDailyCalories,
      totalDailyProtein,
      totalDailyCarbs,
      totalDailyFat,
      targetDailyCalories: Number(plan.targetDailyCalories) || totalDailyCalories,
      isTemplate: false,
      assignedClientId: client.id,
      assignedClientName: client.name,
      assignedClientEmail: client.email,
      assignedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Update the customer record in AdminContext & Firebase Realtime DB
    updateCustomer(client.id, {
      name: client.name,
      email: client.email,
      assignedDietPlan: assignedSnapshot,
      dailyCalories: assignedSnapshot.targetDailyCalories,
      proteinGrams: assignedSnapshot.totalDailyProtein,
      carbsGrams: assignedSnapshot.totalDailyCarbs,
      fatsGrams: assignedSnapshot.totalDailyFat,
      mealsPerDay: assignedSnapshot.meals.length,
      lastActivity: `Assigned Diet: ${assignedSnapshot.name}`
    });

    // Save to client-specific localStorage keys and Firebase dietPlans node
    try {
      localStorage.setItem('fitnetheist_assigned_diet', JSON.stringify(assignedSnapshot));
      localStorage.setItem(`fitnetheist_client_diet_${client.id}`, JSON.stringify(assignedSnapshot));
      if (client.email) {
        localStorage.setItem(`fitnetheist_client_diet_${client.email.toLowerCase()}`, JSON.stringify(assignedSnapshot));
      }
      window.dispatchEvent(new CustomEvent('fitnetheist-diet-assigned', { detail: assignedSnapshot }));
    } catch (e) {}

    saveDietPlanToRealtimeDb(client.id, assignedSnapshot);
    logAuditAction('ASSIGNED_DIET_PLAN_TO_CLIENT', client.name, undefined, `${assignedSnapshot.name} (${assignedSnapshot.targetDailyCalories} kcal)`);
  };

  // Real-time Firebase database listeners for Leads, Customers, Invoices, Consent Forms, Diet Plans & Daily Tracking
  useEffect(() => {
    const unsubLeads = listenToRealtimeLeads((remoteLeads) => {
      if (Array.isArray(remoteLeads) && remoteLeads.length > 0) {
        setLeads(prev => {
          const map = new Map<string, Lead>();
          (prev || []).forEach(l => {
            if (l && l.id) map.set(l.id, l);
          });
          remoteLeads.forEach((rl: any) => {
            if (rl && rl.id) {
              const existing = map.get(rl.id);
              map.set(rl.id, {
                ...existing,
                ...rl,
                tags: Array.isArray(rl.tags) ? rl.tags : existing?.tags || [],
                notes: Array.isArray(rl.notes) ? rl.notes : existing?.notes || [],
                activities: Array.isArray(rl.activities) ? rl.activities : existing?.activities || []
              });
            }
          });
          return Array.from(map.values()).sort((a, b) => 
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
          );
        });
      }
    });

    const unsubCust = listenToRealtimeCustomers((remoteCusts) => {
      if (Array.isArray(remoteCusts) && remoteCusts.length > 0) {
        setCustomers(prev => {
          const map = new Map<string, Customer>();
          (prev || []).forEach(c => {
            if (c && c.id) map.set(c.id, c);
          });
          remoteCusts.forEach((rc: any) => {
            if (rc && rc.id) {
              const existing = map.get(rc.id);
              map.set(rc.id, { ...existing, ...rc });
            }
          });
          return Array.from(map.values());
        });
      }
    });

    const unsubInvoices = listenToRealtimeInvoices((remoteInvoices) => {
      if (Array.isArray(remoteInvoices) && remoteInvoices.length > 0) {
        setInvoices(prev => {
          const map = new Map<string, Invoice>();
          (prev || []).forEach(inv => {
            if (inv && inv.id) map.set(inv.id, inv);
          });
          remoteInvoices.forEach((ri: any) => {
            if (ri && ri.id) {
              const existing = map.get(ri.id);
              map.set(ri.id, { ...existing, ...ri });
            }
          });
          return Array.from(map.values());
        });
      }
    });

    const unsubConsent = listenToRealtimeConsentForms((remoteConsent) => {
      if (Array.isArray(remoteConsent)) {
        setConsentForms(remoteConsent);
      }
    });

    const unsubDietPlans = listenToRealtimeCustomDietPlans((remoteDietPlans) => {
      if (Array.isArray(remoteDietPlans) && remoteDietPlans.length > 0) {
        setCustomDietPlans(prev => {
          const map = new Map<string, AdminDietPlan>();
          (prev || []).forEach(p => { if (p && p.id) map.set(p.id, p); });
          remoteDietPlans.forEach((rp: any) => {
            if (rp && rp.id) map.set(rp.id, { ...map.get(rp.id), ...rp });
          });
          return Array.from(map.values());
        });
      }
    });

    const unsubDailyTracking = listenToDailyDietTracking((remoteTracking) => {
      if (remoteTracking && typeof remoteTracking === 'object') {
        setDailyDietTrackingByClient(prev => ({
          ...prev,
          ...remoteTracking
        }));
      }
    });

    const unsubTestimonials = listenToRealtimeTestimonials((remoteTestimonials) => {
      if (Array.isArray(remoteTestimonials) && remoteTestimonials.length > 0) {
        setTestimonials(prev => {
          const map = new Map<string, any>();
          (prev || []).forEach(t => {
            if (t && t.id) map.set(t.id, t);
          });
          remoteTestimonials.forEach((rt: any) => {
            if (rt && rt.id) map.set(rt.id, rt);
          });
          return Array.from(map.values());
        });
      }
    });

    return () => {
      unsubLeads();
      unsubCust();
      unsubInvoices();
      unsubConsent();
      unsubDietPlans();
      unsubDailyTracking();
      unsubTestimonials();
    };
  }, []);

  const submitConsentForm = async (consent: CoachingConsentRecord) => {
    await saveConsentFormToRealtimeDb(consent);
    setConsentForms(prev => {
      const idx = prev.findIndex(c => c.id === consent.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = consent;
        return copy;
      }
      return [consent, ...prev];
    });

    const notif: AdminNotification = {
      id: `notif_${Date.now()}`,
      timestamp: new Date().toISOString(),
      title: 'New Coaching Consent Signed',
      message: `${consent.clientName} signed ${consent.program.replace('_', ' ')} protocol agreement.`,
      type: 'CHALLENGE_ENROLLMENT',
      read: false,
      linkSubtab: 'consent-forms'
    };
    setNotifications(prev => [notif, ...prev]);

    logAuditAction(
      'CLIENT_CONSENT_SIGNED',
      consent.clientName,
      'Pending Verification',
      `Signed Coaching Consent Form for ${consent.program.replace('_', ' ')} (${consent.programPrice})`
    );
  };

  const updateConsentFormStatus = async (
    id: string, 
    status: 'SIGNED' | 'VERIFIED' | 'REVIEWED', 
    notes?: string
  ) => {
    await updateConsentFormStatusInRealtimeDb(id, status, notes);
    setConsentForms(prev => prev.map(c => c.id === id ? { ...c, status, coachNotes: notes ?? c.coachNotes } : c));
  };

  const deleteConsentForm = async (id: string) => {
    await deleteConsentFormFromRealtimeDb(id);
    setConsentForms(prev => prev.filter(c => c.id !== id));
  };

  // Log an audit action helper
  const logAuditAction = (action: string, targetResource: string, oldValue?: string, newValue?: string) => {
    const newLog: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor: currentRole === 'SUPER_ADMIN' ? 'Head Administrator' : currentRole.replace('_', ' '),
      actorRole: currentRole,
      action,
      targetResource,
      oldValue,
      newValue
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Automated Lead Score Calculator
  const computeScore = (source: LeadSource, hasChallenge: boolean, hasCalories: boolean, hasPreferences: boolean): number => {
    let score = 15; // base score
    if (source === 'CALORIE_CALCULATOR') score += scoringRules.calculatorCompleted;
    if (source === 'DIET_GENERATOR') score += scoringRules.dietGenerated;
    if (source === 'WORKOUT_PLANNER') score += scoringRules.workoutGenerated;
    if (source === 'CONTACT_FORM') score += scoringRules.contactFormSubmitted;
    if (source === 'CHALLENGE' || hasChallenge) score += scoringRules.challengeViewed + 20;
    if (hasCalories) score += 15;
    if (hasPreferences) score += 10;
    return Math.min(100, score);
  };

  // Track user and lead events throughout tool interactions
  const trackLeadEvent = (
    eventType: string,
    payload?: {
      source?: string;
      details?: string;
      [key: string]: any;
    }
  ) => {
    const source = payload?.source || 'APP';
    const details = payload?.details || `User performed action: ${eventType}`;
    logAuditAction(`EVENT_${eventType}`, source, undefined, details);

    if (
      eventType === 'PURCHASE_COMPLETED' || 
      eventType === 'CHECKOUT_STARTED' || 
      eventType === 'CONTACT_FORM_SUBMITTED'
    ) {
      const newNotif: AdminNotification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        timestamp: 'Just now',
        title: eventType.replace(/_/g, ' '),
        message: details,
        type: eventType === 'PURCHASE_COMPLETED' 
          ? 'CHALLENGE_ENROLLMENT' 
          : eventType === 'CONTACT_FORM_SUBMITTED' 
            ? 'CONTACT_FORM' 
            : 'HOT_LEAD',
        read: false,
        linkSubtab: 'leads'
      };
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  // Lead Capture
  const captureLead = (data: {
    name: string;
    email: string;
    phone?: string;
    source: LeadSource;
    goal?: any;
    dietType?: any;
    preferredCuisine?: any;
    age?: number;
    sex?: 'male' | 'female';
    heightCm?: number;
    weightKg?: number;
    activityLevel?: any;
    calculatedCalories?: number;
    challengeInterest?: string;
    packageName?: string;
    packageCategory?: string;
    packagePrice?: number;
    workoutPreferences?: any;
    dietPreferences?: any;
    customNote?: string;
  }): Lead => {
    const cleanEmail = data.email.trim().toLowerCase();
    const existingIndex = leads.findIndex(l => l.email.toLowerCase() === cleanEmail);
    const pkgOpt = findPackageOption(data.packageName || data.challengeInterest);
    const resolvedPackageName = data.packageName || pkgOpt?.name || data.challengeInterest;
    const resolvedPackageCategory = data.packageCategory || pkgOpt?.category;
    const resolvedPackagePrice = data.packagePrice ?? pkgOpt?.price ?? (data.challengeInterest ? 8000 : 8000);

    const calculatedScore = computeScore(
      data.source, 
      !!(data.challengeInterest || resolvedPackageName), 
      !!data.calculatedCalories, 
      !!(data.dietPreferences || data.workoutPreferences)
    );

    const classification = calculatedScore >= 70 ? 'HOT' : calculatedScore >= 35 ? 'WARM' : 'COLD';
    const assignedStaff = (data.challengeInterest || resolvedPackageName) ? 'Vikram Mehta (Sales Lead)' : 'Ananya Roy (Advisor)';

    if (existingIndex >= 0) {
      // Update existing lead without duplicate
      const existing = leads[existingIndex];
      const updatedScore = Math.min(100, existing.score + 25);
      const updatedClassification = updatedScore >= 70 ? 'HOT' : 'WARM';

      const newActivity = {
        id: `act_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'TOOL_INTERACTION' as const,
        description: `Lead re-engaged via ${data.source.replace(/_/g, ' ')}${resolvedPackageName ? ` (${resolvedPackageName})` : ''}`,
        performedBy: 'SYSTEM_BOT'
      };

      const updatedLead: Lead = {
        ...existing,
        name: data.name || existing.name,
        phone: data.phone || existing.phone,
        goal: data.goal || existing.goal,
        dietType: data.dietType || existing.dietType,
        preferredCuisine: data.preferredCuisine || existing.preferredCuisine,
        age: data.age || existing.age,
        sex: data.sex || existing.sex,
        heightCm: data.heightCm || existing.heightCm,
        weightKg: data.weightKg || existing.weightKg,
        calculatedCalories: data.calculatedCalories || existing.calculatedCalories,
        challengeInterest: resolvedPackageName || existing.challengeInterest,
        packageName: resolvedPackageName || existing.packageName,
        packageCategory: resolvedPackageCategory || existing.packageCategory,
        packagePrice: data.packagePrice ?? existing.packagePrice ?? resolvedPackagePrice,
        estimatedValue: data.packagePrice ?? existing.estimatedValue ?? resolvedPackagePrice,
        score: updatedScore,
        scoreClassification: updatedClassification,
        activities: [newActivity, ...existing.activities]
      };

      if (data.customNote) {
        updatedLead.notes = [
          {
            id: `n_${Date.now()}`,
            createdAt: new Date().toISOString(),
            author: 'SYSTEM_BOT',
            content: data.customNote
          },
          ...existing.notes
        ];
      }

      const updatedLeads = [...leads];
      updatedLeads[existingIndex] = updatedLead;
      setLeads(updatedLeads);

      // Realtime Database Sync
      saveLeadToRealtimeDb(updatedLead);

      // Notification
      const newNotif: AdminNotification = {
        id: `notif_${Date.now()}`,
        timestamp: 'Just now',
        title: `Lead Activity: ${updatedLead.name}`,
        message: `Interacted with ${data.source}. Score updated to ${updatedScore}/100.`,
        type: updatedClassification === 'HOT' ? 'HOT_LEAD' : 'NEW_LEAD',
        read: false,
        linkSubtab: 'leads'
      };
      setNotifications(prev => [newNotif, ...prev]);

      return updatedLead;
    } else {
      // Create new lead
      const defaultTags: LeadTag[] = [];
      if (classification === 'HOT') defaultTags.push('HOT');
      else if (classification === 'WARM') defaultTags.push('WARM');
      else defaultTags.push('COLD');

      if (resolvedPackageName) {
        if (resolvedPackageName.includes('21')) defaultTags.push('21_DAY');
        if (resolvedPackageName.includes('60')) defaultTags.push('60_DAY');
        if (resolvedPackageName.includes('90') || resolvedPackageName.includes('3 Month')) defaultTags.push('90_DAY');
      }
      if (data.dietType === 'VEGETARIAN') defaultTags.push('VEGETARIAN');
      if (data.dietType === 'NON-VEGETARIAN') defaultTags.push('NON_VEGETARIAN');
      if (data.dietType === 'VEGAN') defaultTags.push('VEGAN');

      const initialNotes = data.customNote ? [{
        id: `n_${Date.now()}`,
        createdAt: new Date().toISOString(),
        author: 'SYSTEM_BOT',
        content: data.customNote
      }] : [];

      const newLead: Lead = {
        id: `lead_${Date.now()}`,
        name: data.name || 'Anonymous Lead',
        phone: data.phone || 'Pending capture',
        email: cleanEmail,
        source: data.source,
        goal: data.goal || 'BUILD_MUSCLE',
        dietType: data.dietType,
        preferredCuisine: data.preferredCuisine,
        status: 'NEW',
        assignedTo: assignedStaff,
        createdAt: new Date().toISOString(),
        estimatedValue: resolvedPackagePrice,
        packageName: resolvedPackageName,
        packageCategory: resolvedPackageCategory,
        packagePrice: resolvedPackagePrice,
        score: calculatedScore,
        scoreClassification: classification,
        age: data.age,
        sex: data.sex,
        heightCm: data.heightCm,
        weightKg: data.weightKg,
        activityLevel: data.activityLevel,
        calculatedCalories: data.calculatedCalories,
        challengeInterest: resolvedPackageName,
        workoutPreferences: data.workoutPreferences,
        dietPreferences: data.dietPreferences,
        tags: defaultTags,
        notes: initialNotes,
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'CREATED',
            description: `Lead captured via ${data.source.replace(/_/g, ' ')}${resolvedPackageName ? ` · Package: ${resolvedPackageName}` : ''}`,
            performedBy: 'SYSTEM_BOT'
          }
        ],
        followUpHistory: []
      };

      setLeads(prev => [newLead, ...prev]);

      // Realtime Database Sync
      saveLeadToRealtimeDb(newLead);

      // Notification
      const newNotif: AdminNotification = {
        id: `notif_${Date.now()}`,
        timestamp: 'Just now',
        title: `New Lead: ${newLead.name} (${classification})`,
        message: `Captured via ${data.source}. Package: ${resolvedPackageName || 'TBD'}. Assigned to ${assignedStaff}.`,
        type: classification === 'HOT' ? 'HOT_LEAD' : 'NEW_LEAD',
        read: false,
        linkSubtab: 'leads'
      };
      setNotifications(prev => [newNotif, ...prev]);

      return newLead;
    }
  };

  const updateLead = (leadId: string, updates: Partial<Lead>, note?: string) => {
    let syncedLead: Lead | null = null;
    setLeads(prev => (prev || []).map(l => {
      if (l.id === leadId) {
        const pkgOpt = updates.packageName ? findPackageOption(updates.packageName) : undefined;
        const packageCategory = updates.packageCategory || pkgOpt?.category || l.packageCategory;
        const packagePrice = updates.packagePrice ?? pkgOpt?.price ?? l.packagePrice;
        const estimatedValue = updates.estimatedValue ?? packagePrice ?? l.estimatedValue;
        const challengeInterest = updates.packageName || updates.challengeInterest || l.challengeInterest;

        const currentActivities = Array.isArray(l.activities) ? l.activities : [];
        const newActivity = {
          id: `act_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'NOTE' as const,
          description: note || `Updated lead details${updates.packageName ? ` · Package: ${updates.packageName}` : ''}`,
          performedBy: currentRole.replace('_', ' ')
        };

        const updated: Lead = {
          ...l,
          ...updates,
          packageCategory,
          packagePrice,
          estimatedValue,
          challengeInterest,
          activities: [newActivity, ...currentActivities]
        };
        syncedLead = updated;
        return updated;
      }
      return l;
    }));

    if (syncedLead) {
      saveLeadToRealtimeDb(syncedLead);
    }
    logAuditAction('UPDATED_LEAD_DETAILS', leadId, undefined, updates.packageName || 'Lead Edited');
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus, note?: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const oldStatus = l.status;
        const newActivities = [
          {
            id: `act_${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'STATUS_CHANGE' as const,
            description: `Status updated from ${oldStatus} to ${status}${note ? `: ${note}` : ''}`,
            performedBy: currentRole.replace('_', ' ')
          },
          ...l.activities
        ];

        let updatedNotes = l.notes;
        if (note) {
          updatedNotes = [
            {
              id: `n_${Date.now()}`,
              createdAt: new Date().toISOString(),
              author: currentRole.replace('_', ' '),
              content: note
            },
            ...l.notes
          ];
        }

        // If converted, ensure client profile is generated and synced
        if (status === 'CONVERTED' && oldStatus !== 'CONVERTED') {
          setTimeout(() => {
            convertLeadToCustomer(leadId);
          }, 10);
        }

        return {
          ...l,
          status,
          activities: newActivities,
          notes: updatedNotes
        };
      }
      return l;
    }));

    logAuditAction('UPDATED_LEAD_STATUS', leadId, undefined, status);
  };

  const assignLead = (leadId: string, assignedTo: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const oldStaff = l.assignedTo;
        return {
          ...l,
          assignedTo,
          activities: [
            {
              id: `act_${Date.now()}`,
              timestamp: new Date().toISOString(),
              type: 'NOTE' as const,
              description: `Reassigned from ${oldStaff} to ${assignedTo}`,
              performedBy: currentRole.replace('_', ' ')
            },
            ...l.activities
          ]
        };
      }
      return l;
    }));
    logAuditAction('ASSIGNED_LEAD', leadId, undefined, assignedTo);
  };

  const addLeadNote = (leadId: string, noteText: string) => {
    if (!noteText.trim()) return;
    const newNote = {
      id: `n_${Date.now()}`,
      createdAt: new Date().toISOString(),
      author: currentRole.replace('_', ' '),
      content: noteText
    };

    setLeads(prev => (prev || []).map(l => {
      if (l.id === leadId) {
        const currentNotes = Array.isArray(l.notes) ? l.notes : [];
        const currentActivities = Array.isArray(l.activities) ? l.activities : [];
        return {
          ...l,
          notes: [newNote, ...currentNotes],
          activities: [
            {
              id: `act_${Date.now()}`,
              timestamp: new Date().toISOString(),
              type: 'NOTE' as const,
              description: `Added note: "${noteText.length > 40 ? noteText.substring(0, 40) + '...' : noteText}"`,
              performedBy: currentRole.replace('_', ' ')
            },
            ...currentActivities
          ]
        };
      }
      return l;
    }));
  };

  const scheduleFollowUp = (leadId: string, date: string, type: 'CALL' | 'WHATSAPP' | 'EMAIL' | 'MEETING', notes: string) => {
    setLeads(prev => (prev || []).map(l => {
      if (l.id === leadId) {
        const entry = {
          date,
          type,
          notes,
          loggedBy: currentRole.replace('_', ' ')
        };
        const currentFollowUps = Array.isArray(l.followUpHistory) ? l.followUpHistory : [];
        const currentActivities = Array.isArray(l.activities) ? l.activities : [];
        return {
          ...l,
          nextFollowUpDate: date,
          status: 'FOLLOW_UP',
          followUpHistory: [entry, ...currentFollowUps],
          activities: [
            {
              id: `act_${Date.now()}`,
              timestamp: new Date().toISOString(),
              type: 'FOLLOW_UP' as const,
              description: `Scheduled ${type} follow-up on ${date}: ${notes}`,
              performedBy: currentRole.replace('_', ' ')
            },
            ...currentActivities
          ]
        };
      }
      return l;
    }));
  };

  const toggleLeadTag = (leadId: string, tag: LeadTag) => {
    setLeads(prev => (prev || []).map(l => {
      if (l.id === leadId) {
        const currentTags = Array.isArray(l.tags) ? l.tags : [];
        const hasTag = currentTags.includes(tag);
        const newTags = hasTag ? currentTags.filter(t => t !== tag) : [...currentTags, tag];
        return {
          ...l,
          tags: newTags
        };
      }
      return l;
    }));
  };

  const deleteLead = (leadId: string) => {
    setLeads(prev => prev.filter(l => l.id !== leadId));
    deleteLeadFromRealtimeDb(leadId);
    logAuditAction('DELETED_LEAD', leadId);
  };

  const updateScoringRules = (newRules: Partial<LeadScoringRules>) => {
    setScoringRules(prev => ({ ...prev, ...newRules }));
    logAuditAction('UPDATED_SCORING_RULES', 'Global Lead Scoring Matrix');
  };

  const updateCustomer = (customerId: string, data: Partial<Customer>) => {
    setCustomers(prev => {
      const list = prev || [];
      const existingIndex = list.findIndex(
        c => c.id === customerId ||
             (c.convertedFromLeadId && c.convertedFromLeadId === customerId) ||
             (c.convertedFromLeadId && `cust_${c.convertedFromLeadId.replace('lead_', '')}` === customerId) ||
             (data.email && c.email && c.email.toLowerCase() === data.email.toLowerCase()) ||
             (customerId.includes('@') && c.email && c.email.toLowerCase() === customerId.toLowerCase())
      );

      if (existingIndex >= 0) {
        const updatedCustomer: Customer = {
          ...list[existingIndex],
          ...data
        };
        const nextList = [...list];
        nextList[existingIndex] = updatedCustomer;
        saveCustomerToRealtimeDb(updatedCustomer);
        return nextList;
      }

      // If not yet in customers (e.g. converted lead, default client, or logged-in user), synthesize and insert
      const matchingLead = (leads || []).find(
        l => l.id === customerId ||
             `cust_${l.id.replace('lead_', '')}` === customerId ||
             l.id === customerId.replace('cust_', 'lead_') ||
             (data.email && l.email && l.email.toLowerCase() === data.email.toLowerCase())
      );

      const startingWeight = data.startingWeightKg || matchingLead?.weightKg || 75;
      const calTarget = data.dailyCalories || matchingLead?.calculatedCalories || 2100;
      const upsertedCustomer: Customer = {
        id: customerId.startsWith('lead_') ? `cust_${customerId.replace('lead_', '')}` : customerId,
        name: data.name || ( data as any )?.assignedWorkoutPlan?.assignedClientName || matchingLead?.name || 'Client',
        email: data.email || ( data as any )?.assignedWorkoutPlan?.assignedClientEmail || matchingLead?.email || 'client@fitnetheist.com',
        phone: data.phone || matchingLead?.phone || '+91 98765 43210',
        avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        joinedDate: data.joinedDate || new Date().toISOString().split('T')[0],
        totalSpent: data.totalSpent ?? (matchingLead?.estimatedValue || 8000),
        status: data.status || 'ACTIVE',
        programTier: data.programTier || matchingLead?.challengeInterest || '90-Day VIP 1-on-1 Transformation',
        assignedCoach: data.assignedCoach || 'Coach Neetu (Head Coach)',
        startDate: data.startDate || new Date().toISOString().split('T')[0],
        endDate: data.endDate || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
        age: data.age || matchingLead?.age || 28,
        gender: data.gender || (matchingLead?.sex === 'female' ? 'FEMALE' : 'MALE'),
        city: data.city || 'India',
        emergencyContact: data.emergencyContact || '',
        heightCm: data.heightCm || matchingLead?.heightCm || 175,
        startingWeightKg: startingWeight,
        currentWeightKg: data.currentWeightKg || startingWeight,
        targetWeightKg: data.targetWeightKg || (startingWeight - 5),
        targetDate: data.targetDate || '',
        injuriesOrMedicalConditions: data.injuriesOrMedicalConditions || 'None reported.',
        dietGoal: data.dietGoal || (matchingLead?.goal as any) || 'BUILD_MUSCLE',
        dietType: data.dietType || (matchingLead?.dietType as any) || 'VEGETARIAN',
        dailyCalories: calTarget,
        proteinGrams: data.proteinGrams || Math.round(startingWeight * 2),
        carbsGrams: data.carbsGrams || Math.round((calTarget * 0.45) / 4),
        fatsGrams: data.fatsGrams || Math.round((calTarget * 0.25) / 9),
        waterLitres: data.waterLitres || 3.5,
        mealsPerDay: data.mealsPerDay || 4,
        allergiesOrRestrictions: data.allergiesOrRestrictions || 'None',
        cheatMealProtocol: data.cheatMealProtocol || '1 clean cheat meal weekly',
        workoutSplit: data.workoutSplit || 'Push / Pull / Legs',
        trainingDaysPerWeek: data.trainingDaysPerWeek || (data as any)?.assignedWorkoutPlan?.daysPerWeek || 4,
        experienceLevel: data.experienceLevel || 'INTERMEDIATE',
        cardioProtocol: data.cardioProtocol || '8,500 daily steps',
        strengthBenchmarks: data.strengthBenchmarks || { benchPressKg: 70, squatKg: 90, deadliftKg: 120, overheadPressKg: 40 },
        streakDays: 1,
        lastActivity: 'Updated by Coach',
        orderIds: [],
        convertedFromLeadId: matchingLead?.id,
        ...data
      };

      saveCustomerToRealtimeDb(upsertedCustomer);
      return [upsertedCustomer, ...list];
    });
    logAuditAction('UPDATED_CUSTOMER_PROFILE', customerId);
  };

  const addCustomer = (data: Partial<Customer>): Customer => {
    const newId = `cust_${Date.now()}`;
    const startingWeight = data.startingWeightKg || 78;
    const currentWeight = data.currentWeightKg || startingWeight;
    const targetWeight = data.targetWeightKg || (data.dietGoal === 'LOSE_WEIGHT' ? startingWeight - 6 : startingWeight + 4);
    const calTarget = data.dailyCalories || 2100;

    const pkgOpt = findPackageOption(data.packageName || data.programTier) || PACKAGE_CATALOG[0];
    const resolvedPkgName = data.packageName || data.programTier || pkgOpt.name;
    const resolvedPkgCat = data.packageCategory || pkgOpt.category;
    const resolvedPkgPrice = data.packagePrice ?? data.totalSpent ?? pkgOpt.price;
    const startStr = data.startDate || getLocalDateString();
    const endStr = data.endDate || calculateEndDateFromPackage(startStr, resolvedPkgName);

    const newCustomer: Customer = {
      id: newId,
      name: data.name || 'New Client',
      email: data.email || `client_${Date.now()}@domain.com`,
      phone: data.phone || '',
      avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      joinedDate: data.joinedDate || startStr,
      totalSpent: data.totalSpent ?? resolvedPkgPrice,
      status: data.status || 'ACTIVE',
      programTier: resolvedPkgName,
      packageName: resolvedPkgName,
      packageCategory: resolvedPkgCat,
      packagePrice: resolvedPkgPrice,
      paymentStatus: data.paymentStatus || 'PAID',
      assignedCoach: data.assignedCoach || (currentRole === 'COACH' ? 'Assigned Coach' : 'Coach Neetu (Head Coach)'),
      startDate: startStr,
      endDate: endStr,
      age: data.age || 28,
      gender: data.gender || 'MALE',
      city: data.city || 'India',
      emergencyContact: data.emergencyContact || '',
      heightCm: data.heightCm || 175,
      startingWeightKg: startingWeight,
      currentWeightKg: currentWeight,
      targetWeightKg: targetWeight,
      targetDate: data.targetDate || '',
      injuriesOrMedicalConditions: data.injuriesOrMedicalConditions || 'None reported.',
      dietGoal: data.dietGoal || 'BUILD_MUSCLE',
      dietType: data.dietType || 'VEGETARIAN',
      dailyCalories: calTarget,
      proteinGrams: data.proteinGrams || Math.round(startingWeight * 2),
      carbsGrams: data.carbsGrams || Math.round((calTarget * 0.45) / 4),
      fatsGrams: data.fatsGrams || Math.round((calTarget * 0.25) / 9),
      waterLitres: data.waterLitres || 3.5,
      mealsPerDay: data.mealsPerDay || 4,
      allergiesOrRestrictions: data.allergiesOrRestrictions || 'None',
      cheatMealProtocol: data.cheatMealProtocol || '1 clean cheat meal weekly',
      workoutSplit: data.workoutSplit || 'Push / Pull / Legs',
      trainingDaysPerWeek: data.trainingDaysPerWeek || 5,
      experienceLevel: data.experienceLevel || 'INTERMEDIATE',
      cardioProtocol: data.cardioProtocol || '8,000 steps daily',
      strengthBenchmarks: data.strengthBenchmarks || { benchPressKg: 70, squatKg: 90, deadliftKg: 120, overheadPressKg: 40 },
      streakDays: 1,
      lastActivity: 'Just enrolled',
      orderIds: [],
      checkIns: data.checkIns || [
        {
          id: `chk_${Date.now()}`,
          date: startStr,
          weightKg: currentWeight,
          adherenceScore: 10,
          clientNotes: 'Client profile initialized. Ready to begin training.',
          coachFeedback: 'Welcome to the team! Protocol assigned and active.',
          photosUploaded: false
        }
      ],
      coachNotes: data.coachNotes || [
        {
          id: `cn_${Date.now()}`,
          createdAt: new Date().toISOString(),
          author: currentRole === 'SUPER_ADMIN' ? 'Admin' : currentRole.replace('_', ' '),
          type: 'GENERAL',
          content: `Client enrolled into ${resolvedPkgName} (${startStr} to ${endStr}). Initial protocol active.`
        }
      ]
    };

    setCustomers(prev => [newCustomer, ...(prev || [])]);
    saveCustomerToRealtimeDb(newCustomer);
    logAuditAction('CREATED_NEW_CLIENT', newCustomer.name, undefined, `${newCustomer.packageName} (Assigned: ${newCustomer.assignedCoach})`);

    const newNotif: AdminNotification = {
      id: `notif_${Date.now()}`,
      timestamp: 'Just now',
      title: `New Client Enrolled: ${newCustomer.name}`,
      message: `Directly onboarded to ${newCustomer.packageName}. Assigned to ${newCustomer.assignedCoach}.`,
      type: 'NEW_LEAD',
      read: false,
      linkSubtab: 'clients'
    };
    setNotifications(prev => [newNotif, ...prev]);

    return newCustomer;
  };

  const convertLeadToCustomer = (leadId: string, clientDetails?: Partial<Customer>): Customer => {
    const lead = leads.find(l => l.id === leadId);
    const existingCust = customers.find(c => lead && (c.email.toLowerCase() === lead.email.toLowerCase() || (lead.phone && c.phone === lead.phone)));
    
    const startingWeight = clientDetails?.startingWeightKg || lead?.weightKg || 75;
    const currentWeight = clientDetails?.currentWeightKg || lead?.weightKg || startingWeight;
    const targetWeight = clientDetails?.targetWeightKg || (lead?.goal === 'LOSE_WEIGHT' ? startingWeight - 6 : startingWeight + 4);
    const calTarget = clientDetails?.dailyCalories || lead?.calculatedCalories || 2000;

    // Carry forward selected package from Lead or ClientIntakeModal
    const pkgCandidate = clientDetails?.packageName || clientDetails?.programTier || lead?.packageName || lead?.challengeInterest;
    const pkgOpt = findPackageOption(pkgCandidate) || PACKAGE_CATALOG[0];
    const resolvedPkgName = pkgCandidate || pkgOpt.name;
    const resolvedPkgCat = clientDetails?.packageCategory || lead?.packageCategory || pkgOpt.category;
    const resolvedPkgPrice = clientDetails?.packagePrice ?? clientDetails?.totalSpent ?? lead?.packagePrice ?? lead?.estimatedValue ?? pkgOpt.price;
    const startStr = clientDetails?.startDate || getLocalDateString();
    const endStr = clientDetails?.endDate || calculateEndDateFromPackage(startStr, resolvedPkgName);

    const newCustomer: Customer = {
      id: existingCust ? existingCust.id : `cust_${Date.now()}`,
      name: clientDetails?.name || lead?.name || 'New Client',
      email: clientDetails?.email || lead?.email || `client_${Date.now()}@domain.com`,
      phone: clientDetails?.phone || lead?.phone || '',
      avatarUrl: clientDetails?.avatarUrl || existingCust?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      joinedDate: startStr,
      totalSpent: resolvedPkgPrice,
      status: clientDetails?.status || 'ACTIVE',
      programTier: resolvedPkgName,
      packageName: resolvedPkgName,
      packageCategory: resolvedPkgCat,
      packagePrice: resolvedPkgPrice,
      paymentStatus: clientDetails?.paymentStatus || 'PAID',
      assignedCoach: clientDetails?.assignedCoach || (lead?.assignedTo && lead.assignedTo !== 'Unassigned' ? lead.assignedTo : 'Coach Neetu (Head Coach)'),
      startDate: startStr,
      endDate: endStr,
      age: clientDetails?.age || lead?.age || 29,
      gender: clientDetails?.gender || (lead?.sex === 'female' ? 'FEMALE' : 'MALE'),
      city: clientDetails?.city || 'India',
      emergencyContact: clientDetails?.emergencyContact || '',
      heightCm: clientDetails?.heightCm || lead?.heightCm || 175,
      startingWeightKg: startingWeight,
      currentWeightKg: currentWeight,
      targetWeightKg: targetWeight,
      targetDate: clientDetails?.targetDate || '',
      injuriesOrMedicalConditions: clientDetails?.injuriesOrMedicalConditions || 'None reported.',
      dietGoal: clientDetails?.dietGoal || (lead?.goal as any) || 'BUILD_MUSCLE',
      dietType: clientDetails?.dietType || (lead?.dietType as any) || 'VEGETARIAN',
      dailyCalories: calTarget,
      proteinGrams: clientDetails?.proteinGrams || Math.round(startingWeight * 2),
      carbsGrams: clientDetails?.carbsGrams || Math.round((calTarget * 0.45) / 4),
      fatsGrams: clientDetails?.fatsGrams || Math.round((calTarget * 0.25) / 9),
      waterLitres: clientDetails?.waterLitres || 3.5,
      mealsPerDay: clientDetails?.mealsPerDay || (lead?.dietPreferences?.mealsPerDay || 4),
      allergiesOrRestrictions: clientDetails?.allergiesOrRestrictions || (lead?.dietPreferences?.restrictions?.join(', ') || 'None'),
      cheatMealProtocol: clientDetails?.cheatMealProtocol || '1 clean cheat meal weekly',
      workoutSplit: clientDetails?.workoutSplit || (lead?.workoutPreferences?.daysPerWeek === 4 ? '4-Day Upper / Lower' : 'Push / Pull / Legs 6-Day'),
      trainingDaysPerWeek: clientDetails?.trainingDaysPerWeek || (lead?.workoutPreferences?.daysPerWeek || 4),
      experienceLevel: clientDetails?.experienceLevel || (lead?.workoutPreferences?.experience as any) || 'INTERMEDIATE',
      cardioProtocol: clientDetails?.cardioProtocol || '8,500 daily steps',
      strengthBenchmarks: clientDetails?.strengthBenchmarks || { benchPressKg: 70, squatKg: 90, deadliftKg: 120, overheadPressKg: 40 },
      streakDays: 1,
      lastActivity: 'Converted from Lead',
      orderIds: existingCust ? existingCust.orderIds : [],
      convertedFromLeadId: leadId,
      assignedWorkoutPlan: existingCust?.assignedWorkoutPlan,
      assignedDietPlan: existingCust?.assignedDietPlan,
      checkIns: existingCust?.checkIns || [
        {
          id: `chk_${Date.now()}`,
          date: startStr,
          weightKg: currentWeight,
          adherenceScore: 10,
          clientNotes: 'Initial onboarding check-in. Ready to begin protocol.',
          coachFeedback: 'Welcome aboard! Dial in water and initial meal prep today.',
          photosUploaded: false
        }
      ],
      coachNotes: [
        {
          id: `cn_${Date.now()}`,
          createdAt: new Date().toISOString(),
          author: currentRole === 'SUPER_ADMIN' ? 'Admin' : currentRole.replace('_', ' '),
          type: 'GENERAL',
          content: `Converted from CRM Lead (${lead?.source?.replace(/_/g, ' ') || 'CRM'}). Package: ${resolvedPkgName} (${startStr} to ${endStr}). Starting: ${startingWeight}kg, Goal: ${targetWeight}kg.`
        },
        ...(existingCust?.coachNotes || [])
      ]
    };

    setCustomers(prev => {
      const list = prev || [];
      const filtered = list.filter(c => c.id !== newCustomer.id && (!existingCust || c.id !== existingCust.id));
      const nextList = [newCustomer, ...filtered];
      try {
        localStorage.setItem('fitnetheist_customers', JSON.stringify(nextList));
      } catch {}
      return nextList;
    });

    // Update the lead status to CONVERTED
    setLeads(prev => (prev || []).map(l => {
      if (l.id === leadId) {
        return {
          ...l,
          status: 'CONVERTED' as LeadStatus,
          activities: [
            {
              id: `act_${Date.now()}`,
              timestamp: new Date().toISOString(),
              type: 'CONVERTED' as const,
              description: `Successfully converted to active Client Profile (#${newCustomer.id})`,
              performedBy: currentRole.replace('_', ' ')
            },
            ...(Array.isArray(l.activities) ? l.activities : [])
          ]
        };
      }
      return l;
    }));

    // Realtime Database Sync
    saveCustomerToRealtimeDb(newCustomer);
    if (lead) {
      saveLeadToRealtimeDb({
        ...lead,
        status: 'CONVERTED',
        lastUpdated: new Date().toISOString()
      });
    }

    logAuditAction('CONVERTED_LEAD_TO_CLIENT', newCustomer.name, lead?.status, 'CONVERTED');

    const newNotif: AdminNotification = {
      id: `notif_${Date.now()}`,
      timestamp: 'Just now',
      title: `Lead Converted: ${newCustomer.name}`,
      message: `Enrolled into ${newCustomer.programTier}. Client profile created.`,
      type: 'NEW_PURCHASE',
      read: false,
      linkSubtab: 'clients'
    };
    setNotifications(prev => [newNotif, ...prev]);

    return newCustomer;
  };

  const deleteCustomer = (customerId: string) => {
    setCustomers(prev => (prev || []).filter(c => c.id !== customerId));
    logAuditAction('DELETED_CUSTOMER_PROFILE', customerId);
  };

  const addClientCheckIn = (customerId: string, checkIn: Omit<ClientCheckIn, 'id'>) => {
    const newCheckIn: ClientCheckIn = {
      id: `chk_${Date.now()}`,
      ...checkIn
    };
    setCustomers(prev => (prev || []).map(c => {
      if (c.id === customerId || c.convertedFromLeadId === customerId || (c.convertedFromLeadId && `cust_${c.convertedFromLeadId.replace('lead_', '')}` === customerId)) {
        const existingCheckIns = Array.isArray(c.checkIns) ? c.checkIns : [];
        const updated: Customer = {
          ...c,
          currentWeightKg: checkIn.weightKg || c.currentWeightKg,
          lastActivity: 'Logged Check-in',
          streakDays: (c.streakDays || 0) + 1,
          checkIns: [newCheckIn, ...existingCheckIns]
        };
        saveCustomerToRealtimeDb(updated);
        return updated;
      }
      return c;
    }));
    logAuditAction('LOGGED_CLIENT_CHECKIN', customerId, undefined, `Weight: ${checkIn.weightKg}kg | Adherence: ${checkIn.adherenceScore}/10`);
  };

  const addClientCoachNote = (customerId: string, note: Omit<ClientCoachNote, 'id' | 'createdAt'>) => {
    const newNote: ClientCoachNote = {
      id: `cn_${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...note
    };
    setCustomers(prev => (prev || []).map(c => {
      if (c.id === customerId || c.convertedFromLeadId === customerId || (c.convertedFromLeadId && `cust_${c.convertedFromLeadId.replace('lead_', '')}` === customerId)) {
        const existingNotes = Array.isArray(c.coachNotes) ? c.coachNotes : [];
        const updated: Customer = {
          ...c,
          lastActivity: 'Coach Note Added',
          coachNotes: [newNote, ...existingNotes]
        };
        saveCustomerToRealtimeDb(updated);
        return updated;
      }
      return c;
    }));
    logAuditAction('ADDED_CLIENT_COACH_NOTE', customerId, undefined, note.type);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, paymentStatus: status } : o));
    logAuditAction('UPDATED_ORDER_STATUS', orderId, undefined, status);
  };

  const updateSubscriptionStatus = (subId: string, status: SubscriptionStatus) => {
    setSubscriptions(prev => prev.map(s => s.id === subId ? { ...s, status } : s));
    logAuditAction('UPDATED_SUBSCRIPTION_STATUS', subId, undefined, status);
  };

  // Invoice & Receipt operations
  const createInvoice = (invoice: Invoice) => {
    setInvoices(prev => [invoice, ...(prev || [])]);
    saveInvoiceToRealtimeDb(invoice);
    logAuditAction('CREATED_INVOICE_RECEIPT', invoice.invoiceNumber, undefined, `₹${invoice.totalAmount} (${invoice.type}) for ${invoice.clientName}`);
  };

  const updateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    let updatedInv: Invoice | undefined;
    setInvoices(prev => (prev || []).map(inv => {
      if (inv.id === id) {
        updatedInv = { ...inv, status };
        return updatedInv;
      }
      return inv;
    }));
    if (updatedInv) {
      saveInvoiceToRealtimeDb(updatedInv);
    }
    logAuditAction('UPDATED_INVOICE_STATUS', id, undefined, status);
  };

  const deleteInvoice = (id: string) => {
    setInvoices(prev => (prev || []).filter(inv => inv.id !== id));
    deleteInvoiceFromRealtimeDb(id);
    logAuditAction('DELETED_INVOICE', id);
  };

  // CMS Section controls
  const activePage = cmsPages.find(p => p.slug === 'home') || cmsPages[0];

  const toggleSection = (pageId: string, sectionId: string) => {
    setCmsPages(prev => prev.map(page => {
      if (page.id === pageId) {
        const updatedSections = page.sections.map(s => s.id === sectionId ? { ...s, enabled: !s.enabled } : s);
        return { ...page, sections: updatedSections, lastUpdated: new Date().toISOString() };
      }
      return page;
    }));
    logAuditAction('TOGGLED_CMS_SECTION', sectionId);
  };

  const reorderSection = (pageId: string, sectionId: string, direction: 'UP' | 'DOWN') => {
    setCmsPages(prev => prev.map(page => {
      if (page.id === pageId) {
        const sorted = [...page.sections].sort((a, b) => a.order - b.order);
        const index = sorted.findIndex(s => s.id === sectionId);
        if (index < 0) return page;

        if (direction === 'UP' && index > 0) {
          const currentOrder = sorted[index].order;
          sorted[index].order = sorted[index - 1].order;
          sorted[index - 1].order = currentOrder;
        } else if (direction === 'DOWN' && index < sorted.length - 1) {
          const currentOrder = sorted[index].order;
          sorted[index].order = sorted[index + 1].order;
          sorted[index + 1].order = currentOrder;
        }

        return { ...page, sections: sorted.sort((a, b) => a.order - b.order), lastUpdated: new Date().toISOString() };
      }
      return page;
    }));
    logAuditAction('REORDERED_CMS_SECTION', sectionId, undefined, direction);
  };

  const updateSection = (pageId: string, sectionId: string, updates: Partial<CMSSection>) => {
    setCmsPages(prev => prev.map(page => {
      if (page.id === pageId) {
        const updatedSections = page.sections.map(s => s.id === sectionId ? { ...s, ...updates } : s);
        return { ...page, sections: updatedSections, lastUpdated: new Date().toISOString() };
      }
      return page;
    }));
    logAuditAction('EDITED_CMS_SECTION_CONTENT', sectionId);
  };

  const savePageDraft = (pageId: string) => {
    logAuditAction('SAVED_PAGE_DRAFT', pageId);
  };

  const publishPage = (pageId: string) => {
    setCmsPages(prev => prev.map(p => p.id === pageId ? { ...p, isPublished: true, lastUpdated: new Date().toISOString(), updatedBy: currentRole } : p));
    logAuditAction('PUBLISHED_CMS_PAGE_LIVE', pageId);
  };

  // Blog CMS
  const saveBlogPost = (post: Partial<BlogPost>) => {
    if (post.id) {
      setBlogPosts(prev => prev.map(p => p.id === post.id ? { ...p, ...post } as BlogPost : p));
      logAuditAction('UPDATED_BLOG_POST', post.title || post.id);
    } else {
      const newPost: BlogPost = {
        id: `blog_${Date.now()}`,
        title: post.title || 'Untitled Protocol Guide',
        slug: post.slug || `article-${Date.now()}`,
        featuredImage: post.featuredImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
        excerpt: post.excerpt || '',
        content: post.content || '',
        author: post.author || 'Fitnetheist Research Group',
        category: post.category || 'Nutrition',
        tags: post.tags || ['Fitness', 'Protocol'],
        seoTitle: post.seoTitle || post.title || '',
        seoDescription: post.seoDescription || post.excerpt || '',
        status: post.status || 'PUBLISHED',
        publishDate: new Date().toISOString().split('T')[0]
      };
      setBlogPosts(prev => [newPost, ...prev]);
      logAuditAction('CREATED_BLOG_POST', newPost.title);
    }
  };

  const deleteBlogPost = (id: string) => {
    setBlogPosts(prev => prev.filter(p => p.id !== id));
    logAuditAction('DELETED_BLOG_POST', id);
  };

  // FAQ CMS
  const saveFaq = (faq: Partial<FAQItem>) => {
    if (faq.id) {
      setFaqs(prev => prev.map(f => f.id === faq.id ? { ...f, ...faq } as FAQItem : f));
      logAuditAction('UPDATED_FAQ_ITEM', faq.question || faq.id);
    } else {
      const newFaq: FAQItem = {
        id: `faq_${Date.now()}`,
        question: faq.question || 'New FAQ Question',
        answer: faq.answer || 'Detailed answer protocol explanation.',
        category: faq.category || 'GENERAL',
        order: faqs.length + 1,
        isPublished: faq.isPublished ?? true
      };
      setFaqs(prev => [...prev, newFaq]);
      logAuditAction('CREATED_FAQ_ITEM', newFaq.question);
    }
  };

  const deleteFaq = (id: string) => {
    setFaqs(prev => prev.filter(f => f.id !== id));
    logAuditAction('DELETED_FAQ_ITEM', id);
  };

  // Media Library
  const addMediaItem = (item: Omit<MediaItem, 'id' | 'uploadDate'>) => {
    const newItem: MediaItem = {
      ...item,
      id: `med_${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0]
    };
    setMediaLibrary(prev => [newItem, ...prev]);
    logAuditAction('UPLOADED_MEDIA_ASSET', newItem.filename);
  };

  const deleteMediaItem = (id: string) => {
    setMediaLibrary(prev => prev.filter(m => m.id !== id));
    logAuditAction('DELETED_MEDIA_ASSET', id);
  };

  // Nav & SEO
  const updateNavItems = (items: NavigationItem[]) => {
    setNavItems(items);
    logAuditAction('UPDATED_NAVIGATION_ARCHITECTURE', 'Header/Footer Nav Matrix');
  };

  const updateSeoConfig = (config: Partial<SEOConfig>) => {
    setSeoConfig(prev => ({ ...prev, ...config }));
    logAuditAction('UPDATED_GLOBAL_SEO_METADATA', 'Meta OpenGraph Configuration');
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Testimonials
  const updateTestimonialStatus = (id: string, status: 'APPROVED' | 'REJECTED') => {
    setTestimonials(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, status } : t);
      const target = updated.find(t => t.id === id);
      if (target) saveTestimonialToRealtimeDb(target);
      return updated;
    });
    logAuditAction('MODERATED_TESTIMONIAL', id, undefined, status);
  };

  const updateTestimonial = (id: string, updates: Partial<{
    name: string;
    photo: string;
    quote: string;
    goal: string;
    challengeName: string;
    rating: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
  }>) => {
    setTestimonials(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, ...updates } : t);
      const target = updated.find(t => t.id === id);
      if (target) saveTestimonialToRealtimeDb(target);
      return updated;
    });
    logAuditAction('UPDATED_TESTIMONIAL', id, undefined, updates.name || 'Edited');
  };

  const addTestimonial = (testimonial: {
    name: string;
    photo: string;
    quote: string;
    goal: string;
    challengeName: string;
    rating: number;
    status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  }) => {
    const newItem = {
      id: `test-${Date.now()}`,
      name: testimonial.name,
      photo: testimonial.photo || '/logo.jpg',
      quote: testimonial.quote,
      goal: testimonial.goal,
      challengeName: testimonial.challengeName || '1-on-1 Coaching',
      rating: testimonial.rating || 5,
      status: testimonial.status || ('APPROVED' as const),
      submittedDate: new Date().toISOString().split('T')[0]
    };
    setTestimonials(prev => [newItem, ...prev]);
    saveTestimonialToRealtimeDb(newItem);
    logAuditAction('ADDED_TESTIMONIAL', newItem.id, undefined, newItem.name);
  };

  const deleteTestimonial = (id: string) => {
    setTestimonials(prev => prev.filter(t => t.id !== id));
    deleteTestimonialFromRealtimeDb(id);
    logAuditAction('DELETED_TESTIMONIAL', id);
  };

  return (
    <AdminContext.Provider value={{
      isAdminAuthenticated,
      adminLogin,
      adminLogout,
      currentRole,
      setCurrentRole,
      activeSubtab,
      setActiveSubtab,
      selectedLeadId,
      setSelectedLeadId,
      selectedCustomerId,
      setSelectedCustomerId,
      invoices,
      createInvoice,
      updateInvoiceStatus,
      deleteInvoice,
      leads,
      scoringRules,
      updateScoringRules,
      trackLeadEvent,
      captureLead,
      updateLead,
      updateLeadStatus,
      assignLead,
      addLeadNote,
      scheduleFollowUp,
      toggleLeadTag,
      deleteLead,
      customers,
      addCustomer,
      convertLeadToCustomer,
      convertLeadToClient: convertLeadToCustomer,
      updateCustomer,
      deleteCustomer,
      addClientCheckIn,
      addClientCoachNote,
      customDietPlans,
      saveCustomDietPlan,
      deleteCustomDietPlan,
      assignDietPlanToClient,
      dailyDietTrackingByClient,
      orders,
      updateOrderStatus,
      subscriptions,
      updateSubscriptionStatus,
      cmsPages,
      activePage,
      toggleSection,
      reorderSection,
      updateSection,
      savePageDraft,
      publishPage,
      blogPosts,
      saveBlogPost,
      deleteBlogPost,
      faqs,
      saveFaq,
      deleteFaq,
      mediaLibrary,
      addMediaItem,
      deleteMediaItem,
      navItems,
      updateNavItems,
      seoConfig,
      updateSeoConfig,
      auditLogs,
      logAuditAction,
      notifications,
      markNotificationRead,
      clearAllNotifications,
      testimonials,
      updateTestimonialStatus,
      updateTestimonial,
      addTestimonial,
      deleteTestimonial,
      consentForms,
      submitConsentForm,
      updateConsentFormStatus,
      deleteConsentForm
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
