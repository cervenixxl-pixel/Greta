export type Category = 'Deals' | 'Burgers' | 'Gyros' | 'Breakfast' | 'Sides' | 'Drinks';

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

export type View = 'menu' | 'cart' | 'orders' | 'loyalty' | 'admin';
