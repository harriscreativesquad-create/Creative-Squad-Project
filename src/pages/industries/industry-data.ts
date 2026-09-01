import {
  Home,
  Briefcase,
  Plane,
  Globe,
  Hotel,
  UtensilsCrossed,
  Scissors,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type IndustryId =
  | "real-estate"
  | "property-brokers"
  | "travel-agencies"
  | "tourism"
  | "hotels"
  | "restaurants"
  | "salons";

export type IndustryData = {
  id: IndustryId;
  slug: string;
  name: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  accentColor: string;
  accentBg: string;
  darkAccentBg: string;
  icon: LucideIcon;
  stats: Array<{ value: string; label: string }>;
  painPoints: Array<{ title: string; description: string }>;
  solutions: Array<{ title: string; description: string; icon: string }>;
  features: Array<{ title: string; description: string }>;
  testimonial: { quote: string; name: string; role: string; avatar: string };
  ctaHeadline: string;
  ctaSubheadline: string;
};

export const INDUSTRIES: IndustryData[] = [
  {
    id: "real-estate",
    slug: "real-estate",
    name: "Real Estate Agencies",
    tagline: "Dominate local property searches",
    heroHeadline: "Get Found by Buyers & Sellers in Your Market",
    heroSubheadline:
      "LocalGrowth AI helps real estate agencies climb local search rankings, generate more listing inquiries, and outshine competitors on Google Maps.",
    heroImage:
      "https://images.unsplash.com/photo-1505843795480-5cfb3c03f6ff?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjByZWFsJTIwZXN0YXRlJTIwcHJvcGVydHklMjBtb2Rlcm4lMjBob21lJTIwYWVyaWFsfGVufDB8fHx8MTc4Njk0OTU4Nnww&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-blue-600 dark:text-blue-400",
    accentBg: "bg-blue-50 dark:bg-blue-950",
    darkAccentBg: "bg-blue-600",
    icon: Home,
    stats: [
      { value: "78%", label: "of home searches start on Google" },
      { value: "3.4x", label: "more leads from optimized profiles" },
      { value: "92%", label: "of buyers check reviews before calling" },
      { value: "60%", label: "of local searches lead to an inquiry" },
    ],
    painPoints: [
      {
        title: "Buried by national portals",
        description:
          "Zillow and Realtor.com dominate search results, making it nearly impossible for local agencies to get visibility without paying for ads.",
      },
      {
        title: "Outdated Google Business Profiles",
        description:
          "Most agencies have incomplete profiles — missing hours, no photos, sparse descriptions — which tanks their local ranking.",
      },
      {
        title: "No system for reviews",
        description:
          "Happy clients rarely leave reviews on their own, but negative ones spread fast. Without a strategy, your star rating stagnates.",
      },
      {
        title: "Generic content that doesn't convert",
        description:
          "Cookie-cutter listings and descriptions don't reflect local expertise, making it hard to stand out in a competitive market.",
      },
    ],
    solutions: [
      {
        title: "Neighborhood SEO Audit",
        description:
          "Score your agency's visibility in every target neighborhood and get a prioritized action plan to rise above portal competition.",
        icon: "🏠",
      },
      {
        title: "Listing-Optimized Content",
        description:
          "AI-generated property descriptions, neighborhood guides, and GBP posts that rank for hyper-local search terms buyers actually use.",
        icon: "✍️",
      },
      {
        title: "Review Generation System",
        description:
          "Automated response templates and follow-up prompts that turn every closed deal into a 5-star review.",
        icon: "⭐",
      },
    ],
    features: [
      {
        title: "Local keyword tracking",
        description: "Track rankings for \"[city] real estate agency\" and neighborhood-level searches.",
      },
      {
        title: "Google Maps optimization",
        description: "Get your pin to the top of Google Maps for every listing area you serve.",
      },
      {
        title: "Competitor gap analysis",
        description: "See exactly what top-ranking agencies are doing differently and replicate their strategy.",
      },
      {
        title: "AI content for every listing",
        description: "Generate SEO-rich descriptions, FAQs, and social posts in seconds.",
      },
    ],
    testimonial: {
      quote:
        "Within 6 weeks of using LocalGrowth AI, we went from page 3 to the top of Google Maps for 'real estate agency [city]'. Inquiries from Google are up 210%.",
      name: "David Park",
      role: "Principal, Park & Associates Realty",
      avatar: "DP",
    },
    ctaHeadline: "Start Dominating Local Property Searches",
    ctaSubheadline:
      "Join 2,400+ real estate agencies using LocalGrowth AI to win more listings.",
  },
  {
    id: "property-brokers",
    slug: "property-brokers",
    name: "Property Brokers",
    tagline: "Build authority. Close more deals.",
    heroHeadline: "Be the First Broker Clients Find — and Trust",
    heroSubheadline:
      "LocalGrowth AI gives independent property brokers and boutique firms the SEO tools to compete with national networks and be found by serious buyers and sellers.",
    heroImage:
      "https://images.unsplash.com/photo-1781229771042-2a859f8f8022?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwxfHxyZWFsJTIwZXN0YXRlJTIwYnJva2VyJTIwcHJvZmVzc2lvbmFsJTIwb2ZmaWNlJTIwaGFuZHNoYWtlfGVufDB8fHx8MTc4Njk0OTU4Nnww&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-indigo-600 dark:text-indigo-400",
    accentBg: "bg-indigo-50 dark:bg-indigo-950",
    darkAccentBg: "bg-indigo-600",
    icon: Briefcase,
    stats: [
      { value: "85%", label: "of buyers research brokers online first" },
      { value: "4.7★", label: "avg star rating of top-ranked brokers" },
      { value: "2.8x", label: "more deals with a complete GBP profile" },
      { value: "67%", label: "of seller leads come via local search" },
    ],
    painPoints: [
      {
        title: "Hard to stand out as an individual",
        description:
          "Competing against RE/MAX, Keller Williams, and other national brands on Google is overwhelming without the right strategy.",
      },
      {
        title: "Referral-only growth has a ceiling",
        description:
          "Word of mouth is great, but it doesn't scale. You're leaving hundreds of inquiries on the table from people searching right now.",
      },
      {
        title: "Personal brand is invisible online",
        description:
          "Clients want to know who they're working with. If your digital presence doesn't communicate your expertise, they'll call someone else.",
      },
      {
        title: "No time for marketing",
        description:
          "Brokers are deal-makers, not marketers. You need a system that works in the background while you focus on clients.",
      },
    ],
    solutions: [
      {
        title: "Personal Brand SEO",
        description:
          "Optimize your individual Google Business Profile and personal website to rank for broker-specific searches in your target areas.",
        icon: "🧑‍💼",
      },
      {
        title: "Authority Content Engine",
        description:
          "AI-written market reports, neighborhood insights, and Q&As that position you as the local expert buyers and sellers trust.",
        icon: "📝",
      },
      {
        title: "Review & Reputation Manager",
        description:
          "Capture post-closing reviews automatically and respond to all feedback with professional, AI-drafted replies.",
        icon: "⭐",
      },
    ],
    features: [
      {
        title: "Individual broker GBP optimization",
        description: "Your profile fully optimized to rank for your name, specialty, and service areas.",
      },
      {
        title: "Market report content generation",
        description: "Monthly market summaries and area guides written by AI, reviewed by you.",
      },
      {
        title: "Review response automation",
        description: "Professional responses drafted within seconds for every new review.",
      },
      {
        title: "Local ranking dashboard",
        description: "See exactly where you rank vs. competitor brokers for every key search term.",
      },
    ],
    testimonial: {
      quote:
        "I was getting maybe 1-2 inbound leads a month from Google. After 8 weeks with LocalGrowth AI, I'm averaging 12. The profile optimization alone was worth it.",
      name: "Amara Osei",
      role: "Independent Broker, Osei Property Group",
      avatar: "AO",
    },
    ctaHeadline: "Build Your Local Authority as a Broker",
    ctaSubheadline:
      "Over 800 independent brokers use LocalGrowth AI to win more clients without cold calling.",
  },
  {
    id: "travel-agencies",
    slug: "travel-agencies",
    name: "Travel Agencies",
    tagline: "Turn local searches into booked trips",
    heroHeadline: "Fill Your Pipeline with Travelers Who Are Ready to Book",
    heroSubheadline:
      "When someone searches for a travel agency near them, LocalGrowth AI makes sure they find you first — and choose you over online-only competitors.",
    heroImage:
      "https://images.unsplash.com/photo-1554481923-a6918bd997bc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwyfHx0cmF2ZWwlMjBhZ2VuY3klMjBhZHZlbnR1cmUlMjBleG90aWMlMjBkZXN0aW5hdGlvbiUyMHRvdXJpc218ZW58MHx8fHwxNzg2OTQ5NTg2fDA&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-sky-600 dark:text-sky-400",
    accentBg: "bg-sky-50 dark:bg-sky-950",
    darkAccentBg: "bg-sky-600",
    icon: Plane,
    stats: [
      { value: "71%", label: "of travelers use Google to find agencies" },
      { value: "5.1x", label: "more bookings with top-3 Maps ranking" },
      { value: "88%", label: "check reviews before booking travel" },
      { value: "3.9x", label: "ROI from local SEO vs. paid ads" },
    ],
    painPoints: [
      {
        title: "Competing with Expedia and booking.com",
        description:
          "Online travel giants dominate generic searches. Local agencies must win on hyper-local, service-specific queries where they have the edge.",
      },
      {
        title: "Seasonal inquiry spikes",
        description:
          "When demand peaks, you need to be visible. Many agencies are invisible on Google exactly when customers are searching most.",
      },
      {
        title: "Underutilized local advantage",
        description:
          "Personal service and local knowledge are your biggest differentiators — but if your Google presence doesn't communicate them, you lose to algorithms.",
      },
      {
        title: "Stale content and outdated profiles",
        description:
          "Destination guides, travel tips, and GBP posts go stale fast. Keeping content fresh is time-consuming without the right tools.",
      },
    ],
    solutions: [
      {
        title: "Destination SEO Strategy",
        description:
          "Get found for every destination you sell — honeymoons in the Maldives, Europe tours, Caribbean cruises — all optimized for local search.",
        icon: "✈️",
      },
      {
        title: "AI Travel Content Generator",
        description:
          "Fresh destination guides, itineraries, and FAQs generated by AI and optimized to rank in your city.",
        icon: "🗺️",
      },
      {
        title: "Trust-Building Reviews",
        description:
          "After every trip, capture a 5-star review with perfectly timed requests and AI-drafted response templates.",
        icon: "💬",
      },
    ],
    features: [
      {
        title: "Destination keyword tracking",
        description: "Track rankings for every destination + your city combination.",
      },
      {
        title: "Seasonal content calendar",
        description: "AI-generated content timed to when customers are planning each type of trip.",
      },
      {
        title: "Google Business photo optimizer",
        description: "Recommendations for photos that boost engagement on your Maps listing.",
      },
      {
        title: "Post-trip review requests",
        description: "Automated review capture strategy for the perfect post-trip moment.",
      },
    ],
    testimonial: {
      quote:
        "We're a small agency up against Expedia and TripAdvisor. LocalGrowth AI helped us rank #1 on Google Maps for 'travel agency [city]'. Bookings are up 140%.",
      name: "Priya Mehta",
      role: "Owner, Wanderlust Travel Boutique",
      avatar: "PM",
    },
    ctaHeadline: "Rank #1 in Your City for Travel Searches",
    ctaSubheadline:
      "Join 600+ travel agencies growing their bookings with LocalGrowth AI.",
  },
  {
    id: "tourism",
    slug: "tourism",
    name: "Tourism Companies",
    tagline: "Get discovered by every visitor in your area",
    heroHeadline: "Be the Must-Visit Experience in Your Destination",
    heroSubheadline:
      "LocalGrowth AI helps tour operators, attractions, and tourism businesses get found on Google Maps, earn glowing reviews, and fill every tour.",
    heroImage:
      "https://images.unsplash.com/photo-1609137144813-7d9921338f24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwxfHx0cmF2ZWwlMjBhZ2VuY3klMjBhZHZlbnR1cmUlMjBleG90aWMlMjBkZXN0aW5hdGlvbiUyMHRvdXJpc218ZW58MHx8fHwxNzg2OTQ5NTg2fDA&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-emerald-600 dark:text-emerald-400",
    accentBg: "bg-emerald-50 dark:bg-emerald-950",
    darkAccentBg: "bg-emerald-600",
    icon: Globe,
    stats: [
      { value: "82%", label: "of tourists use Google to find activities" },
      { value: "4.5★", label: "avg rating needed to win the booking" },
      { value: "6.2x", label: "more bookings at Google Maps position #1" },
      { value: "75%", label: "of bookings influenced by online reviews" },
    ],
    painPoints: [
      {
        title: "Invisible to spontaneous visitors",
        description:
          "Tourists make last-minute decisions on their phones. If you're not on the first screen of Google Maps, they're booking your competitor.",
      },
      {
        title: "TripAdvisor dependency",
        description:
          "Over-relying on third-party platforms means algorithm changes can tank your visibility overnight. Own your Google presence.",
      },
      {
        title: "Seasonal feast and famine",
        description:
          "Getting found in peak season is hard enough. Getting found in the off-season to drive year-round revenue is even harder.",
      },
      {
        title: "Review volume is inconsistent",
        description:
          "You run a great tour but reviews trickle in. Without a systematic approach, your star rating doesn't reflect your actual quality.",
      },
    ],
    solutions: [
      {
        title: "Tourist Activity SEO",
        description:
          "Optimize for every 'things to do in [city]', '[activity] near me', and experience-type search that visitors use.",
        icon: "🗺️",
      },
      {
        title: "Experience Content Engine",
        description:
          "AI-written tour descriptions, FAQ pages, and GBP posts that help you rank AND convert visitors into bookings.",
        icon: "📸",
      },
      {
        title: "Review Volume Booster",
        description:
          "Systematic post-tour review requests and professional response templates that build social proof fast.",
        icon: "⭐",
      },
    ],
    features: [
      {
        title: "Activity keyword optimization",
        description: "Rank for every experience type in your destination city.",
      },
      {
        title: "Tour description generator",
        description: "Compelling, SEO-rich descriptions for every tour and experience you offer.",
      },
      {
        title: "Peak season content calendar",
        description: "Content strategy timed to traveler planning cycles for each season.",
      },
      {
        title: "Multi-language GBP support",
        description: "Optimize your profile for international visitors searching in their language.",
      },
    ],
    testimonial: {
      quote:
        "We went from 80 reviews to 340 in four months. Our Google Maps ranking jumped from position 7 to position 2. Summer was fully booked two months in advance.",
      name: "Carlos Rivera",
      role: "Founder, Urban Adventures Tours",
      avatar: "CR",
    },
    ctaHeadline: "Fill Every Tour with LocalGrowth AI",
    ctaSubheadline:
      "900+ tourism operators trust LocalGrowth AI to stay visible and fully booked.",
  },
  {
    id: "hotels",
    slug: "hotels",
    name: "Hotels",
    tagline: "Drive direct bookings from local search",
    heroHeadline: "More Direct Bookings. Less OTA Commission.",
    heroSubheadline:
      "LocalGrowth AI helps boutique hotels and independent properties rank higher on Google, build trust with glowing reviews, and win guests before they ever reach Booking.com.",
    heroImage:
      "https://images.unsplash.com/photo-1646991761123-d83ce47c30c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwzfHxsdXh1cnklMjBob3RlbCUyMGxvYmJ5JTIwaW50ZXJpb3IlMjBlbGVnYW50fGVufDB8fHx8MTc4NjgwNDIyNnww&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-amber-600 dark:text-amber-400",
    accentBg: "bg-amber-50 dark:bg-amber-950",
    darkAccentBg: "bg-amber-600",
    icon: Hotel,
    stats: [
      { value: "58%", label: "of hotel searches start on Google" },
      { value: "15-25%", label: "OTA commission saved with direct bookings" },
      { value: "4.2x", label: "more direct bookings with optimized GBP" },
      { value: "91%", label: "of guests read reviews before booking" },
    ],
    painPoints: [
      {
        title: "OTA dependency drains margins",
        description:
          "Paying 15–25% commission to Booking.com and Expedia on every room eats into profitability. Direct bookings are the cure.",
      },
      {
        title: "Overshadowed by chains",
        description:
          "Marriott and Hilton have massive SEO budgets. Independent hotels need smart local tactics to win nearby search traffic.",
      },
      {
        title: "Review management is overwhelming",
        description:
          "Responding to reviews across Google, TripAdvisor, and Booking.com is a full-time job — and ignoring them costs you bookings.",
      },
      {
        title: "Content doesn't differentiate",
        description:
          "Generic room descriptions and stock photos don't tell your hotel's story or convert searchers into direct guests.",
      },
    ],
    solutions: [
      {
        title: "Local Hotel SEO Audit",
        description:
          "Deep analysis of your hotel's Google presence with a prioritized action plan to outrank OTA listings and chain competitors.",
        icon: "🏨",
      },
      {
        title: "Guest Experience Content",
        description:
          "AI-generated property descriptions, local area guides, and seasonal GBP posts that convert searchers into direct bookings.",
        icon: "✍️",
      },
      {
        title: "Review Response Center",
        description:
          "Respond to every guest review on every platform with professional, brand-consistent replies drafted by AI in seconds.",
        icon: "💬",
      },
    ],
    features: [
      {
        title: "Hotel-specific GBP optimization",
        description: "Amenities, check-in info, photos, and policies — all optimized for maximum visibility.",
      },
      {
        title: "Competitor hotel tracking",
        description: "Monitor how you rank vs. nearby hotels for every key search term.",
      },
      {
        title: "Local area content",
        description: "AI-written neighborhood guides that attract guests searching things to do near your hotel.",
      },
      {
        title: "Cross-platform review management",
        description: "One dashboard for Google, TripAdvisor, and Booking.com review responses.",
      },
    ],
    testimonial: {
      quote:
        "We cut our OTA bookings by 30% and replaced them with direct bookings in 4 months. LocalGrowth AI's Google Business optimization was the turning point.",
      name: "Sophie Laurent",
      role: "GM, Maison du Quartier Boutique Hotel",
      avatar: "SL",
    },
    ctaHeadline: "Cut OTA Fees. Win More Direct Bookings.",
    ctaSubheadline:
      "1,200+ hotels are using LocalGrowth AI to build a direct booking engine on Google.",
  },
  {
    id: "restaurants",
    slug: "restaurants",
    name: "Restaurants",
    tagline: "Pack your tables with local search traffic",
    heroHeadline: "Be the Restaurant Everyone Finds on Google",
    heroSubheadline:
      "LocalGrowth AI helps restaurants dominate 'restaurants near me' searches, build a 5-star reputation, and turn hungry locals into loyal regulars.",
    heroImage:
      "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwzfHxyZXN0YXVyYW50JTIwZmluZSUyMGRpbmluZyUyMGZvb2QlMjBhbWJpYW5jZXxlbnwwfHx8fDE3ODY5NDk1ODd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-orange-600 dark:text-orange-400",
    accentBg: "bg-orange-50 dark:bg-orange-950",
    darkAccentBg: "bg-orange-600",
    icon: UtensilsCrossed,
    stats: [
      { value: "84%", label: "of diners search Google before choosing" },
      { value: "4.4★", label: "minimum rating to be considered by diners" },
      { value: "3.7x", label: "more walk-ins from Google Maps position #1" },
      { value: "70%", label: "of restaurant searches happen on mobile" },
    ],
    painPoints: [
      {
        title: "Buried under Yelp and DoorDash",
        description:
          "Third-party food apps dominate search results and charge heavy commissions. You need a direct Google presence to compete.",
      },
      {
        title: "Negative reviews hurt badly",
        description:
          "One bad review can cost you 30 covers a week. Most restaurants don't have a strategy to manage and respond to reviews effectively.",
      },
      {
        title: "No time for marketing",
        description:
          "Between running the kitchen and managing staff, there's no time to write GBP posts, update menus, or respond to every review.",
      },
      {
        title: "Menu and hours not optimized",
        description:
          "Out-of-date Google profiles with missing menus, wrong hours, or no photos lose customers before they ever visit.",
      },
    ],
    solutions: [
      {
        title: "Restaurant Local SEO Audit",
        description:
          "Score every aspect of your restaurant's Google presence — from menu listings to photo quality — with a clear improvement plan.",
        icon: "🍽️",
      },
      {
        title: "Menu & Content Generator",
        description:
          "AI-crafted menu descriptions, seasonal specials posts, and event announcements that make your restaurant irresistible online.",
        icon: "📋",
      },
      {
        title: "Review Response Automation",
        description:
          "Professional, on-brand responses for every review — good or bad — drafted in seconds and ready to post.",
        icon: "⭐",
      },
    ],
    features: [
      {
        title: "Cuisine keyword optimization",
        description: "Rank for 'best [cuisine] in [city]' and every related search diners use.",
      },
      {
        title: "Google menu optimizer",
        description: "Formatted, keyword-rich menu descriptions that help Google understand what you serve.",
      },
      {
        title: "Review sentiment tracking",
        description: "Spot recurring themes in reviews and fix issues before they escalate.",
      },
      {
        title: "Event and special content",
        description: "Weekly GBP posts for specials, events, and seasonal items generated by AI.",
      },
    ],
    testimonial: {
      quote:
        "I was getting 3–4 reviews a month and barely cracking page 2. Eight weeks in, we're at 4.8 stars, #1 on Maps for our neighborhood, and weekends are fully booked.",
      name: "Lena Vasquez",
      role: "Owner, Casa Vasquez Kitchen",
      avatar: "LV",
    },
    ctaHeadline: "Make Your Restaurant the #1 Local Choice",
    ctaSubheadline:
      "3,100+ restaurants use LocalGrowth AI to fill seats and build a lasting local reputation.",
  },
  {
    id: "salons",
    slug: "salons",
    name: "Salons",
    tagline: "Build a fully booked chair with local SEO",
    heroHeadline: "Be the Salon Everyone in Your Neighborhood Finds First",
    heroSubheadline:
      "LocalGrowth AI helps hair salons, beauty studios, and barbershops dominate 'salon near me' searches and keep their chairs filled with loyal, local clients.",
    heroImage:
      "https://images.unsplash.com/photo-1746723378067-83a345ff3160?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NzIwMTN8MHwxfHNlYXJjaHwyfHxoYWlyJTIwc2Fsb24lMjBiZWF1dHklMjBzcGElMjBtb2Rlcm4lMjBpbnRlcmlvcnxlbnwwfHx8fDE3ODY5NDk1ODh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    accentColor: "text-pink-600 dark:text-pink-400",
    accentBg: "bg-pink-50 dark:bg-pink-950",
    darkAccentBg: "bg-pink-600",
    icon: Scissors,
    stats: [
      { value: "79%", label: "of salon bookings start with a Google search" },
      { value: "4.6★", label: "minimum rating clients expect before booking" },
      { value: "5.3x", label: "more calls from a fully optimized profile" },
      { value: "68%", label: "of new clients found the salon on Google" },
    ],
    painPoints: [
      {
        title: "Hard to differentiate in a crowded market",
        description:
          "Every town has dozens of salons. Without strong Google visibility and a compelling profile, you blend in with the rest.",
      },
      {
        title: "Empty appointment slots",
        description:
          "You have the talent, but not enough new clients walking through the door. Local search is the most cost-effective way to fill gaps.",
      },
      {
        title: "Word of mouth isn't scaling",
        description:
          "Referrals are great but unpredictable. You need a steady stream of new clients discovering you organically on Google.",
      },
      {
        title: "No time to create content",
        description:
          "Between clients and managing the salon, creating Google posts, responding to reviews, and updating your profile feels impossible.",
      },
    ],
    solutions: [
      {
        title: "Salon Local SEO Audit",
        description:
          "Get a full picture of where your salon stands on Google and a step-by-step plan to rank higher than every competitor in your area.",
        icon: "✂️",
      },
      {
        title: "Service Content Generator",
        description:
          "AI-crafted service descriptions, seasonal promotions, and GBP posts that showcase your work and rank for local beauty searches.",
        icon: "💇",
      },
      {
        title: "5-Star Review Builder",
        description:
          "Post-appointment review request strategy and professional response templates that grow your reputation while you focus on clients.",
        icon: "⭐",
      },
    ],
    features: [
      {
        title: "Service-level keyword tracking",
        description: "Rank for 'balayage [city]', 'haircut near me', and every service-specific search.",
      },
      {
        title: "Before/after content optimization",
        description: "Guidance on photo strategy to maximize Google Maps engagement and clicks.",
      },
      {
        title: "Stylist profile optimization",
        description: "Optimize individual stylist profiles to attract clients searching for specific expertise.",
      },
      {
        title: "Seasonal promo content",
        description: "Holiday, bridal season, and back-to-school promotions generated and scheduled for you.",
      },
    ],
    testimonial: {
      quote:
        "My salon went from 2 new clients a week from Google to 12 in just two months. The profile audit alone flagged 23 things I didn't know were hurting my ranking.",
      name: "Jasmine Okafor",
      role: "Owner, The Mane Studio",
      avatar: "JO",
    },
    ctaHeadline: "Keep Your Chairs Fully Booked",
    ctaSubheadline:
      "1,800+ salons and beauty studios trust LocalGrowth AI to grow their client base.",
  },
];

export const INDUSTRY_MAP = Object.fromEntries(
  INDUSTRIES.map((i) => [i.slug, i]),
) as Record<string, IndustryData>;
