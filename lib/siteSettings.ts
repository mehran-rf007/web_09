// محتوای قابل‌کاستوم‌سازی سایت — ذخیره در جدول site_settings (key='content')
import { createServiceSupabase } from "./supabaseServer";
import { unstable_noStore as noStore } from "next/cache";

export interface HeroConfig {
  imagePath: string | null; // مسیر در باکت site-assets (خالی = بدون عکس)
  width: number;            // عرض پیشنهادی (پیکسل)
  height: number;           // ارتفاع پیشنهادی (پیکسل)
  badge: string;
  title: string;
  titleHighlight: string;
  titleAfter: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface GalleryItem {
  label: string;
  emoji: string;
  imagePath: string | null;
}

export interface SiteContent {
  brandName: string;
  pricePerCreditToman: number;
  hero: HeroConfig;
  stats: Stat[];
  models: GalleryItem[];
  styles: GalleryItem[];
}

export const DEFAULT_CONTENT: SiteContent = {
  brandName: "ژورینو",
  pricePerCreditToman: 9900,
  hero: {
    imagePath: null,
    width: 440,
    height: 560,
    badge: "هوش مصنوعی برای عکاسی محصول",
    title: "عکس محصولت را به یک",
    titleHighlight: "ژورنالی",
    titleAfter: "حرفه‌ای تبدیل کن",
    subtitle:
      "کافیست عکس محصول را آپلود کنی، مدل دلخواه را انتخاب کنی، و در چند ثانیه عکس ژورنالی و آماده‌ی فروش بگیری.",
    ctaPrimary: "شروع رایگان",
    ctaSecondary: "مشاهده نمونه‌ها",
  },
  stats: [
    { value: "۹۸٪", label: "رضایت کاربران" },
    { value: "۱۵K+", label: "فروشنده‌ی فعال" },
    { value: "۱۲۰K+", label: "تصویر تولیدشده" },
  ],
  models: [
    { label: "دختر ایرانی", emoji: "👩‍🦱", imagePath: null },
    { label: "خانم باحجاب", emoji: "🧕", imagePath: null },
    { label: "مدل اروپایی", emoji: "👱‍♀️", imagePath: null },
    { label: "مدل عرب", emoji: "🧔", imagePath: null },
    { label: "مدل اسپرت", emoji: "🏃", imagePath: null },
    { label: "مدل لوکس", emoji: "💎", imagePath: null },
  ],
  styles: [
    { label: "مجله‌ی فشن", emoji: "📖", imagePath: null },
    { label: "لوکس و استودیو", emoji: "✨", imagePath: null },
    { label: "استریت‌ور", emoji: "🛹", imagePath: null },
    { label: "لایف‌استایل", emoji: "☕", imagePath: null },
    { label: "زیبایی و آرایشی", emoji: "💄", imagePath: null },
    { label: "جواهرات", emoji: "💍", imagePath: null },
    { label: "عطر", emoji: "🧴", imagePath: null },
    { label: "مینیمال", emoji: "◽", imagePath: null },
  ],
};

function mergeContent(v: any): SiteContent {
  const c = v ?? {};
  return {
    brandName: typeof c.brandName === "string" ? c.brandName : DEFAULT_CONTENT.brandName,
    pricePerCreditToman:
      typeof c.pricePerCreditToman === "number"
        ? c.pricePerCreditToman
        : DEFAULT_CONTENT.pricePerCreditToman,
    hero: { ...DEFAULT_CONTENT.hero, ...(c.hero ?? {}) },
    stats: Array.isArray(c.stats) ? c.stats : DEFAULT_CONTENT.stats,
    models: Array.isArray(c.models) ? c.models : DEFAULT_CONTENT.models,
    styles: Array.isArray(c.styles) ? c.styles : DEFAULT_CONTENT.styles,
  };
}

export async function getSiteContent(): Promise<SiteContent> {
  noStore();
  try {
    const svc = createServiceSupabase();
    const { data } = await svc
      .from("site_settings")
      .select("value")
      .eq("key", "content")
      .single();
    return mergeContent(data?.value);
  } catch {
    return DEFAULT_CONTENT;
  }
}

export async function saveSiteContent(input: Partial<SiteContent>): Promise<SiteContent> {
  const merged = mergeContent(input);
  const svc = createServiceSupabase();
  const { error } = await svc.from("site_settings").upsert({
    key: "content",
    value: merged,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  return merged;
}
