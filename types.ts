
export interface Language {
  code: string;
  name: string;
}

export interface TranslationResult {
  translatedText: string;
  originalText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
}

export enum AdType {
  BANNER = 'BANNER',
  NATIVE = 'NATIVE',
  OPEN = 'APP_OPEN',
  REWARDED = 'REWARDED_INTERSTITIAL'
}

export interface AdConfig {
  appId: string;
  bannerId: string;
  nativeId: string;
  appOpenId: string;
  rewardedId: string;
}
