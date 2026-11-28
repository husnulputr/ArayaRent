export interface Product {
  id: string;
  sku?: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  categoryId?: string;
  price: number;
  formattedPrice: string;
  duration: string;
  status: "Tersedia" | "Disewa" | "Booked";
  image: string;
  galleryImages?: string[];
  description: string;
  shortDescription?: string;
  sizes: string[];
  colors?: string[];
  rating: number;
  reviewCount: number;
  deposit: number;
  includes: string[];
  isPopular?: boolean;
  isFeatured?: boolean;
  publicationStatus?: "draft" | "published" | "archived";
  inventoryQuantity?: number;
  rentalDurationDays?: number;
  additionalDayPrice?: number;
  lateFeePerDay?: number;
  damagePolicy?: string;
  clothingType?: string;
  material?: string;
  style?: string;
  bustMeasurement?: string;
  waistMeasurement?: string;
  garmentLength?: string;
  recommendedHeight?: string;
  condition?: string;
  adminNotes?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  count: number;
  description: string;
  displayOrder?: number;
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InventoryUnit {
  id: string;
  productId: string;
  productName?: string;
  inventoryCode: string;
  size: string;
  condition: "Baru" | "Sangat Baik" | "Baik" | "Perlu Perbaikan";
  currentStatus: "Available" | "Reserved" | "Rented" | "Maintenance" | "Inactive";
  accessoriesComplete: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingItem {
  id: string;
  bookingId: string;
  productId: string;
  productName: string;
  inventoryUnitId?: string;
  inventoryCode?: string;
  size: string;
  rentalPrice: number;
  deposit: number;
  startDate?: string;
  endDate?: string;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  idCardNumber?: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalAmount: number;
  depositAmount: number;
  downPaymentAmount?: number;
  remainingBalance?: number;
  deliveryMethod?: string;
  deliveryAddress?: string;
  deliveryFee?: number;
  fittingNotes?: string;
  paymentProofUrl?: string;
  paymentVerifiedBy?: string;
  paymentVerifiedAt?: string;
  reservationExpiresAt?: string;
  cancellationReason?: string;
  depositRefundStatus?: "held" | "refunded_full" | "deducted" | "forfeited";
  depositRefundAmount?: number;
  paymentStatus: "pending" | "paid" | "failed" | "expired" | "refunded";
  bookingStatus: "pending" | "confirmed" | "ongoing" | "completed" | "cancelled";
  adminNotes?: string;
  items: BookingItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  bookingNumber: string;
  customerName: string;
  amount: number;
  provider: string;
  paymentMethod?: string;
  transactionId?: string;
  paymentStatus: "pending" | "paid" | "failed" | "expired" | "refunded";
  paidAt?: string;
  createdAt: string;
}

export interface ReturnRecord {
  id: string;
  bookingId: string;
  bookingNumber: string;
  customerName: string;
  productName: string;
  inventoryCode: string;
  expectedReturnDate: string;
  actualReturnDate: string;
  conditionAfter: string;
  missingAccessories: string[];
  damageNotes?: string;
  lateDays: number;
  lateFeeAssessed: number;
  inspectionResult: "Sempurna" | "Denda Keterlambatan" | "Kerusakan Ringan" | "Kerusakan Berat" | "Aksesoris Hilang";
  adminNotes?: string;
  createdAt: string;
}

export interface SiteSettings {
  businessProfile: {
    businessName: string;
    websiteName: string;
    logo?: string;
    description?: string;
    address: string;
    whatsapp: string;
    instagram: string;
    email: string;
  };
  rentalPolicy: {
    defaultDurationDays: number;
    pickupInstructions: string;
    returnInstructions: string;
    lateFeePerDay: number;
    defaultDeposit: number;
    damageTerms: string;
  };
  websiteContent: {
    heroHeading: string;
    heroDescription: string;
    heroImage: string;
    promoBannerText: string;
    promoBannerActive: boolean;
  };
  paymentSettings: {
    isConfigured: boolean;
    isProduction: boolean;
    clientKeyMasked: string;
  };
}

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "staff";
}

export interface Testimonial {
  id: string;
  name: string;
  event: string;
  quote: string;
  rating: number;
  date: string;
  avatar?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface InstagramPost {
  id: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  url: string;
}

export interface RentalBooking {
  productId: string;
  productName: string;
  size: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  pricePerPeriod: number;
  deposit: number;
  totalPrice: number;
}
