import { prisma } from './prisma';
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  type CouponSetting,
  type SiteSettings,
  type PublicSettings,
} from './settingsShared';

export { DEFAULT_SETTINGS, normalizeSettings };
export type { CouponSetting, SiteSettings, PublicSettings };

const SETTINGS_ID = 'default';

export async function getSettings(): Promise<SiteSettings> {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { id: SETTINGS_ID } });
    if (row?.data) {
      return normalizeSettings(row.data, DEFAULT_SETTINGS);
    }
  } catch (e) {
    console.warn('[settings] Falling back to defaults:', e instanceof Error ? e.message : e);
  }
  return normalizeSettings(DEFAULT_SETTINGS, DEFAULT_SETTINGS);
}

export async function saveSettings(input: any): Promise<SiteSettings> {
  const current = await getSettings();
  const merged = normalizeSettings(input, current);
  await prisma.siteSetting.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, data: merged as any },
    update: { data: merged as any },
  });
  return merged;
}

export async function getPublicSettings(): Promise<PublicSettings> {
  const s = await getSettings();
  return {
    store: s.store,
    shipping: s.shipping,
    announcement: s.announcement,
    newsletter: s.newsletter,
    marketing: {
      coupons: s.marketing.coupons.filter((c) => c.isActive),
      affiliateDisclosure: s.marketing.affiliateDisclosure,
    },
    analytics: s.analytics,
    trust: s.trust,
  };
}
