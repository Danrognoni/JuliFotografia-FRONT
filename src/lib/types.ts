export interface SiteContent {
  brandName?: string;
  brandTagline?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroButtonText?: string;
  heroBgUrl?: string;
  menuHome?: string;
  menuPortfolio?: string;
  menuAbout?: string;
  menuContact?: string;
  vignettesKicker?: string;
  vignettesTitle?: string;
  vignettesLabel1?: string;
  vignettesImage1?: string;
  vignettesImage2?: string;
  storyKickerLeft?: string;
  storyKickerRight?: string;
  storyButtonText?: string;
  storyBgUrl?: string;
  storyPortraitUrl?: string;
  aboutTitle?: string;
  aboutSubtitle?: string;
  aboutBio?: string;
  aboutQuote?: string;
  aboutImageUrl?: string;
  contactTitle?: string;
  contactSubtitle?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactLocation?: string;
  instagramHandle?: string;
  whatsappNumber?: string;
  footerText?: string;
  copyrightText?: string;
  portfolioTitle?: string;
  portfolioBgColor?: string;
  globalFont?: string;
  sobreMiBgColor?: string;
  faqBgColor?: string;
  contactoBgColor?: string;
  isFaqVisible?: boolean;
  isSobreMiVisible?: boolean;
  isContactoVisible?: boolean;
}

export interface AlbumPhoto {
  id: string;
  albumId?: string;
  imageUrl: string;
  caption?: string | null;
  orientation?: 'portrait' | 'landscape' | 'square' | string;
  displayOrder?: number;
  order?: number;
  x?: number | null;
  y?: number | null;
  width?: number | null;
  height?: number | null;
  rotation?: number | null;
  zIndex?: number | null;
  createdAt?: string;
}

export interface Album {
  id: string;
  name: string;
  title?: string;
  subtitle?: string | null;
  category?: string;
  description?: string | null;
  coverImage?: string | null;
  coverImageUrl?: string | null;
  displayOrder?: number;
  order?: number;
  xPos?: number | null;
  yPos?: number | null;
  width?: number | null;
  height?: number | null;
  rotation?: number | null;
  zIndex?: number | null;
  backgroundColor?: string | null;
  photos?: AlbumPhoto[];
  photoUrls?: string[];
  count?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomAttribute {
  label: string;
  value: string;
}

export interface PhysicalPhotoItem {
  id: string;
  title: string;
  imageUrl: string;
  price: number;
  currency: string;
  isActive: boolean;
  isSoldOut: boolean;
  mercadoPagoUrl?: string | null;
  customAttributes: CustomAttribute[];
  displayOrder?: number;
  createdAt?: string;
}

export interface BackgroundStyle {
  type: 'color' | 'gradient' | 'image';
  value: string;
}

export interface PhysicalStoreConfig {
  sectionTitle: string;
  sectionSubtitle: string;
  backgroundStyle: BackgroundStyle;
  whatsappNumber: string;
  isVisible: boolean;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  read: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  email: string;
  role: string;
}

export interface PreferenceResponse {
  id?: string;
  preferenceId?: string;
  initPoint: string;
  sandboxInitPoint?: string;
}

export interface EditFieldConfig {
  key: keyof SiteContent;
  label: string;
  type: 'text' | 'textarea' | 'image';
  description?: string;
}
