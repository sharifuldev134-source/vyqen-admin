export type MongoId = string;

export type Category = {
  _id: string;
  id: string;
  name: string;
  slug: string;
  title?: string;
  description?: string;
  designCount?: number;
  displayOrder?: number;
  isActive: boolean;
  image?: string;
  accentColor?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductSpecifications = {
  output: string; // e.g. "650 lm"
  power: string; // e.g. "6W Integrated Warm LED"
  craft: string; // e.g. "Mouth-blown Amber Glass, Aged Brushed Brass"
  dimensions?: string; // e.g. "H 38cm × W 24cm × D 24cm"
  warranty?: string; // e.g. "5y Warranty"
  isInsured?: boolean; // e.g. true
};

export type Product = {
  _id: string;
  id: string;
  sku?: string;
  title: string;
  name: string; // Alias for title
  category: string; // Category name (e.g. "Table Lamp")
  categoryId?: string; // Category ID
  badge?: "Best Seller" | "Artisan Choice" | "New" | "Limited Edition" | "";
  shortDescription: string;
  fullDescription: string;
  description?: string; // Alias
  price: number;
  originalPrice?: number;
  inStock: boolean;
  stockStatusText?: string;
  stockQuantity?: number;
  images: string[];
  image: string; // Primary image
  secondaryImage?: string;
  gallery?: string[];
  specifications: ProductSpecifications;
  features?: string[];
  rating?: number;
  reviewsCount?: number;
  designer?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type OrderItem = {
  productId: string;
  title: string;
  name?: string;
  image: string;
  quantity: number;
  price: number;
  selectedTemp?: string;
};

export type DeliveryDestination = {
  fullName: string;
  contactPhone: string;
  email?: string;
  city: string;
  streetAddress: string;
  orderNotes?: string;
};

export type PricingSummary = {
  subtotal: number;
  promoCode?: string;
  discount?: number;
  deliveryArea: "inside_dhaka" | "outside_dhaka";
  deliveryCharge: number;
  totalAmount: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

export type Order = {
  _id: string;
  id: string;
  orderNumber: string;
  items: OrderItem[];
  deliveryDestination: DeliveryDestination;
  pricing: PricingSummary;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
};

export type InquiryStatus = "new" | "contacted" | "resolved";

export type ContactInquiry = {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  description: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
};

export type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalProducts: number;
  outOfStockProducts: number;
  totalCategories: number;
  totalInquiries: number;
  newInquiries: number;
  insideDhakaOrders: number;
  outsideDhakaOrders: number;
};
