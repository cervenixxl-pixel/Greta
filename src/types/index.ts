export type Category = 'Deals' | 'Burgers' | 'Gyros' | 'Breakfast' | 'Sushi' | 'Sides' | 'Drinks';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  tags?: string[];
  color: string;
  initial: string;
  imageUrl?: string;
  nutrition?: {
    calories?: number;
    protein?: string;
    fat?: string;
    carbs?: string;
  };
  allergens?: string[];
}

export interface CartItem extends MenuItem {
  quantity: number;
  instructions?: string;
  cartItemId?: string;
}

export interface Order {
  id: string;
  userId: string;
  customerEmail?: string;
  customerName?: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'delivered';
  estimatedTime?: string;
  driverName?: string;
  driverPosition?: { lat: number; lng: number };
  createdAt: any;
  comments?: string;
}

export interface LoyaltyUser {
  userId: string;
  stamps: number;
  totalSpent: number;
  updatedAt: any;
}

export interface Campaign {
  id: string;
  title: string;
  body: string;
  active: boolean;
  startDate: any;
  endDate: any;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'Chef' | 'Server' | 'Manager' | 'Driver';
  hourlyRate: number;
  status: 'active' | 'on_leave' | 'terminated';
  joinedAt?: any;
}

export interface TimeEntry {
  id: string;
  employeeId: string;
  type: 'clock_in' | 'clock_out';
  timestamp: any;
  note?: string;
}

export type Customer = {
  id: string;
  name: string;
  email: string;
  joinedAt: any;
  totalSpent: number;
  orderCount: number;
}

export type Platform = 'Facebook' | 'Instagram' | 'TikTok' | 'LinkedIn';

export interface SocialPost {
  id: string;
  platform: Platform;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  scheduledAt: any;
  status: 'draft' | 'scheduled' | 'posted';
  createdAt: any;
}

export type View = 'menu' | 'cart' | 'orders' | 'loyalty' | 'admin' | 'staff';
