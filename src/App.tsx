/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Utensils, 
  ShoppingBag, 
  Clock, 
  Award, 
  LayoutDashboard, 
  Search, 
  Bell, 
  MapPin, 
  Truck,
  ChevronRight,
  Plus,
  Minus,
  X,
  TrendingUp,
  Megaphone,
  Share2,
  Users,
  Printer,
  Palette,
  Sparkles,
  Download,
  Sun,
  Moon,
  Info,
  Settings2,
  Briefcase,
  Fingerprint,
  CreditCard,
  History,
  Wallet,
  Globe,
  Facebook,
  Instagram,
  Linkedin,
  Music,
  RefreshCw
} from 'lucide-react';
import { MapComponent } from './components/Map';
import { View, Category, MenuItem, CartItem, Campaign, Order, Employee, TimeEntry, Customer, Platform, SocialPost } from './types';
import { cn } from './lib/utils';
import { 
  subscribeToActiveCampaigns, 
  subscribeToAllCampaigns, 
  createCampaign, 
  updateCampaignStatus, 
  deleteCampaign 
} from './services/campaignService';
import { subscribeToMenuItems, updateMenuItem, seedMenuItems } from './services/menuService';
import { subscribeToUserOrders, placeOrder, subscribeToAllOrders, updateOrderDriver, updateOrderStatus } from './services/orderService';
import { 
  subscribeToEmployees, 
  subscribeToMyTimeEntries, 
  subscribeToAllTimeEntries, 
  clockIn, 
  clockOut, 
  addEmployee, 
  updateEmployeeStatus 
} from './services/hrService';
import { subscribeToCustomers } from './services/customerService';
import { generateMenuItemImage } from './services/imageService';
import { subscribeToSocialPosts, createSocialPost, updateSocialPost, deleteSocialPost } from './services/socialService';
import { generateSocialPostContent, generateSocialImage } from './services/aiService';
import { requestNotificationPermission, sendNotification } from './services/notificationService';
import { auth, db } from './lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut 
} from 'firebase/auth';
import { QRCodeSVG } from 'qrcode.react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  AreaChart,
  Area
} from 'recharts';

// Mock Data
const MENU_ITEMS: MenuItem[] = [
  { id: '1', name: 'Cheeseburger', description: 'A classic cheeseburger featuring a juicy wagyu patty, melted cheddar cheese, crisp lettuce, and a soft brioche bun.', price: 9.50, category: 'Burgers', tags: ['POPULAR'], color: 'bg-red-500', initial: 'C', imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 580, protein: '32g', fat: '35g', carbs: '40g' }, allergens: ['Gluten', 'Dairy', 'Mustard'] },
  { id: '2', name: 'Double Stack', description: 'Two 6oz patties, double melted swiss, caramelized onions, bacon jam.', price: 13.50, category: 'Burgers', color: 'bg-red-400', initial: 'D', imageUrl: 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 890, protein: '48g', fat: '55g', carbs: '42g' }, allergens: ['Gluten', 'Dairy'] },
  { id: '3', name: 'Bacon Burger', description: 'Crispy maple-glazed bacon, lettuce, tomato, sharp cheddar, artisan bun.', price: 11.50, category: 'Burgers', color: 'bg-red-600', initial: 'B', imageUrl: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 720, protein: '38g', fat: '45g', carbs: '41g' }, allergens: ['Gluten', 'Dairy'] },
  { id: '4', name: 'Chicken Gyros Wrap', description: 'Tender marinated chicken, authentic tzatziki, fresh tomato, red onion, warm pita.', price: 8.50, category: 'Gyros', tags: ['POPULAR'], color: 'bg-emerald-500', initial: 'C', imageUrl: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 450, protein: '28g', fat: '18g', carbs: '45g' }, allergens: ['Gluten', 'Dairy'] },
  { id: '5', name: 'Halloumi Wrap', description: 'Grilled golden halloumi, roasted red pepper, hummus, rocket, tahini drizzle.', price: 8.00, category: 'Gyros', tags: ['VEGGIE'], color: 'bg-emerald-600', initial: 'H', imageUrl: 'https://images.unsplash.com/photo-1599599810769-8bf55543200e?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 520, protein: '22g', fat: '32g', carbs: '38g' }, allergens: ['Gluten', 'Dairy', 'Sesame'] },
  { id: '6', name: 'Bacon Roll', description: 'Premium crispy breakfast bacon, brown sauce, toasted soft ciabatta roll.', price: 4.50, category: 'Breakfast', color: 'bg-yellow-500', initial: 'B', imageUrl: 'https://images.unsplash.com/photo-1574126154517-d1e0d89ef734?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 380, protein: '18g', fat: '22g', carbs: '35g' }, allergens: ['Gluten'] },
  { id: '7', name: 'Fries', description: 'Crispy skin-on hand-cut potatoes, seasoned with sea salt and rosemary.', price: 3.50, category: 'Sides', color: 'bg-amber-400', initial: 'F', imageUrl: 'https://images.unsplash.com/photo-1573080496219-bbc088dc8fbd?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 320, protein: '4g', fat: '15g', carbs: '42g' }, allergens: [] },
  { id: '8', name: 'Cans', description: 'Selection of chilled refreshments: Coke, Diet Coke, Sprite, or Fanta.', price: 1.80, category: 'Drinks', color: 'bg-green-500', initial: 'C', imageUrl: 'https://images.unsplash.com/photo-1554568218-0f1715e72251?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 150, protein: '0g', fat: '0g', carbs: '39g' }, allergens: [] },
  { id: '9', name: 'Coffee', description: 'Single origin roasted Arabica bean, steamed milk optional.', price: 2.80, category: 'Drinks', color: 'bg-green-600', initial: 'C', imageUrl: 'https://images.unsplash.com/photo-1507133750040-4a8f57021571?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 5, protein: '0g', fat: '0g', carbs: '0g' }, allergens: [] },
  { id: '10', name: 'Vegan Deluxe', description: 'Beyond Meat patty, vegan cheese, avocado, sprout, vegan mayo.', price: 10.50, category: 'Burgers', tags: ['VEGAN'], color: 'bg-green-500', initial: 'V', imageUrl: 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 540, protein: '25g', fat: '32g', carbs: '45g' }, allergens: ['Gluten'] },
  { id: '11', name: 'Mixed Gyros Platter', description: 'Combination of pork and chicken, pita, chips, salad, two dips.', price: 15.00, category: 'Deals', tags: ['BEST VALUE'], color: 'bg-orange-500', initial: 'M', imageUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 950, protein: '55g', fat: '45g', carbs: '85g' }, allergens: ['Gluten', 'Dairy'] },
  { id: '12', name: 'Onion Rings', description: 'Beer-battered jumbo rings, spicy dipping sauce.', price: 4.50, category: 'Sides', color: 'bg-amber-600', initial: 'O', imageUrl: 'https://images.unsplash.com/photo-1639024471283-035188835118?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 420, protein: '6g', fat: '25g', carbs: '48g' }, allergens: ['Gluten'] },
  { id: '13', name: 'Chocolate Milkshake', description: 'Creamy real chocolate, whipped cream, sprinkles.', price: 5.50, category: 'Drinks', color: 'bg-pink-500', initial: 'S', imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 650, protein: '12g', fat: '35g', carbs: '75g' }, allergens: ['Dairy'] },
  { id: '14', name: 'Spicy Tuna Roll', description: 'Fresh tuna, spicy mayo, cucumber, spring onion, sesame seeds.', price: 12.00, category: 'Sushi', color: 'bg-red-700', initial: 'S', imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 290, protein: '15g', fat: '12g', carbs: '35g' }, allergens: ['Fish', 'Soy', 'Sesame'] },
  { id: '15', name: 'Rainbow Roll', description: 'Crab, avocado, and cucumber, topped with a variety of fresh sashimi.', price: 14.50, category: 'Sushi', color: 'bg-indigo-500', initial: 'R', imageUrl: 'https://images.unsplash.com/photo-1559700018-c7ce1ecfe75a?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 340, protein: '18g', fat: '14g', carbs: '38g' }, allergens: ['Fish', 'Shellfish', 'Soy'] },
  { id: '16', name: 'Salmon Nigiri', description: 'Trio of hand-pressed vinegared rice topped with premium Atlantic salmon.', price: 9.00, category: 'Sushi', color: 'bg-orange-600', initial: 'N', imageUrl: 'https://images.unsplash.com/photo-1617196034183-421b4917c92d?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 180, protein: '16g', fat: '6g', carbs: '20g' }, allergens: ['Fish'] },
  { id: '17', name: 'Dragon Roll', description: 'Tempura prawn and cucumber, topped with avocado and unagi sauce.', price: 15.50, category: 'Sushi', color: 'bg-emerald-700', initial: 'D', imageUrl: 'https://images.unsplash.com/photo-1553621042-f6e147245754?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 420, protein: '14g', fat: '22g', carbs: '45g' }, allergens: ['Fish', 'Shellfish', 'Soy', 'Gluten'] },
  { id: '18', name: 'Miso Soup', description: 'Traditional Japanese soup with dashi, tofu, seaweed, and spring onions.', price: 4.00, category: 'Sides', color: 'bg-stone-500', initial: 'M', imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 85, protein: '6g', fat: '3g', carbs: '9g' }, allergens: ['Soy'] },
  { id: '19', name: 'Chicken Gyoza', description: 'Five pan-fried dumplings served with ginger soy dipping sauce.', price: 6.50, category: 'Sides', color: 'bg-amber-700', initial: 'G', imageUrl: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?q=80&w=400&h=400&auto=format&fit=crop', nutrition: { calories: 310, protein: '15g', fat: '14g', carbs: '32g' }, allergens: ['Gluten', 'Soy', 'Sesame'] },
];

const CATEGORIES: Category[] = ['Deals', 'Burgers', 'Gyros', 'Breakfast', 'Sushi', 'Sides', 'Drinks'];

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [currentView, setCurrentView] = useState<View>('menu');
  const [activeCategory, setActiveCategory] = useState<Category>('Burgers');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCampaigns, setActiveCampaigns] = useState<Campaign[]>([]);
  const [allCampaigns, setAllCampaigns] = useState<Campaign[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [isAdminView, setIsAdminView] = useState<'analytics' | 'campaigns' | 'orders' | 'creative' | 'kitchen' | 'items' | 'hr' | 'customers' | 'social'>('analytics');
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [allTimeEntries, setAllTimeEntries] = useState<TimeEntry[]>([]);
  const [myTimeEntries, setMyTimeEntries] = useState<TimeEntry[]>([]);
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);
  const [selectedPrintTemplate, setSelectedPrintTemplate] = useState<'menu' | 'flyer' | 'tent' | 'qr' | null>(null);
  const [printDesignMode, setPrintDesignMode] = useState<'monochrome' | 'branded'>('branded');
  const [isExporting, setIsExporting] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [newCampaign, setNewCampaign] = useState({ title: '', body: '', startDate: '', endDate: '', active: true });
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [selectedAdminOrder, setSelectedAdminOrder] = useState<Order | null>(null);
  const [selectedMenuItemForInfo, setSelectedMenuItemForInfo] = useState<MenuItem | null>(null);
  const [itemToCustomize, setItemToCustomize] = useState<MenuItem | null>(null);
  const [customizationInstructions, setCustomizationInstructions] = useState('');
  const [orderComments, setOrderComments] = useState('');
  const [lastAddedItemId, setLastAddedItemId] = useState<string | null>(null);
  const previousOrdersRef = useRef<Record<string, Order['status']>>({});
  const [labelSearch, setLabelSearch] = useState('');
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([]);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState(false);
  const [socialTopic, setSocialTopic] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (user) {
      const unsubSocial = subscribeToSocialPosts(setSocialPosts);
      return () => {
        unsubSocial();
      };
    }
  }, [user]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleShare = async (title: string, text: string, url: string = window.location.origin + window.location.pathname) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (err) {
        // Fallback for user cancellation or errors
        console.log('Share cancelled or failed');
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${title}\n${text}\n${url}`);
      } catch (err) {
        console.error('Clipboard failed');
      }
    }
  };

  // Analytics Data Processing
  const getSalesTrendData = () => {
    const data: { name: string; sales: number; orders: number }[] = [];
    const now = new Date();
    
    if (analyticsTimeframe === 'daily') {
      // Last 24 hours
      for (let i = 23; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        const name = d.getHours() + ':00';
        const hourlyOrders = allOrders.filter(o => {
          const od = new Date(o.createdAt?.seconds * 1000);
          return od.getHours() === d.getHours() && od.getDate() === d.getDate();
        });
        const sales = hourlyOrders.reduce((sum, o) => sum + o.total, 0);
        data.push({ name, sales, orders: hourlyOrders.length });
      }
    } else if (analyticsTimeframe === 'weekly') {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const name = d.toLocaleDateString('en-GB', { weekday: 'short' });
        const dailyOrders = allOrders.filter(o => {
          const od = new Date(o.createdAt?.seconds * 1000);
          return od.getDate() === d.getDate() && od.getMonth() === d.getMonth();
        });
        const sales = dailyOrders.reduce((sum, o) => sum + o.total, 0);
        data.push({ name, sales, orders: dailyOrders.length });
      }
    } else {
      // Last 4 weeks
      for (let i = 3; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const name = 'Week ' + (4 - i);
        const start = new Date(d.getTime() - 7 * 24 * 60 * 60 * 1000);
        const weeklyOrders = allOrders.filter(o => {
          const od = new Date(o.createdAt?.seconds * 1000);
          return od >= start && od <= d;
        });
        const sales = weeklyOrders.reduce((sum, o) => sum + o.total, 0);
        data.push({ name, sales, orders: weeklyOrders.length });
      }
    }
    return data;
  };

  const getPopularItemsData = () => {
    const itemMap = new Map<string, { name: string; value: number }>();
    allOrders.forEach(order => {
      order.items.forEach(item => {
        const existing = itemMap.get(item.id) || { name: item.name, value: 0 };
        itemMap.set(item.id, { ...existing, value: existing.value + item.quantity });
      });
    });
    return Array.from(itemMap.values())
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  };

  const getCampaignPerformanceData = () => {
    // Simulated campaign data based on current active ones
    return allCampaigns.map(c => ({
      name: c.title,
      engagement: Math.floor(Math.random() * 1000) + 200,
      conversions: Math.floor(Math.random() * 100) + 20
    }));
  };

  const salesTrendData = getSalesTrendData();
  const popularItemsData = getPopularItemsData();
  const campaignPerformanceData = getCampaignPerformanceData();

  const isAdmin = user?.email === 'cervenixxl@gmail.com';

  const filteredMenuItems = (menuItems.length > 0 ? menuItems : MENU_ITEMS).filter(item => {
    const matchesSearch = searchQuery === '' || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignOut = () => signOut(auth);

  useEffect(() => {
    // Notify on status changes
    userOrders.forEach(order => {
      const prevStatus = previousOrdersRef.current[order.id];
      if (prevStatus && prevStatus !== order.status) {
        let title = "Order Update";
        let body = `Your order #${order.id.slice(-6).toUpperCase()} is now ${order.status}!`;
        
        if (order.status === 'preparing') {
          title = "Chef is Cooking! 👨‍🍳";
          body = "We've started preparing your delicious order.";
        } else if (order.status === 'ready') {
          title = "Order Ready! ✨";
          body = "Freshly prepared and ready for you.";
        } else if (order.status === 'delivered') {
          title = "Order Delivered! 🍕";
          body = "Hope you enjoy your Great Food For You experience!";
        }

        sendNotification(title, { body });
      }
      previousOrdersRef.current[order.id] = order.status;
    });

    // Cleanup
    const currentOrderIds = new Set(userOrders.map(o => o.id));
    Object.keys(previousOrdersRef.current).forEach(id => {
      if (!currentOrderIds.has(id)) delete previousOrdersRef.current[id];
    });
  }, [userOrders]);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotificationsEnabled(granted);
    if (granted) {
      sendNotification("Notifications Enabled!", { 
        body: "You will now receive real-time updates for your orders." 
      });
    }
  };

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u?.email !== 'cervenixxl@gmail.com' && currentView === 'admin') {
        setCurrentView('menu');
      }
    });
    return () => unsubAuth();
  }, [currentView]);

  useEffect(() => {
    const unsubActive = subscribeToActiveCampaigns(setActiveCampaigns);
    const unsubAll = subscribeToAllCampaigns(setAllCampaigns);
    const unsubOrders = subscribeToUserOrders(setUserOrders);
    const unsubMenu = subscribeToMenuItems(setMenuItems);
    let unsubAllOrders = () => {};
    let unsubEmployees = () => {};
    let unsubCustomers = () => {};
    let unsubAllTime = () => {};
    let unsubMyTime = () => {};
    
    // Seed initial menu items if needed (admin only)
    if (isAdmin) {
      seedMenuItems(MENU_ITEMS);
      unsubAllOrders = subscribeToAllOrders(setAllOrders);
      unsubEmployees = subscribeToEmployees(setEmployees);
      unsubCustomers = subscribeToCustomers(setCustomers);
      unsubAllTime = subscribeToAllTimeEntries(setAllTimeEntries);
    }

    // Role-based data
    const employee = employees.find(e => e.email === user?.email);
    if (employee) {
      setCurrentEmployee(employee);
      unsubMyTime = subscribeToMyTimeEntries(employee.id, setMyTimeEntries);
    } else {
      setCurrentEmployee(null);
    }

    return () => {
      unsubActive();
      unsubAll();
      unsubOrders();
      unsubMenu();
      unsubAllOrders();
      unsubEmployees();
      unsubCustomers();
      unsubAllTime();
      unsubMyTime();
    };
  }, [user, isAdmin, employees.length]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const addItemId = params.get('addItem');
    const showItemId = params.get('showItem');

    if (addItemId) {
      const item = (menuItems.length > 0 ? menuItems : MENU_ITEMS).find(i => i.id === addItemId);
      if (item) {
        addToCart(item);
        const newUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, '', newUrl);
        setCurrentView('cart');
      }
    }

    if (showItemId) {
      const item = (menuItems.length > 0 ? menuItems : MENU_ITEMS).find(i => i.id === showItemId);
      if (item) {
        setSelectedMenuItemForInfo(item);
        const newUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, [menuItems]);

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      await handlePlaceOrder();
      setShowPaymentModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setIsPlacingOrder(true);
    try {
      const orderId = await placeOrder(cart, cartTotal, orderComments);
      
      // Send Receipt Email
      if (orderId && user?.email) {
        fetch('/api/send-order-receipt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId,
            customerEmail: user.email,
            customerName: user.displayName || 'Customer',
            items: cart,
            total: cartTotal,
            estimatedTime: '25-35 min' // Default estimate
          })
        }).catch(err => console.error("Receipt email trigger failed:", err));
      }

      setCart([]);
      setOrderComments('');
      setCurrentView('orders');
    } catch (err) {
      console.error(err);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCampaign({
        ...newCampaign,
        startDate: new Date(newCampaign.startDate),
        endDate: new Date(newCampaign.endDate)
      });
      setShowCampaignForm(false);
      setNewCampaign({ title: '', body: '', startDate: '', endDate: '', active: true });
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (item: MenuItem, instructions?: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id && i.instructions === instructions);
      if (existing) {
        return prev.map(i => (i.id === item.id && i.instructions === instructions) ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1, instructions, cartItemId: Math.random().toString(36).substr(2, 9) }];
    });
    setItemToCustomize(null);
    setCustomizationInstructions('');
    setLastAddedItemId(item.id);
    setTimeout(() => setLastAddedItemId(null), 1000);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(i => i.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.cartItemId === cartItemId) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const handleAssignDriver = async (orderId: string, driver: typeof AVAILABLE_DRIVERS[0]) => {
    try {
      await updateOrderDriver(orderId, driver.name, driver.pos.lat, driver.pos.lng);
      
      const order = allOrders.find(o => o.id === orderId);
      if (order && order.customerEmail) {
        handleStatusNotification(orderId, 'ready', order.customerEmail, order.customerName || 'Customer');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportPDF = async () => {
    if (!selectedPrintTemplate) return;
    setIsExporting(true);
    const element = document.getElementById('printable-area');
    if (!element) return;
    
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: printDesignMode === 'branded' ? '#fcf9f2' : '#ffffff',
        onclone: (clonedDoc) => {
          // Fix for html2canvas bug with modern CSS color functions (oklch, oklab) in Tailwind v4
          // 1. Sanitize all stylesheets to prevent the CSS parser from crashing
          clonedDoc.querySelectorAll('style').forEach(styleTag => {
            if (styleTag.textContent) {
              styleTag.textContent = styleTag.textContent
                .replace(/oklch\([^)]+\)/g, '#000000')
                .replace(/oklab\([^)]+\)/g, '#000000');
            }
          });

          // 2. Sanitize inline styles on all elements within the printable area
          const elements = clonedDoc.getElementById('printable-area')?.querySelectorAll('*');
          if (elements) {
            elements.forEach((el) => {
              const htmlEl = el as HTMLElement;
              const props = ['color', 'backgroundColor', 'borderColor', 'fill', 'stroke'];
              props.forEach(prop => {
                // Read from the element's direct style or attributes to avoid computed oklch
                const val = htmlEl.style.getPropertyValue(prop);
                if (val && (val.includes('oklab') || val.includes('oklch'))) {
                  htmlEl.style.setProperty(prop, '#000000', 'important');
                }
                
                // SVG specific attributes
                if (htmlEl instanceof SVGElement) {
                  const fill = htmlEl.getAttribute('fill');
                  if (fill && (fill.includes('oklab') || fill.includes('oklch'))) {
                    htmlEl.setAttribute('fill', '#000000');
                  }
                  const stroke = htmlEl.getAttribute('stroke');
                  if (stroke && (stroke.includes('oklab') || stroke.includes('oklch'))) {
                    htmlEl.setAttribute('stroke', '#000000');
                  }
                }
              });
            });
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: selectedPrintTemplate === 'menu' ? 'a3' : 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`GreatFood_${selectedPrintTemplate}_${Date.now()}.pdf`);
    } catch (err) {
      console.error('PDF Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleUpdateMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      await updateMenuItem(editingItem);
      setEditingItem(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAIImageGen = async (item: MenuItem) => {
    setGeneratingId(item.id);
    try {
      const imageUrl = await generateMenuItemImage(item.name, item.description);
      if (imageUrl) {
        await updateMenuItem({ ...item, imageUrl });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingId(null);
    }
  };

  const handleStatusNotification = async (orderId: string, status: string, customerEmail: string, customerName: string) => {
    try {
      await fetch('/api/order-status-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status, customerEmail, customerName })
      });
    } catch (err) {
      console.error("Failed to trigger email notification:", err);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      
      const order = allOrders.find(o => o.id === orderId);
      if (order && order.customerEmail) {
        handleStatusNotification(orderId, newStatus, order.customerEmail, order.customerName || 'Customer');
      }

      if (selectedAdminOrder && selectedAdminOrder.id === orderId) {
        setSelectedAdminOrder({ ...selectedAdminOrder, status: newStatus });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateSocialPost = async (platform: Platform) => {
    if (!socialTopic) return;
    setIsGeneratingSocial(true);
    try {
      const result = await generateSocialPostContent(platform, socialTopic);
      if (result) {
        const imageUrl = await generateSocialImage(result.imagePrompt);
        await createSocialPost({
          platform,
          content: result.content,
          imageUrl: imageUrl || undefined,
          scheduledAt: new Date(Date.now() + 86400000), // Default to tomorrow
          status: 'draft'
        });
        setSocialTopic('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingSocial(false);
    }
  };

  const AVAILABLE_DRIVERS = [
    { id: 'd1', name: 'Marco S.', pos: { lat: 51.5074, lng: -0.1278 } },
    { id: 'd2', name: 'Elena R.', pos: { lat: 51.5085, lng: -0.1258 } },
    { id: 'd3', name: 'Dave B.', pos: { lat: 51.5095, lng: -0.1288 } },
  ];

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-natural-bg font-sans text-natural-text pb-24">
      {/* Header */}
      <header className={cn(
        "bg-[#1d6b46] text-white p-6 pt-14 rounded-b-[2rem] transition-all duration-500 shadow-lg",
        currentView === 'admin' ? "bg-[#1d1f19]" : ""
      )}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Truck size={20} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest opacity-80">Order Online</div>
              <h1 className="text-xl font-bold leading-tight">Great Food For You</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center transition-colors hover:bg-white/30"
            >
              {isDarkMode ? <Sun size={20} className="text-yellow-300" /> : <Moon size={20} className="text-white" />}
            </button>
            
            {user ? (
              <button 
                onClick={handleSignOut}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 p-1 pr-4 rounded-full transition-all group"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/20">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-natural-accent flex items-center justify-center text-xs font-black">
                      {user.email?.[0].toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="text-left leading-none hidden sm:block">
                  <div className="text-[9px] font-black uppercase tracking-widest opacity-60">Logout</div>
                  <div className="text-[10px] font-bold truncate max-w-[80px]">{user.displayName || user.email?.split('@')[0]}</div>
                </div>
              </button>
            ) : (
              <button 
                onClick={handleSignIn}
                className="flex items-center gap-2 bg-white text-[#1d6b46] px-5 py-2.5 rounded-full font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10"
              >
                <Globe size={14} className="animate-pulse" />
                Login
              </button>
            )}
          </div>
        </div>

        {currentView !== 'admin' && (
          <div className="flex gap-2 mb-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-[11px] font-medium whitespace-nowrap border border-white/10">
              <MapPin size={14} />
              <span>Town Square • Terrace</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-[11px] font-medium whitespace-nowrap border border-white/10">
              <Clock size={14} />
              <span>Open • ~12 min</span>
            </div>
          </div>
        )}
      </header>

      {/* Search Bar - Moved to after header for compact layout */}
      {currentView !== 'admin' && (
        <main className="px-6 -mt-3">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50 group-focus-within:opacity-100 transition-opacity" size={20} />
              <input 
                type="text" 
                placeholder="Search the menu..."
                className="w-full bg-white border border-natural-border rounded-full py-4 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d6b46]/50 placeholder:text-natural-text/40 transition-all font-medium shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
        </main>
      )}

      {/* Main Content */}
      <main className="px-6 mt-6">
        <AnimatePresence mode="wait">
          {currentView === 'menu' && (
            <motion.div 
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Active Campaigns Banner */}
              {activeCampaigns.filter(camp => {
                const now = new Date();
                const start = new Date(camp.startDate?.seconds * 1000);
                const end = new Date(camp.endDate?.seconds * 1000);
                return now >= start && now <= end;
              }).length > 0 && (
                <div className="mb-8 space-y-4">
                  {activeCampaigns.filter(camp => {
                    const now = new Date();
                    const start = new Date(camp.startDate?.seconds * 1000);
                    const end = new Date(camp.endDate?.seconds * 1000);
                    return now >= start && now <= end;
                  }).map(camp => (
                    <motion.div 
                      key={camp.id}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-natural-accent p-6 rounded-[2.5rem] text-white flex items-center justify-between shadow-xl shadow-natural-accent/20 border border-white/10"
                    >
                      <div className="flex items-center gap-5 flex-1">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                          <Megaphone size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg tracking-tight leading-none mb-1">{camp.title}</h4>
                          <p className="text-sm opacity-80 font-medium">{camp.body}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShare(`Check out this offer: ${camp.title}`, camp.body);
                          }}
                          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                        >
                          <Share2 size={16} />
                        </button>
                        <ChevronRight size={20} className="opacity-50" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Category Pills */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-8">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "px-8 py-3 rounded-2xl border transition-all text-sm font-semibold whitespace-nowrap",
                      activeCategory === cat 
                        ? "bg-natural-dark text-white border-natural-dark shadow-xl shadow-natural-dark/10" 
                        : "bg-natural-card text-natural-text border-natural-border hover:border-natural-accent/30"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Menu Items */}
              <div className="space-y-6">
                <h3 className="text-xs uppercase tracking-[0.2em] font-bold opacity-30 ml-1 font-serif italic">
                  {activeCategory.toUpperCase()} Selection
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMenuItems.map(item => (
                      <motion.div 
                        key={item.id} 
                        animate={lastAddedItemId === item.id ? { 
                          scale: [1, 1.03, 1],
                          borderColor: isDarkMode ? ['#2d3027', '#4ade80', '#2d3027'] : ['#e8e4db', '#4ade80', '#e8e4db'],
                          backgroundColor: isDarkMode ? ['#252821', '#2a2f26', '#252821'] : ['#ffffff', '#f0fdf4', '#ffffff']
                        } : {}}
                        transition={{ duration: 0.6, ease: "easeInOut" }}
                        className="bg-natural-card p-5 rounded-[2rem] shadow-sm border border-natural-border flex items-center justify-between group hover:shadow-md transition-all duration-300 relative overflow-hidden"
                      >
                        {/* Added to Basket Indicator */}
                        <AnimatePresence>
                          {lastAddedItemId === item.id && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 1.1 }}
                              className="absolute inset-0 z-10 bg-natural-accent/90 flex flex-col items-center justify-center text-white"
                            >
                              <Sparkles size={32} className="mb-2 animate-pulse" />
                              <span className="text-[10px] font-black uppercase tracking-[0.3em]">Added to Basket</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Subtle color accent on the side */}
                      <div className={cn("absolute left-0 top-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity", item.color)} />
                      
                      <div className="flex items-center gap-5">
                        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg transition-transform group-hover:scale-105 relative overflow-hidden", item.color)}>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : item.initial}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-natural-text tracking-tight group-hover:text-natural-dark transition-colors">{item.name}</h4>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedMenuItemForInfo(item);
                              }}
                              className="w-6 h-6 rounded-full bg-natural-bg flex items-center justify-center text-natural-text/20 hover:text-natural-accent hover:bg-natural-accent/10 transition-all opacity-0 group-hover:opacity-100"
                            >
                              <Info size={12} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(`Great Food: ${item.name}`, item.description, `${window.location.origin}${window.location.pathname}?addItem=${item.id}`);
                              }}
                              className="w-6 h-6 rounded-full bg-natural-bg flex items-center justify-center text-natural-text/20 hover:text-natural-accent hover:bg-natural-accent/10 transition-all opacity-0 group-hover:opacity-100"
                            >
                              <Share2 size={12} />
                            </button>
                            {item.tags?.map(tag => (
                              <span key={tag} className={cn(
                                "text-[9px] px-2 py-0.5 rounded-full font-black tracking-widest",
                                tag === 'POPULAR' ? "text-rose-500 bg-rose-50" : "text-emerald-500 bg-emerald-50"
                              )}>
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-natural-text/40 font-medium leading-relaxed max-w-[180px]">{item.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="font-bold text-natural-text text-lg italic">£{item.price.toFixed(2)}</span>
                        <button 
                          onClick={() => setItemToCustomize(item)}
                          className={cn(
                            "w-12 h-12 text-white rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-lg",
                            item.color,
                            "shadow-lg opacity-90 hover:opacity-100"
                          )}
                        >
                          <Plus size={24} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'cart' && (
            <motion.div 
              key="cart"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <h2 className="text-2xl font-light tracking-tight flex items-center gap-3 mb-8">
                <ShoppingBag className="text-natural-accent" size={28} />
                Shopping <span className="font-medium">Basket</span>
              </h2>
              
              {cart.length === 0 ? (
                <div className="text-center py-24 bg-natural-card rounded-[3rem] border border-natural-border shadow-sm">
                  <div className="w-24 h-24 bg-natural-bg rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag size={48} className="text-natural-border" />
                  </div>
                  <p className="text-natural-text/40 font-medium mb-8">Nothing in your bag yet</p>
                  <button 
                    onClick={() => setCurrentView('menu')}
                    className="px-10 py-4 bg-natural-dark text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-natural-hover transition-colors shadow-xl shadow-natural-dark/20"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {cart.map(item => (
                    <div key={item.cartItemId} className="bg-natural-card p-5 rounded-[2.5rem] shadow-sm border border-natural-border flex items-center justify-between">
                      <div className="flex items-center gap-5">
                        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black", item.color)}>
                          {item.initial}
                        </div>
                        <div>
                          <h4 className="font-bold text-natural-text tracking-tight">{item.name}</h4>
                          <p className="text-xs text-natural-text/40 font-medium">£{item.price.toFixed(2)} each</p>
                          {item.instructions && (
                            <div className="mt-1 flex items-start gap-1 p-2 bg-natural-bg rounded-lg border border-natural-border/50">
                              <Info size={10} className="text-natural-accent mt-0.5" />
                              <p className="text-[10px] text-natural-text/60 font-medium leading-tight">"{item.instructions}"</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 bg-natural-bg p-1.5 rounded-full border border-natural-border">
                        <button 
                          onClick={() => updateQuantity(item.cartItemId!, -1)}
                          className="w-10 h-10 rounded-full bg-natural-card flex items-center justify-center shadow-sm text-natural-text/40 hover:text-natural-text transition-colors"
                        >
                          <Minus size={18} />
                        </button>
                        <span className="font-bold w-4 text-center text-natural-text">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.cartItemId!, 1)}
                          className="w-10 h-10 rounded-full bg-natural-card flex items-center justify-center shadow-sm text-natural-accent hover:scale-105 transition-transform"
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <div className="bg-natural-dark p-8 rounded-[3rem] text-white mt-12 shadow-2xl shadow-natural-dark/30">
                    <div className="flex justify-between items-center mb-5 opacity-60">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] italic font-serif">Subtotal</span>
                      <span className="font-bold tracking-tight">£{cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-8 border-t border-white/10 pt-5">
                      <span className="text-2xl font-light tracking-tight">Checkout <span className="font-bold">Total</span></span>
                      <span className="text-3xl font-black">£{cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="mb-8">
                       <textarea
                         value={orderComments}
                         onChange={(e) => setOrderComments(e.target.value)}
                         placeholder="Order comments (optional)..."
                         className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder-white/30 focus:outline-none focus:border-natural-accent transition-colors"
                         rows={2}
                       />
                    </div>
                    <button 
                      onClick={() => setShowPaymentModal(true)}
                      disabled={cart.length === 0}
                      className="w-full py-5 bg-natural-accent text-white rounded-[2rem] font-black uppercase tracking-widest hover:bg-white hover:text-natural-accent transition-all duration-300 shadow-xl shadow-black/10 disabled:opacity-50"
                    >
                      Place Secured Order
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {currentView === 'orders' && (
            <motion.div 
              key="orders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6 max-w-lg mx-auto"
            >
              <h2 className="text-2xl font-light tracking-tight flex items-center gap-3 mb-8">
                <Clock className="text-natural-accent" size={28} />
                Recent <span className="font-medium">Orders</span>
              </h2>

              {userOrders.length === 0 ? (
                <div className="text-center py-24 bg-natural-card rounded-[3rem] border border-natural-border shadow-sm">
                  <p className="text-natural-text/40 font-medium">No order history found</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {userOrders.map(order => (
                    <div key={order.id} className="bg-natural-card rounded-[2.5rem] border border-natural-border shadow-sm overflow-hidden border-b-4 border-b-natural-accent">
                      <div className="p-6 border-b border-natural-border flex justify-between items-center bg-natural-bg/30">
                        <div>
                          <div className="text-[10px] uppercase font-bold tracking-widest text-natural-text/40">Order #{order.id.slice(-6).toUpperCase()}</div>
                          <div className="text-sm font-bold text-natural-text">
                            {order.createdAt?.seconds 
                              ? new Date(order.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                              : 'Pending...'}
                          </div>
                        </div>
                        <div className={cn(
                          "px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase",
                          order.status === 'pending' ? "bg-amber-50 text-amber-600" :
                          order.status === 'preparing' ? "bg-blue-50 text-blue-600" :
                          order.status === 'ready' ? "bg-emerald-50 text-emerald-600" :
                          "bg-natural-dark text-white"
                        )}>
                          {order.status}
                        </div>
                      </div>
                      
                      <div className="p-6 space-y-6">
                        {/* Tracking Dashboard */}
                        {['preparing', 'ready', 'completed', 'delivered'].includes(order.status) && (
                          <div className="bg-natural-bg p-6 rounded-[2rem] border border-natural-border relative overflow-hidden">
                            <div className="flex justify-between items-start mb-6">
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-bold tracking-widest text-natural-accent font-serif italic">Estimated Delivery</span>
                                <div className="text-2xl font-black text-natural-text italic">{order.estimatedTime || "15-25 min"}</div>
                              </div>
                              <div className="w-10 h-10 rounded-xl bg-natural-card flex items-center justify-center text-natural-accent shadow-sm">
                                <MapPin size={20} />
                              </div>
                            </div>
                            
                            {/* Visual Tracking Line */}
                            <div className="relative h-1.5 bg-white/50 rounded-full mb-4 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ 
                                  width: order.status === 'preparing' ? '30%' : 
                                         order.status === 'ready' ? '60%' : 
                                         order.status === 'completed' ? '90%' : '100%' 
                                }}
                                className="absolute top-0 left-0 h-full bg-natural-accent"
                              />
                            </div>

                            {/* Driver Location Concept */}
                            {order.driverName && (
                              <div className="flex items-center gap-4 pt-4 border-t border-white/40">
                                <div className="w-10 h-10 rounded-full bg-natural-dark text-white flex items-center justify-center text-xs font-black">
                                  {order.driverName[0]}
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-natural-text">{order.driverName}</div>
                                  <div className="text-[10px] text-natural-text/40 font-medium italic">Driver is 0.8 miles away</div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="space-y-3">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-natural-text/60 font-medium">
                                  <span className="font-black text-natural-accent mr-2">{item.quantity}x</span>
                                  {item.name}
                                </span>
                                <span className="font-bold text-natural-text">£{(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                              {item.instructions && (
                                <p className="text-[10px] text-natural-text/40 font-serif italic pl-6">"{item.instructions}"</p>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-between items-end pt-4 border-t border-natural-border">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-natural-text/30">Total Value</span>
                          <span className="text-xl font-black italic text-natural-text">£{order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {currentView === 'staff' && (
            <motion.div 
              key="staff"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 pb-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-[10px] uppercase font-bold tracking-[0.3em] text-natural-accent mb-1 italic font-serif">Staff Portal</div>
                  <h2 className="text-4xl font-black italic tracking-tighter uppercase leading-none">Welcome, {currentEmployee?.name}</h2>
                </div>
                <div className="w-14 h-14 bg-natural-card rounded-[2rem] border border-natural-border flex items-center justify-center text-natural-accent shadow-sm">
                  <Fingerprint size={28} />
                </div>
              </div>

              {/* Status Board */}
              <div className="bg-natural-dark text-white p-8 rounded-[3.5rem] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-natural-accent/10 rounded-full -m-32 blur-3xl" />
                <div className="relative z-10 flex flex-col items-center py-6">
                  <div className="text-[11px] font-black uppercase tracking-[0.5em] opacity-40 mb-3">System Time</div>
                  <div className="text-6xl font-black italic tracking-tighter mb-8 tabular-nums">
                    {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  
                  {myTimeEntries[0]?.type === 'clock_in' ? (
                    <button 
                      onClick={() => clockOut(currentEmployee!.id)}
                      className="group bg-rose-500 hover:bg-rose-600 text-white px-12 py-5 rounded-[2.5rem] flex items-center gap-4 transition-all scale-110 shadow-[0_20px_50px_rgba(244,63,94,0.3)]"
                    >
                      <X size={24} />
                      <span className="font-black uppercase tracking-[0.2em] text-sm">Clock Out Now</span>
                    </button>
                  ) : (
                    <button 
                      onClick={() => clockIn(currentEmployee!.id)}
                      className="group bg-emerald-500 hover:bg-emerald-600 text-white px-12 py-5 rounded-[2.5rem] flex items-center gap-4 transition-all scale-110 shadow-[0_20px_50px_rgba(16,185,129,0.3)]"
                    >
                      <Fingerprint size={24} />
                      <span className="font-black uppercase tracking-[0.2em] text-sm">Clock In Now</span>
                    </button>
                  )}
                  
                  <div className="mt-12 flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-[9px] font-black uppercase tracking-widest opacity-40 mb-1">Shift Start</div>
                      <div className="font-bold">08:00 AM</div>
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div className="text-center">
                      <div className="text-[9px] font-black uppercase tracking-widest opacity-40 mb-1">Status</div>
                      <div className={cn(
                        "font-bold uppercase tracking-widest text-[10px]",
                        myTimeEntries[0]?.type === 'clock_in' ? "text-emerald-400" : "text-rose-400"
                      )}>
                        {myTimeEntries[0]?.type === 'clock_in' ? 'On Duty' : 'Off Duty'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="space-y-6">
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-natural-text/30 italic font-serif">Attendance Logs</h3>
                  <button className="text-[10px] font-black uppercase tracking-widest text-natural-accent">View History</button>
                </div>
                <div className="space-y-3">
                  {myTimeEntries.map(entry => (
                    <div key={entry.id} className="bg-natural-card p-5 rounded-[2rem] border border-natural-border flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-2xl flex items-center justify-center",
                          entry.type === 'clock_in' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                        )}>
                          {entry.type === 'clock_in' ? <Fingerprint size={18} /> : <X size={18} />}
                        </div>
                        <div>
                          <div className="font-bold text-sm uppercase tracking-tight">
                            {entry.type === 'clock_in' ? 'Clock In' : 'Clock Out'}
                          </div>
                          <div className="text-[10px] text-natural-text/40 font-medium font-serif italic">
                            {new Date(entry.timestamp?.seconds * 1000).toDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-black italic tracking-tighter tabular-nums">
                          {new Date(entry.timestamp?.seconds * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-[8px] font-black uppercase tracking-widest opacity-20 whitespace-nowrap">Confirmed Sync</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'loyalty' && (
            <motion.div 
              key="loyalty"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-8 max-w-lg mx-auto"
            >
              {!user ? (
                <div className="bg-white rounded-[3rem] p-10 border border-natural-border shadow-2xl shadow-black/5 text-center relative overflow-hidden group">
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-natural-accent/5 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000" />
                  
                  <div className="relative z-10 space-y-6">
                    <div className="w-20 h-20 bg-natural-bg rounded-[2.5rem] flex items-center justify-center mx-auto text-natural-accent shadow-inner border border-natural-border/50">
                      <Award size={40} className="animate-pulse" />
                    </div>
                    
                    <div className="space-y-2">
                       <div className="text-[10px] uppercase font-black tracking-[0.4em] text-natural-accent italic font-serif">Unlock Privileges</div>
                       <h3 className="text-3xl font-black italic tracking-tighter uppercase leading-tight">Join the Collector <br/> Circle</h3>
                       <p className="text-sm text-natural-text/40 font-serif italic max-w-xs mx-auto">Track your orders, earn stamps, and unlock exclusive rewards with every visit.</p>
                    </div>

                    <button 
                      onClick={handleSignIn}
                      className="w-full py-5 bg-natural-dark text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-xl hover:bg-natural-accent transition-all duration-500 group"
                    >
                      <span className="flex items-center justify-center gap-3">
                        <Globe size={16} />
                        Continue with Google
                      </span>
                    </button>
                    
                    <div className="text-[10px] uppercase font-bold text-natural-text/20 tracking-widest pt-4">Secure Authentication by Firebase</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-natural-accent p-8 rounded-[3rem] shadow-2xl shadow-natural-accent/30 relative overflow-hidden group">
                <div className="absolute -right-8 -top-8 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
                <div className="relative z-10 text-white">
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-[0.3em] opacity-80 font-serif italic">Collector Card</span>
                      <h2 className="text-4xl font-black italic leading-none">9 TO GO</h2>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                      <Utensils size={28} />
                    </div>
                  </div>
                  <p className="text-[11px] font-medium opacity-90 mb-8 tracking-wide">Nearly there! Your next wrap is on the house.</p>
                  
                  <div className="grid grid-cols-5 gap-4">
                    {[...Array(10)].map((_, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "aspect-square rounded-2xl flex items-center justify-center border-2 transition-all duration-500",
                          i === 0 
                            ? "bg-white border-white text-natural-accent scale-110 shadow-lg shadow-black/10" 
                            : "bg-black/5 border-white/20"
                        )}
                      >
                        {i === 0 ? <Plus size={20} className="font-bold" /> : <div className="w-1.5 h-1.5 rounded-full bg-natural-bg/20" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-5">
                {[
                  { label: 'Stamps', value: '1', icon: Award, color: 'bg-rose-50 text-rose-500' },
                  { label: 'Rewards', value: '0', icon: ShoppingBag, color: 'bg-natural-secondary/10 text-natural-secondary' },
                  { label: 'Spent', value: '£8', icon: TrendingUp, color: 'bg-natural-accent/10 text-natural-accent' },
                ].map(stat => (
                  <div key={stat.label} className="bg-natural-card p-5 rounded-[2rem] shadow-sm border border-natural-border flex flex-col items-center text-center">
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center mb-3", stat.color)}>
                      <stat.icon size={20} />
                    </div>
                    <div className="text-2xl font-black text-natural-text">{stat.value}</div>
                    <div className="text-[10px] uppercase font-bold text-natural-text/30 tracking-widest mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="bg-natural-card rounded-[2.5rem] border border-natural-border overflow-hidden divide-y divide-natural-border/30 shadow-sm">
                <button 
                  onClick={handleEnableNotifications}
                  className="w-full px-8 py-6 flex justify-between items-center group bg-natural-card hover:bg-natural-bg transition-colors"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-natural-accent/10 text-natural-accent flex items-center justify-center">
                      <Bell size={24} />
                    </div>
                    <div className="text-left space-y-0.5">
                      <div className="font-bold text-sm text-natural-text">Notifications</div>
                      <div className="text-[10px] uppercase font-bold text-natural-accent tracking-widest">
                        {notificationsEnabled || (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') ? 'Active' : 'Tap to Enable'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-natural-border group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="w-full px-8 py-6 flex justify-between items-center group bg-natural-card hover:bg-natural-bg transition-colors">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-natural-secondary/10 text-natural-secondary flex items-center justify-center">
                      <MapPin size={24} />
                    </div>
                    <div className="text-left space-y-0.5">
                      <div className="font-bold text-sm text-natural-text">Delivery Zone</div>
                      <div className="text-[10px] uppercase font-bold text-natural-text/30 tracking-widest italic font-serif">Town Square</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-natural-border group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}

          {currentView === 'admin' && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Admin Tab Switcher */}
              <div className="flex bg-white p-1.5 rounded-3xl border border-natural-border shadow-sm overflow-x-auto no-scrollbar gap-1">
                <button 
                  onClick={() => setIsAdminView('analytics')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'analytics' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Insights
                </button>
                <button 
                  onClick={() => setIsAdminView('orders')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'orders' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Deliveries
                </button>
                <button 
                  onClick={() => setIsAdminView('campaigns')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'campaigns' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Marketing
                </button>
                <button 
                  onClick={() => setIsAdminView('creative')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'creative' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Publish
                </button>
                <button 
                  onClick={() => setIsAdminView('social')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'social' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Socials
                </button>
                <button 
                  onClick={() => setIsAdminView('kitchen')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'kitchen' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Visuals
                </button>
                <button 
                  onClick={() => setIsAdminView('items')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'items' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Catalogue
                </button>
                <button 
                  onClick={() => setIsAdminView('customers')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'customers' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  CRM
                </button>
                <button 
                  onClick={() => setIsAdminView('hr')}
                  className={cn(
                    "flex-1 py-3 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all whitespace-nowrap",
                    isAdminView === 'hr' ? "bg-natural-dark text-white shadow-xl" : "text-natural-text/40 hover:text-natural-text hover:bg-natural-bg"
                  )}
                >
                  Team
                </button>
              </div>

              {isAdminView === 'analytics' ? (
                <div className="space-y-8 pb-12">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Business <span className="font-medium">Intelligence</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif leading-relaxed">Real-time data synchronization with your restaurant's performance.</p>
                    </div>
                    <div className="flex bg-white p-1 rounded-full border border-natural-border shadow-sm">
                      {(['daily', 'weekly', 'monthly'] as const).map(t => (
                        <button
                          key={t}
                          onClick={() => setAnalyticsTimeframe(t)}
                          className={cn(
                            "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                            analyticsTimeframe === t ? "bg-natural-dark text-white" : "text-natural-text/40 hover:text-natural-text"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Revenue Trend */}
                    <div className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-sm uppercase tracking-widest text-natural-text/60">Revenue Trend</h4>
                        <TrendingUp className="text-natural-accent" size={20} />
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={salesTrendData}>
                            <defs>
                              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b9d83" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#8b9d83" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis 
                              dataKey="name" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fontSize: 10, fill: '#6b7280' }}
                            />
                            <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fontSize: 10, fill: '#6b7280' }}
                              tickFormatter={(val) => `£${val}`}
                            />
                            <Tooltip 
                              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="sales" 
                              stroke="#8b9d83" 
                              strokeWidth={3}
                              fillOpacity={1} 
                              fill="url(#colorSales)" 
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Map Dashboard */}
                    <div className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm space-y-6 md:col-span-2">
                       <h4 className="font-bold text-sm uppercase tracking-widest text-natural-text/60">Live Driver Locations</h4>
                       <div className="h-96 w-full relative">
                         <MapComponent orders={allOrders} />
                       </div>
                    </div>

                    {/* Popular Items */}
                    <div className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-sm uppercase tracking-widest text-natural-text/60">Popular Items</h4>
                        <Award className="text-natural-secondary" size={20} />
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={popularItemsData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                            <XAxis type="number" hide />
                            <YAxis 
                              dataKey="name" 
                              type="category" 
                              axisLine={false} 
                              tickLine={false} 
                              width={100}
                              tick={{ fontSize: 10, fill: '#6b7280', fontWeight: 'bold' }}
                            />
                            <Tooltip 
                              cursor={{ fill: 'transparent' }}
                              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="value" fill="#8b9d83" radius={[0, 10, 10, 0]}>
                              {popularItemsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={['#8b9d83', '#7a8d72', '#6b7d61', '#5a6d51', '#4b5d41'][index % 5]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Campaign Performance */}
                    <div className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm space-y-6 md:col-span-2">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-sm uppercase tracking-widest text-natural-text/60">Marketing Engagement</h4>
                        <Megaphone className="text-natural-accent" size={20} />
                      </div>
                      <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={campaignPerformanceData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis 
                              dataKey="name" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fontSize: 10, fill: '#6b7280' }}
                            />
                            <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fontSize: 10, fill: '#6b7280' }}
                            />
                            <Tooltip 
                              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 'bold' }} />
                            <Line 
                              type="monotone" 
                              dataKey="engagement" 
                              stroke="#7a8d9a" 
                              strokeWidth={3} 
                              dot={{ r: 6, fill: '#7a8d9a', strokeWidth: 2, stroke: '#fff' }}
                              activeDot={{ r: 8 }}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="conversions" 
                              stroke="#8b9d83" 
                              strokeWidth={3} 
                              dot={{ r: 6, fill: '#8b9d83', strokeWidth: 2, stroke: '#fff' }}
                              activeDot={{ r: 8 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    <div className="bg-natural-card p-8 rounded-[3rem] border border-natural-border shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <TrendingUp size={120} className="-mr-12 -mt-12" />
                      </div>
                      <div className="relative z-10">
                        <div className="text-3xl font-black text-natural-text italic">£{allOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</div>
                        <div className="text-[10px] font-bold text-natural-text/30 uppercase tracking-[0.2em] mt-1">Total Lifetime Revenue</div>
                      </div>
                    </div>
                    <div className="bg-natural-card p-8 rounded-[3rem] border border-natural-border shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users size={120} className="-mr-12 -mt-12" />
                      </div>
                      <div className="relative z-10">
                        <div className="text-3xl font-black text-natural-text italic">{allOrders.length}</div>
                        <div className="text-[10px] font-bold text-natural-text/30 uppercase tracking-[0.2em] mt-1">Total Orders Processed</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : isAdminView === 'kitchen' ? (
                <div className="space-y-8">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Menu <span className="font-medium">Management</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif leading-relaxed">Update item imagery and visual presentation.</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {menuItems.map(item => (
                      <div key={item.id} className="bg-natural-card p-6 rounded-[2.5rem] border border-natural-border shadow-sm flex items-center gap-6">
                        <div className={cn("w-24 h-24 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-lg relative overflow-hidden flex-shrink-0", item.color)}>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : item.initial}
                        </div>
                        <div className="flex-1 space-y-3">
                          <div>
                            <h4 className="font-bold text-natural-text">{item.name}</h4>
                            <p className="text-[10px] text-natural-text/40 font-bold uppercase tracking-widest">{item.category}</p>
                          </div>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Paste Image URL..."
                              className="flex-1 bg-natural-bg border border-natural-border rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-natural-accent/50 outline-none transition-all font-medium"
                              value={item.imageUrl || ''}
                              onChange={(e) => updateMenuItem({ ...item, imageUrl: e.target.value })}
                            />
                            {item.imageUrl && (
                                <button 
                                  onClick={() => updateMenuItem({ ...item, imageUrl: '' })}
                                  className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition-colors"
                                >
                                  <X size={16} />
                                </button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-4 gap-2">
                            <input 
                              type="number" 
                              placeholder="kcal"
                              className="bg-natural-bg border border-natural-border rounded-xl px-2 py-1.5 text-[10px] focus:ring-2 focus:ring-natural-accent/50 outline-none font-bold"
                              value={item.nutrition?.calories || ''}
                              onChange={(e) => updateMenuItem({ ...item, nutrition: { ...item.nutrition, calories: parseInt(e.target.value) || undefined } })}
                            />
                            <input 
                              type="text" 
                              placeholder="Protein"
                              className="bg-natural-bg border border-natural-border rounded-xl px-2 py-1.5 text-[10px] focus:ring-2 focus:ring-natural-accent/50 outline-none font-bold"
                              value={item.nutrition?.protein || ''}
                              onChange={(e) => updateMenuItem({ ...item, nutrition: { ...item.nutrition, protein: e.target.value } })}
                            />
                            <input 
                              type="text" 
                              placeholder="Fat"
                              className="bg-natural-bg border border-natural-border rounded-xl px-2 py-1.5 text-[10px] focus:ring-2 focus:ring-natural-accent/50 outline-none font-bold"
                              value={item.nutrition?.fat || ''}
                              onChange={(e) => updateMenuItem({ ...item, nutrition: { ...item.nutrition, fat: e.target.value } })}
                            />
                            <input 
                              type="text" 
                              placeholder="Carbs"
                              className="bg-natural-bg border border-natural-border rounded-xl px-2 py-1.5 text-[10px] focus:ring-2 focus:ring-natural-accent/50 outline-none font-bold"
                              value={item.nutrition?.carbs || ''}
                              onChange={(e) => updateMenuItem({ ...item, nutrition: { ...item.nutrition, carbs: e.target.value } })}
                            />
                          </div>

                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Allergens (comma separated)..."
                              className="flex-1 bg-natural-bg border border-natural-border rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-natural-accent/50 outline-none font-medium"
                              value={item.allergens?.join(', ') || ''}
                              onChange={(e) => updateMenuItem({ ...item, allergens: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '') })}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : isAdminView === 'orders' ? (
                <div className="space-y-6">
                  <h3 className="text-xl font-light tracking-tight">Order <span className="font-medium">Management</span></h3>
                  <div className="grid gap-6">
                    {allOrders.filter(o => o.status !== 'delivered' && o.status !== 'completed').map(order => (
                      <div key={order.id} className="bg-natural-card rounded-[2.5rem] border border-natural-border p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <div className="text-[10px] uppercase font-bold tracking-widest text-natural-text/40 mb-1">ID: #{order.id.slice(-6).toUpperCase()}</div>
                            <div className="flex items-center gap-2">
                              <span className={cn(
                                "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
                                order.status === 'pending' ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                              )}>{order.status}</span>
                              <span className="text-xs font-bold text-natural-text">£{order.total.toFixed(2)}</span>
                            </div>
                          </div>
                          {order.driverName && (
                            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl">
                              <Users size={14} />
                              <span className="text-[9px] font-black uppercase tracking-widest">{order.driverName} Assigned</span>
                            </div>
                          )}
                          <button 
                            onClick={() => setSelectedAdminOrder(order)}
                            className="text-[9px] font-black uppercase tracking-widest text-natural-accent hover:bg-natural-accent/5 px-2 py-1 rounded-lg transition-all"
                          >
                            Full Details
                          </button>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          {order.items.map(item => (
                            <span key={item.id} className="text-[10px] bg-natural-bg px-2 py-1 rounded-lg font-medium text-natural-text/60">
                              {item.quantity}x {item.name}
                            </span>
                          ))}
                        </div>
                        
                        <div className="flex gap-2 mt-4 pt-4 border-t border-natural-border/50">
                          {order.status === 'pending' && (
                            <button 
                              onClick={() => handleStatusUpdate(order.id, 'preparing')}
                              className="flex-1 py-2.5 bg-amber-500 text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
                            >
                              Start Preparing
                            </button>
                          )}
                          {order.status === 'preparing' && (
                            <button 
                              onClick={() => handleStatusUpdate(order.id, 'ready')}
                              className="flex-1 py-2.5 bg-blue-500 text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20"
                            >
                              Ready for Collection
                            </button>
                          )}
                          {order.status === 'ready' && (
                            <button 
                              onClick={() => handleStatusUpdate(order.id, 'delivered')}
                              className="flex-1 py-2.5 bg-natural-accent text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-natural-accent/90 transition-all shadow-lg shadow-natural-accent/20"
                            >
                              Complete Order
                            </button>
                          )}
                          {order.status === 'preparing' && !order.driverName && (
                            <div className="flex-[2] flex gap-2">
                               {AVAILABLE_DRIVERS.map(driver => (
                                 <button
                                   key={driver.id}
                                   onClick={() => handleAssignDriver(order.id, driver)}
                                   className="flex-1 py-2.5 bg-natural-accent/10 text-natural-accent rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-natural-accent hover:text-white transition-all border border-natural-accent/20"
                                 >
                                   Assign {driver.name.split(' ')[0]}
                                 </button>
                               ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {allOrders.filter(o => o.status !== 'delivered' && o.status !== 'completed').length === 0 && (
                      <div className="text-center py-12 bg-white rounded-[2.5rem] border border-natural-border">
                        <p className="text-sm font-medium text-natural-text/30 italic">No active orders requiring attention</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : isAdminView === 'creative' ? (
                <div className="space-y-8">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Creative <span className="font-medium">Studio</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif">Generate print-ready marketing assets</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <button 
                      onClick={() => setSelectedPrintTemplate('menu')}
                      className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left flex flex-col justify-between h-64 group"
                    >
                      <div className="w-14 h-14 bg-natural-accent/10 rounded-2xl flex items-center justify-center text-natural-accent group-hover:bg-natural-accent group-hover:text-white transition-colors">
                        <Printer size={32} />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-natural-text mb-2">Menu Poster</h4>
                        <p className="text-xs text-natural-text/40 leading-relaxed">A high-impact A3 menu poster reflecting your full catalog with technical editorial styling.</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => setSelectedPrintTemplate('flyer')}
                      className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left flex flex-col justify-between h-64 group"
                    >
                      <div className="w-14 h-14 bg-natural-secondary/10 rounded-2xl flex items-center justify-center text-natural-secondary group-hover:bg-natural-secondary group-hover:text-white transition-colors">
                        <Megaphone size={32} />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-natural-text mb-2">Promo Flyer</h4>
                        <p className="text-xs text-natural-text/40 leading-relaxed">Artisanal flyers featuring active campaigns. Perfect for handouts or bag inserts.</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => setSelectedPrintTemplate('tent')}
                      className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left flex flex-col justify-between h-64 group"
                    >
                      <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <Sparkles size={32} />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-natural-text mb-2">Table Card</h4>
                        <p className="text-xs text-natural-text/40 leading-relaxed">Elegant table tents for QR ordering or daily specials. Collapsible folding design.</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => setSelectedPrintTemplate('qr')}
                      className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left flex flex-col justify-between h-64 group"
                    >
                      <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <TrendingUp size={32} />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-natural-text mb-2">Item QR Labels</h4>
                        <p className="text-xs text-natural-text/40 leading-relaxed">Individual product labels with "Scan to Add" technology. Perfect for packaging.</p>
                      </div>
                    </button>
                  </div>

                  {/* Print Preview Overlay */}
                  <AnimatePresence>
                    {selectedPrintTemplate && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-natural-dark/95 backdrop-blur-md z-[100] flex flex-col p-8 overflow-y-auto no-scrollbar"
                      >
                        <div className="flex justify-between items-center mb-8 no-print">
                          <div className="flex items-center gap-6">
                            <button 
                              onClick={() => setSelectedPrintTemplate(null)}
                              className="flex items-center gap-2 text-white/60 hover:text-white font-bold text-xs uppercase tracking-widest"
                            >
                              <X size={20} /> Close Preview
                            </button>
                            <div className="h-6 w-px bg-white/10" />
                            <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
                              <button 
                                onClick={() => setPrintDesignMode('branded')}
                                className={cn(
                                  "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                                  printDesignMode === 'branded' ? "bg-white text-natural-dark" : "text-white/40 hover:text-white/60"
                                )}
                              >
                                Branded
                              </button>
                              <button 
                                onClick={() => setPrintDesignMode('monochrome')}
                                className={cn(
                                  "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all",
                                  printDesignMode === 'monochrome' ? "bg-white text-natural-dark" : "text-white/40 hover:text-white/60"
                                )}
                              >
                                B&W
                              </button>
                            </div>
                            {selectedPrintTemplate === 'qr' && (
                              <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                                <Search size={14} className="text-white/40" />
                                <input 
                                  type="text"
                                  placeholder="Filter items (e.g. Cheeseburger)..."
                                  className="bg-transparent border-none outline-none text-[10px] font-bold text-white uppercase tracking-widest w-48 placeholder:text-white/20"
                                  value={labelSearch}
                                  onChange={(e) => setLabelSearch(e.target.value)}
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex gap-4">
                            <button 
                              onClick={() => window.print()}
                              className="flex items-center gap-3 bg-natural-accent/10 border border-natural-accent/20 px-8 py-3 rounded-full text-natural-accent font-black uppercase tracking-widest text-xs hover:bg-natural-accent hover:text-white transition-all no-print"
                            >
                              <Printer size={20} /> Print
                            </button>
                            <button 
                              onClick={handleExportPDF}
                              disabled={isExporting}
                              className="flex items-center gap-3 bg-natural-dark px-8 py-3 rounded-full text-white font-black uppercase tracking-widest text-xs shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-50 transition-all no-print"
                            >
                              <Download size={20} /> {isExporting ? 'Exporting...' : 'Export PDF'}
                            </button>
                          </div>
                        </div>

                        <div className="flex-1 flex justify-center pb-20 no-scrollbar overflow-auto">
                          <div id="printable-area" className={cn(
                            "shadow-[0_0_100px_rgba(0,0,0,0.5)] p-[20mm] rounded-sm box-border flex flex-col transition-all duration-500",
                            selectedPrintTemplate === 'menu' ? "w-[297mm] min-h-[420mm]" : "w-[210mm] min-h-[297mm]",
                            printDesignMode === 'branded' ? "bg-natural-bg text-natural-text" : "bg-white text-black"
                          )}>
                            {selectedPrintTemplate === 'menu' ? (
                              <div className="flex-1 flex flex-col">
                                <div className={cn(
                                  "pb-8 mb-12 flex justify-between items-end border-b-4",
                                  printDesignMode === 'branded' ? "border-natural-accent" : "border-black"
                                )}>
                                  <div className="space-y-4">
                                    <span className={cn(
                                      "text-[14px] font-black uppercase tracking-[0.4em] italic font-serif",
                                      printDesignMode === 'branded' ? "text-natural-accent" : "text-black"
                                    )}>Great Food For You</span>
                                    <h1 className="text-6xl font-black italic leading-[0.85] tracking-tighter uppercase">TODAY'S<br/>MENU</h1>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-[12px] font-bold uppercase tracking-widest mb-1 opacity-40">Established</div>
                                    <div className="text-3xl font-black italic">2026</div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-[15mm] flex-1 text-left">
                                  {CATEGORIES.filter(c => c !== 'Deals' && c !== 'Sushi').map(cat => (
                                    <div key={cat} className="space-y-6">
                                      <h2 className={cn(
                                        "text-[12px] font-black uppercase tracking-[0.3em] font-serif italic border-b pb-2",
                                        printDesignMode === 'branded' ? "border-natural-accent/30 text-natural-secondary" : "border-black/10 text-black"
                                      )}>{cat}</h2>
                                      <div className="space-y-4">
                                        {(menuItems.length > 0 ? menuItems : MENU_ITEMS).filter(i => i.category === cat).map(item => (
                                          <div key={item.id} className="flex justify-between items-baseline group">
                                            <div className="max-w-[80%]">
                                              <span className="font-black text-sm italic uppercase tracking-tight">{item.name}</span>
                                              <p className="text-[10px] opacity-40 font-medium leading-tight mt-0.5">{item.description}</p>
                                            </div>
                                            <div className={cn(
                                              "flex-1 border-b border-dotted mx-2",
                                              printDesignMode === 'branded' ? "border-natural-accent/20" : "border-black/20"
                                            )} />
                                            <span className={cn(
                                              "font-black italic text-lg tracking-tighter font-serif",
                                              printDesignMode === 'branded' ? "text-natural-accent" : "text-black"
                                            )}>£{item.price.toFixed(2)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                  
                                  {/* Special highlighted section for Sushi if it exists */}
                                  {(menuItems.length > 0 ? menuItems : MENU_ITEMS).some(i => i.category === 'Sushi') && (
                                    <div className="space-y-6 p-6 border-4 border-natural-accent/10 rounded-[2rem] bg-natural-accent/5">
                                      <h2 className={cn(
                                        "text-[12px] font-black uppercase tracking-[0.3em] font-serif italic border-b pb-2",
                                        printDesignMode === 'branded' ? "border-natural-accent text-natural-accent" : "border-black text-black"
                                      )}>SUSHI SELECTION</h2>
                                      <div className="space-y-4">
                                        {(menuItems.length > 0 ? menuItems : MENU_ITEMS).filter(i => i.category === 'Sushi').map(item => (
                                          <div key={item.id} className="flex justify-between items-baseline group">
                                            <div className="max-w-[80%]">
                                              <span className="font-black text-sm italic uppercase tracking-tight">{item.name}</span>
                                            </div>
                                            <div className={cn("flex-1 border-b border-dotted mx-2", printDesignMode === 'branded' ? "border-natural-accent/20" : "border-black/20")} />
                                            <span className="font-black italic text-sm tracking-tight text-natural-accent">£{item.price.toFixed(2)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div className={cn(
                                  "mt-20 pt-8 border-t flex justify-between items-center text-[10px] uppercase font-bold tracking-[0.2em] opacity-40",
                                  printDesignMode === 'branded' ? "border-natural-accent/10" : "border-black/10"
                                )}>
                                  <span>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                  <span>All prices include VAT</span>
                                  <span>Fresh items made daily</span>
                                </div>
                              </div>
                            ) : selectedPrintTemplate === 'flyer' ? (
                              <div className="flex-1 flex flex-col justify-center text-center p-12">
                                <span className={cn(
                                  "text-[12px] font-black uppercase tracking-[0.6em] mb-12 block italic font-serif opacity-30 px-8 py-2 border inline-block mx-auto rounded-full",
                                  printDesignMode === 'branded' ? "border-natural-accent/20 text-natural-accent" : "border-black/20 text-black"
                                )}>Limited Edition Promotion</span>
                                
                                {activeCampaigns.length > 0 ? (
                                  activeCampaigns.map(camp => (
                                    <div key={camp.id} className="space-y-12">
                                      <h1 className={cn(
                                        "text-8xl font-black italic leading-[0.8] tracking-tighter uppercase mb-8",
                                        printDesignMode === 'branded' ? "text-natural-dark" : "text-black"
                                      )}>
                                        {camp.title}
                                      </h1>
                                      <div className={cn(
                                        "max-w-md mx-auto h-2 rounded-full",
                                        printDesignMode === 'branded' ? "bg-natural-accent" : "bg-black"
                                      )} />
                                      <p className="text-2xl font-light leading-relaxed tracking-tight max-w-lg mx-auto italic font-serif">
                                        {camp.body}
                                      </p>
                                      <div className="pt-12">
                                        <div className={cn(
                                          "inline-block p-10 border-4 rounded-[4rem] group hover:scale-105 transition-all",
                                          printDesignMode === 'branded' ? "border-natural-secondary bg-white text-natural-secondary" : "border-black bg-white text-black"
                                        )}>
                                          <span className="text-[10px] font-black uppercase tracking-[0.3em] block mb-2 opacity-50">Offer Valid Until</span>
                                          <span className="text-4xl font-black italic uppercase">
                                            {new Date(camp.endDate?.seconds * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="space-y-8">
                                    <h1 className="text-8xl font-black italic leading-[0.8] tracking-tighter uppercase mb-8 opacity-10">NO ACTIVE<br/>OFFERS</h1>
                                    <p className="text-xl font-medium text-black/30 italic">Launch a campaign to generate flyers.</p>
                                  </div>
                                )}

                                <div className="mt-auto pt-24 space-y-4">
                                  <div className="text-[12px] font-black uppercase tracking-[0.4em] italic font-serif opacity-40">Great Food For You</div>
                                  <div className="flex justify-center gap-8 opacity-20">
                                    <span className="text-[10px] font-bold tracking-widest uppercase">@terra_eats</span>
                                    <span className="text-[10px] font-bold tracking-widest uppercase">terra-group.io</span>
                                  </div>
                                </div>
                              </div>
                            ) : selectedPrintTemplate === 'tent' ? (
                              <div className="flex-1 flex flex-col">
                                {/* Table Tent Logic: Two symmetrical halves meant for folding */}
                                <div className="flex-1 flex flex-col rotate-180 border-b-2 border-dashed border-black/10">
                                  <div className="flex-1 flex flex-col justify-center items-center text-center p-12 space-y-8">
                                    <div className="w-20 h-20 bg-natural-accent rounded-3xl flex items-center justify-center text-white rotate-12 shadow-xl shadow-natural-accent/20">
                                      <Utensils size={40} />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Scan to Order</span>
                                    <div className={cn(
                                      "w-48 h-48 border-8 flex items-center justify-center relative bg-white",
                                      printDesignMode === 'branded' ? "border-natural-dark" : "border-black"
                                    )}>
                                      <QRCodeSVG 
                                        value={window.location.origin + window.location.pathname} 
                                        size={144} 
                                        level="H"
                                        includeMargin
                                      />
                                      <div className="absolute -top-4 -right-4 w-12 h-12 bg-white flex items-center justify-center border-2 border-black rotate-12">
                                        <Sparkles size={24} className="text-natural-accent" />
                                      </div>
                                    </div>
                                    <h2 className="text-4xl font-black italic uppercase tracking-tighter">Enjoy your<br/>meal</h2>
                                  </div>
                                </div>
                                
                                <div className="flex-1 flex flex-col justify-center items-center text-center p-12 space-y-8">
                                  <h2 className="text-4xl font-black italic uppercase tracking-tighter">Enjoy your<br/>meal</h2>
                                  <div className={cn(
                                    "w-48 h-48 border-8 flex items-center justify-center relative bg-white",
                                    printDesignMode === 'branded' ? "border-natural-dark" : "border-black"
                                  )}>
                                    <QRCodeSVG 
                                      value={window.location.origin + window.location.pathname} 
                                      size={144} 
                                      level="H"
                                      includeMargin
                                    />
                                    <div className="absolute -top-4 -right-4 w-12 h-12 bg-white flex items-center justify-center border-2 border-black rotate-12">
                                      <Sparkles size={24} className="text-natural-accent" />
                                    </div>
                                  </div>
                                  <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Scan to Order</span>
                                  <div className="w-20 h-20 bg-natural-accent rounded-3xl flex items-center justify-center text-white -rotate-12 shadow-xl shadow-natural-accent/20">
                                    <Utensils size={40} />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="flex-1 py-4">
                                <div className="grid grid-cols-2 gap-8">
                                  {(menuItems.length > 0 ? menuItems : MENU_ITEMS)
                                    .filter(item => 
                                      labelSearch === '' || 
                                      item.name.toLowerCase().includes(labelSearch.toLowerCase()) ||
                                      item.category.toLowerCase().includes(labelSearch.toLowerCase())
                                    )
                                    .map(item => (
                                    <div key={item.id} className={cn(
                                      "p-10 border-2 border-dashed rounded-[4rem] flex items-center gap-10 relative overflow-hidden transition-all",
                                      printDesignMode === 'branded' ? "border-natural-accent/20 bg-white shadow-xl" : "border-black/10 bg-white"
                                    )}>
                                      <div className="flex-1 space-y-6">
                                        <div>
                                          <div className="flex items-center gap-2 mb-2">
                                            <div className={cn("w-2 h-2 rounded-full", printDesignMode === 'branded' ? "bg-natural-accent" : "bg-black")} />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Terra Group Group</span>
                                          </div>
                                          <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-[0.9]">{item.name}</h3>
                                        </div>
                                        
                                        <div className="space-y-2">
                                          <div className="flex items-center gap-4">
                                            <span className={cn(
                                              "text-2xl font-black italic font-serif",
                                              printDesignMode === 'branded' ? "text-natural-accent" : "text-black"
                                            )}>£{item.price.toFixed(2)}</span>
                                            <div className="flex-1 h-px bg-black/5" />
                                          </div>
                                          <p className="text-[10px] font-bold text-black/50 uppercase tracking-widest leading-snug line-clamp-2 italic font-serif">
                                            {item.description}
                                          </p>
                                        </div>

                                        <div className="flex gap-2">
                                          {item.tags?.map(tag => (
                                            <span key={tag} className="px-3 py-1 bg-black/5 rounded-full text-[8px] font-black uppercase tracking-widest opacity-40">
                                              {tag}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                      
                                      <div className="flex flex-col items-center gap-4 relative z-10">
                                        <div className="p-4 bg-white border border-black/5 rounded-[2rem] shadow-2xl shadow-black/10">
                                          <QRCodeSVG 
                                            value={`${window.location.origin}${window.location.pathname}?showItem=${item.id}`} 
                                            size={100}
                                            level="Q"
                                            includeMargin={false}
                                          />
                                        </div>
                                        <div className="flex flex-col items-center">
                                          <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">Scan Profile</span>
                                          <div className="h-0.5 w-12 bg-black/5 mt-2" />
                                        </div>
                                      </div>

                                      <div className="absolute -right-16 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-black uppercase tracking-[1em] opacity-5 whitespace-nowrap select-none">
                                        {item.category.toUpperCase()} • AUTHENTIC • {item.category.toUpperCase()}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Decorative Elements */}
                            <div className={cn(
                              "absolute top-0 right-0 w-32 h-32 border-r-8 border-t-8 -m-4 no-print",
                              printDesignMode === 'branded' ? "border-natural-accent" : "border-black"
                            )} />
                            <div className={cn(
                              "absolute bottom-0 left-0 w-32 h-32 border-l-8 border-b-8 -m-4 no-print",
                              printDesignMode === 'branded' ? "border-natural-secondary" : "border-black"
                            )} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : isAdminView === 'items' ? (
                <div className="space-y-8">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Menu <span className="font-medium">Intelligence</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif leading-relaxed">Configure technical specifications and allergen profiles for your catalog.</p>
                    </div>
                    <button 
                      onClick={() => {
                        setIsAdminView('creative');
                        setSelectedPrintTemplate('menu');
                      }}
                      className="flex items-center gap-2 bg-natural-dark px-6 py-2.5 rounded-full text-white font-black uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 active:scale-95 transition-all"
                    >
                      <Printer size={16} /> Print Full Menu
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(menuItems.length > 0 ? menuItems : MENU_ITEMS).map(item => (
                      <div key={item.id} className="bg-white p-6 rounded-[2.5rem] border border-natural-border flex items-center justify-between group hover:shadow-lg transition-all">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-inner relative overflow-hidden", item.color)}>
                            {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" /> : item.initial}
                          </div>
                          <div>
                            <h4 className="font-bold text-natural-text leading-none mb-1 group-hover:text-natural-accent transition-colors">{item.name}</h4>
                            <span className="text-[9px] font-black uppercase tracking-widest opacity-30">{item.category}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleAIImageGen(item)}
                            disabled={generatingId === item.id}
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                              generatingId === item.id 
                                ? "bg-natural-accent text-white animate-spin" 
                                : "bg-natural-bg text-natural-text/20 hover:text-natural-accent hover:bg-natural-accent/10"
                            )}
                            title="AI Generate Image"
                          >
                            <Sparkles size={18} className={generatingId === item.id ? "animate-pulse" : ""} />
                          </button>
                          <button 
                            onClick={() => setEditingItem(item)}
                            className="w-10 h-10 bg-natural-bg rounded-full flex items-center justify-center text-natural-text/20 hover:text-natural-accent hover:bg-natural-accent/10 transition-all font-black"
                          >
                            <Settings2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Technical Profile Editor */}
                  <AnimatePresence>
                    {editingItem && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-natural-dark/95 backdrop-blur-md z-[100] flex items-center justify-center p-6"
                      >
                        <motion.form 
                          onSubmit={handleUpdateMenuItem}
                          initial={{ scale: 0.9, opacity: 0, y: 20 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          exit={{ scale: 0.9, opacity: 0, y: 20 }}
                          className="bg-natural-card w-full max-w-2xl rounded-[4rem] overflow-hidden border border-natural-border shadow-2xl flex"
                        >
                          <div className={cn("w-52 hidden md:flex flex-col items-center justify-center text-white p-8", editingItem.color)}>
                            <div className="text-8xl font-black italic opacity-20 select-none">{editingItem.initial}</div>
                            <span className="text-[10px] font-black uppercase tracking-[0.5em] rotate-90 mt-16 opacity-50 whitespace-nowrap">Technical Specs</span>
                          </div>
                          
                          <div className="flex-1 p-12">
                            <div className="flex justify-between items-start mb-8">
                              <div>
                                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-natural-accent mb-1 italic font-serif">Editing Specifications</div>
                                <h4 className="text-3xl font-black italic tracking-tighter uppercase leading-none">{editingItem.name}</h4>
                              </div>
                              <button type="button" onClick={() => setEditingItem(null)} className="w-10 h-10 bg-natural-bg rounded-full flex items-center justify-center text-natural-text/40 hover:text-natural-text transition-colors">
                                <X size={20}/>
                              </button>
                            </div>

                            <div className="grid grid-cols-2 gap-8 mb-10">
                              <div className="space-y-6">
                                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-natural-text/40 border-b border-natural-border pb-2">Nutritional Values</h5>
                                <div className="space-y-4">
                                  <div className="relative">
                                    <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">Calories</label>
                                    <input 
                                      type="number" 
                                      className="w-full bg-natural-bg border border-natural-border p-3 rounded-xl text-sm font-bold pt-4"
                                      value={editingItem.nutrition?.calories || ''}
                                      onChange={(e) => setEditingItem({ ...editingItem, nutrition: { ...editingItem.nutrition, calories: parseInt(e.target.value) } })}
                                    />
                                  </div>
                                  <div className="relative">
                                    <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">Protein</label>
                                    <input 
                                      type="text" 
                                      className="w-full bg-natural-bg border border-natural-border p-3 rounded-xl text-sm font-bold pt-4"
                                      value={editingItem.nutrition?.protein || ''}
                                      onChange={(e) => setEditingItem({ ...editingItem, nutrition: { ...editingItem.nutrition, protein: e.target.value } })}
                                    />
                                  </div>
                                  <div className="flex gap-4">
                                    <div className="relative flex-1">
                                      <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">Fat</label>
                                      <input 
                                        type="text" 
                                        className="w-full bg-natural-bg border border-natural-border p-3 rounded-xl text-sm font-bold pt-4"
                                        value={editingItem.nutrition?.fat || ''}
                                        onChange={(e) => setEditingItem({ ...editingItem, nutrition: { ...editingItem.nutrition, fat: e.target.value } })}
                                      />
                                    </div>
                                    <div className="relative flex-1">
                                      <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">Carbs</label>
                                      <input 
                                        type="text" 
                                        className="w-full bg-natural-bg border border-natural-border p-3 rounded-xl text-sm font-bold pt-4"
                                        value={editingItem.nutrition?.carbs || ''}
                                        onChange={(e) => setEditingItem({ ...editingItem, nutrition: { ...editingItem.nutrition, carbs: e.target.value } })}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-6">
                                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500/60 border-b border-natural-border pb-2">Allergen Profile</h5>
                                <div className="space-y-4">
                                  <p className="text-[9px] font-medium text-natural-text/40 italic">List allergens separated by commas</p>
                                  <textarea 
                                    className="w-full h-32 bg-natural-bg border border-natural-border p-4 rounded-2xl text-xs font-bold focus:ring-2 focus:ring-rose-500/10 outline-none"
                                    placeholder="Gluten, Dairy, Peanuts..."
                                    value={editingItem.allergens?.join(', ') || ''}
                                    onChange={(e) => setEditingItem({ ...editingItem, allergens: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '') })}
                                  />
                                </div>
                              </div>
                            </div>

                            <button 
                              type="submit"
                              className="w-full bg-natural-dark text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-natural-accent transition-all"
                            >
                              Commit Updates
                            </button>
                          </div>
                        </motion.form>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : isAdminView === 'customers' ? (
                <div className="space-y-8 pb-12">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Customer <span className="font-medium">Intelligence</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif leading-relaxed">Global CRM database and guest loyalty synchronization.</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-[3rem] border border-natural-border overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-natural-bg/50 border-b border-natural-border uppercase text-[10px] font-black tracking-widest text-natural-text/40">
                          <th className="px-8 py-4">Customer</th>
                          <th className="px-8 py-4">Status</th>
                          <th className="px-8 py-4">Total Spent</th>
                          <th className="px-8 py-4">Orders</th>
                          <th className="px-8 py-4 text-right">Last Visit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-natural-border/30">
                        {customers.map(cust => (
                          <tr key={cust.id} className="hover:bg-natural-bg/30 transition-colors">
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-natural-accent/10 flex items-center justify-center text-natural-accent font-bold">
                                  {cust.name[0]}
                                </div>
                                <div>
                                  <div className="font-bold text-sm tracking-tight">{cust.name}</div>
                                  <div className="text-[10px] text-natural-text/40 font-medium italic font-serif">{cust.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-50 text-emerald-600">Active</span>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-xs font-black italic font-serif text-natural-accent">£{(cust.totalSpent || 0).toFixed(2)}</span>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-xs font-bold text-natural-text/60">{cust.orderCount || 0}</span>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <div className="text-[10px] font-bold text-natural-text/40 tracking-widest uppercase">
                                {cust.joinedAt ? new Date(cust.joinedAt.seconds * 1000).toLocaleDateString() : 'N/A'}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {customers.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-8 py-12 text-center">
                              <div className="flex flex-col items-center py-12 opacity-20">
                                <Users size={40} className="mb-4" />
                                <p className="text-sm font-medium italic font-serif">No synchronized guest data found</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : isAdminView === 'social' ? (
                <div className="space-y-8 pb-12">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Social <span className="font-medium">Intelligence</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif leading-relaxed">AI-powered marketing automation for viral engagement.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: AI Generator */}
                    <div className="lg:col-span-1 space-y-6">
                      <div className="bg-white p-8 rounded-[3rem] border border-natural-border shadow-sm space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                           <div className="w-10 h-10 bg-natural-accent/10 rounded-xl flex items-center justify-center text-natural-accent">
                             <Sparkles size={20} />
                           </div>
                           <h4 className="font-black italic uppercase tracking-tighter text-xl">AI Post Generator</h4>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="relative">
                            <textarea 
                              className="w-full h-32 bg-natural-bg border border-natural-border p-4 rounded-2xl text-xs font-bold focus:ring-2 focus:ring-natural-accent/10 outline-none placeholder:text-natural-text/20"
                              placeholder="What's happening? (e.g., New Sushi Rolls, Weekend Deal, Rainy Day Special...)"
                              value={socialTopic}
                              onChange={(e) => setSocialTopic(e.target.value)}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {(['Facebook', 'Instagram', 'TikTok', 'LinkedIn'] as Platform[]).map(platform => (
                              <button
                                key={platform}
                                onClick={() => handleGenerateSocialPost(platform)}
                                disabled={isGeneratingSocial || !socialTopic}
                                className={cn(
                                  "py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center justify-center gap-2",
                                  isGeneratingSocial ? "opacity-50" : "hover:border-natural-accent hover:text-natural-accent",
                                  "bg-white text-natural-text/40 border-natural-border"
                                )}
                              >
                                {platform === 'Facebook' && <Facebook size={12} />}
                                {platform === 'Instagram' && <Instagram size={12} />}
                                {platform === 'TikTok' && <Music size={12} />}
                                {platform === 'LinkedIn' && <Linkedin size={12} />}
                                {platform}
                              </button>
                            ))}
                          </div>
                          
                          {isGeneratingSocial && (
                             <div className="flex items-center justify-center gap-3 py-4 text-natural-accent animate-pulse">
                               <RefreshCw size={16} className="animate-spin" />
                               <span className="text-[10px] font-black uppercase tracking-widest">Architecting Content...</span>
                             </div>
                          )}
                        </div>
                      </div>

                      <div className="bg-[#1d6b46] p-8 rounded-[3rem] text-white space-y-4 relative overflow-hidden">
                        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
                        <h5 className="font-bold text-sm tracking-tight relative z-10">Pro Tip</h5>
                        <p className="text-[11px] opacity-80 leading-relaxed italic font-serif relative z-10">
                          "Terra Eats" brand voice is sophisticated yet approachable. Use the AI to suggest pairing options for high-AOV customer segments.
                        </p>
                      </div>
                    </div>

                    {/* Right: Feed / Schedule */}
                    <div className="lg:col-span-2 space-y-6">
                       <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-natural-text/30 px-2 italic font-serif">Scheduled Content Pipeline</h4>
                       
                       <div className="grid grid-cols-1 gap-6">
                         {socialPosts.map(post => (
                           <motion.div 
                            layout
                            key={post.id} 
                            className="bg-white rounded-[2.5rem] border border-natural-border shadow-sm overflow-hidden group hover:shadow-xl transition-all"
                           >
                             <div className="flex flex-col md:flex-row">
                               {post.imageUrl && (
                                 <div className="md:w-48 h-48 md:h-auto overflow-hidden relative border-r border-natural-border">
                                   <img src={post.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Post thumbnail" referrerPolicy="no-referrer" />
                                   <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-natural-dark shadow-sm">
                                      {post.platform}
                                   </div>
                                 </div>
                               )}
                               <div className="flex-1 p-8 space-y-4">
                                 <div className="flex justify-between items-start">
                                   <div className="flex items-center gap-3">
                                      <span className={cn(
                                        "text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                                        post.status === 'scheduled' ? "bg-emerald-50 text-emerald-600" : "bg-natural-bg text-natural-text/40"
                                      )}>{post.status}</span>
                                      <div className="text-[9px] font-bold text-natural-text/30 tracking-widest uppercase">
                                        {new Date(post.scheduledAt?.seconds * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                      </div>
                                   </div>
                                   <button 
                                    onClick={() => deleteSocialPost(post.id)}
                                    className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                                   >
                                     <X size={14} />
                                   </button>
                                 </div>
                                 
                                 <p className="text-xs font-medium leading-relaxed italic font-serif line-clamp-3">
                                   {post.content}
                                 </p>
                                 
                                 <div className="pt-4 flex gap-3">
                                   {post.status === 'draft' && (
                                     <button 
                                      onClick={() => updateSocialPost(post.id, { status: 'scheduled' })}
                                      className="px-6 py-2 bg-natural-dark text-white rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-natural-accent transition-all"
                                     >
                                       Approve & Schedule
                                     </button>
                                   )}
                                   <button className="px-6 py-2 border border-natural-border text-natural-text/40 rounded-full text-[9px] font-black uppercase tracking-widest hover:border-natural-accent hover:text-natural-accent transition-all">
                                     Preview Post
                                   </button>
                                 </div>
                               </div>
                             </div>
                           </motion.div>
                         ))}
                         {socialPosts.length === 0 && !isGeneratingSocial && (
                           <div className="bg-natural-bg/30 border-2 border-dashed border-natural-border p-20 rounded-[3rem] text-center">
                             <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-natural-text/20 mx-auto mb-6">
                               <History size={32} />
                             </div>
                             <p className="text-sm font-medium italic font-serif text-natural-text/40">No campaigns in the pipeline. Generate your first post above.</p>
                           </div>
                         )}
                       </div>
                    </div>
                  </div>
                </div>
              ) : isAdminView === 'hr' ? (
                <div className="space-y-8 pb-12">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-light tracking-tight">Staff <span className="font-medium">Force</span></h3>
                      <p className="text-xs text-natural-text/40 font-medium italic font-serif leading-relaxed">Global payroll management and workforce synchronization.</p>
                    </div>
                    <button 
                      onClick={() => addEmployee({ name: 'New Staff', email: 'staff@greatfood.com', role: 'Server', hourlyRate: 12.50, status: 'active' })}
                      className="bg-natural-accent text-white px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-natural-accent/20"
                    >
                      Add Employee
                    </button>
                  </div>

                  {/* Payroll Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: 'Active Staff', value: employees.length.toString(), icon: Users, color: 'bg-blue-50 text-blue-600' },
                      { label: 'Est. Payroll', value: `£${employees.reduce((acc, e) => acc + (e.hourlyRate * 40), 0).toLocaleString()}`, icon: Wallet, color: 'bg-emerald-50 text-emerald-600' },
                      { label: 'Hours (MTD)', value: '1,240', icon: History, color: 'bg-amber-50 text-amber-600' },
                    ].map(stat => (
                      <div key={stat.label} className="bg-white p-6 rounded-[2.5rem] border border-natural-border shadow-sm flex items-center gap-5">
                        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.color)}>
                          <stat.icon size={24} />
                        </div>
                        <div>
                          <div className="text-xl font-black text-natural-text">{stat.value}</div>
                          <div className="text-[10px] uppercase font-bold text-natural-text/30 tracking-widest">{stat.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-[3rem] border border-natural-border overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-natural-bg/50 border-b border-natural-border uppercase text-[10px] font-black tracking-widest text-natural-text/40">
                          <th className="px-8 py-4">Employee</th>
                          <th className="px-8 py-4">Role</th>
                          <th className="px-8 py-4">Rate</th>
                          <th className="px-8 py-4">Status</th>
                          <th className="px-8 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-natural-border/30">
                        {employees.map(emp => (
                          <tr key={emp.id} className="hover:bg-natural-bg/30 transition-colors">
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-natural-accent/10 flex items-center justify-center text-natural-accent font-bold">
                                  {emp.name[0]}
                                </div>
                                <div>
                                  <div className="font-bold text-sm tracking-tight">{emp.name}</div>
                                  <div className="text-[10px] text-natural-text/40 font-medium italic font-serif">{emp.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-xs font-bold text-natural-text/60">{emp.role}</span>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-xs font-black italic font-serif text-natural-accent">£{emp.hourlyRate.toFixed(2)}/hr</span>
                            </td>
                            <td className="px-8 py-6">
                              <span className={cn(
                                "text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                                emp.status === 'active' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                              )}>
                                {emp.status}
                              </span>
                            </td>
                            <td className="px-8 py-6 text-right space-x-4">
                              <button className="text-[10px] font-black uppercase tracking-widest text-natural-accent">Payroll</button>
                              <button 
                                onClick={() => updateEmployeeStatus(emp.id, emp.status === 'active' ? 'on_leave' : 'active')}
                                className="text-[10px] font-black uppercase tracking-widest text-natural-text/20"
                              >
                                {emp.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                        {employees.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-8 py-12 text-center text-natural-text/20 italic font-serif">
                              No staff members assigned to the database.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-light tracking-tight">Active <span className="font-medium">Promotions</span></h3>
                    <button 
                      onClick={() => setShowCampaignForm(true)}
                      className="px-6 py-2 bg-natural-accent text-white rounded-full font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all"
                    >
                      New Campaign
                    </button>
                  </div>

                  {showCampaignForm && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      onSubmit={handleCreateCampaign}
                      className="bg-white p-8 rounded-[2.5rem] border border-natural-border shadow-xl space-y-4 overflow-hidden"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-bold text-sm uppercase tracking-widest font-serif italic text-natural-accent">Create Promotion</h4>
                        <button type="button" onClick={() => setShowCampaignForm(false)} className="text-natural-text/20 hover:text-natural-text"><X size={20}/></button>
                      </div>
                      <input 
                        className="w-full bg-natural-bg border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-natural-accent/20"
                        placeholder="Campaign Title (e.g. Summer Sizzle)"
                        value={newCampaign.title}
                        onChange={e => setNewCampaign({...newCampaign, title: e.target.value})}
                        required
                      />
                      <textarea 
                        className="w-full bg-natural-bg border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-natural-accent/20 h-24"
                        placeholder="Campaign Message..."
                        value={newCampaign.body}
                        onChange={e => setNewCampaign({...newCampaign, body: e.target.value})}
                        required
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-natural-text/40 ml-4">Start Date</label>
                          <input 
                            type="datetime-local"
                            className="w-full bg-natural-bg border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-natural-accent/20"
                            value={newCampaign.startDate}
                            onChange={e => setNewCampaign({...newCampaign, startDate: e.target.value})}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-natural-text/40 ml-4">End Date</label>
                          <input 
                            type="datetime-local"
                            className="w-full bg-natural-bg border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-natural-accent/20"
                            value={newCampaign.endDate}
                            onChange={e => setNewCampaign({...newCampaign, endDate: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <button className="w-full py-4 bg-natural-dark text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-natural-dark/20 hover:bg-natural-hover transition-colors">
                        Launch Campaign
                      </button>
                    </motion.form>
                  )}

                  <div className="space-y-4">
                    {allCampaigns.map(camp => (
                      <div key={camp.id} className="bg-white p-6 rounded-[2.5rem] border border-natural-border shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-5">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center",
                            camp.active ? "bg-natural-accent text-white" : "bg-natural-bg text-natural-text/20"
                          )}>
                            <Megaphone size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-natural-text">{camp.title}</h4>
                            <div className="flex items-center gap-3 mt-0.5">
                              <p className="text-[10px] text-natural-text/40 font-bold uppercase tracking-wider">
                                {new Date(camp.startDate?.seconds * 1000).toLocaleDateString()} - {new Date(camp.endDate?.seconds * 1000).toLocaleDateString()}
                              </p>
                              {new Date() > new Date(camp.endDate?.seconds * 1000) ? (
                                <span className="text-[8px] font-black uppercase tracking-widest text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Expired</span>
                              ) : new Date() < new Date(camp.startDate?.seconds * 1000) ? (
                                <span className="text-[8px] font-black uppercase tracking-widest text-blue-500 bg-blue-50 px-2 py-0.5 rounded">Scheduled</span>
                              ) : (
                                <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded">Live</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => updateCampaignStatus(camp.id, !camp.active)}
                            className={cn(
                              "text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full",
                              camp.active ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                            )}
                          >
                            {camp.active ? 'Disable' : 'Enable'}
                          </button>
                          <button 
                            onClick={() => deleteCampaign(camp.id)}
                            className="p-2 text-natural-text/20 hover:text-rose-500 transition-colors"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-natural-card shadow-[0_-10px_40px_rgba(45,48,39,0.05)] flex justify-around items-center p-3 z-50 rounded-t-[2.5rem] border-t border-natural-border px-8">
        {[
          { id: 'menu', icon: Utensils, label: 'Menu' },
          { id: 'cart', icon: ShoppingBag, label: 'Basket', badge: cartCount },
          { id: 'orders', icon: Clock, label: 'Track' },
          { id: 'loyalty', icon: Award, label: 'Collector' },
          ...(isAdmin ? [{ id: 'admin', icon: LayoutDashboard, label: 'Meta' }] : []),
          ...(currentEmployee ? [{ id: 'staff', icon: Briefcase, label: 'Staff' }] : []),
        ].map(nav => (
          <motion.button
            key={nav.id}
            onClick={() => setCurrentView(nav.id as View)}
            animate={nav.id === 'cart' && lastAddedItemId ? {
              scale: [1, 1.2, 1],
              y: [0, -8, 0]
            } : {}}
            transition={{ duration: 0.4, ease: "backOut" }}
            className={cn(
              "flex flex-col items-center gap-1.5 p-2 transition-all relative",
              currentView === nav.id ? "text-natural-dark scale-110" : "text-natural-text/20 hover:text-natural-text/40"
            )}
          >
            <div className="relative">
              <nav.icon size={22} className={cn("transition-all", currentView === nav.id ? "fill-natural-dark/5" : "")} />
              {nav.badge ? (
                <span className="absolute -top-1.5 -right-1.5 bg-natural-accent text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-black shadow-lg shadow-natural-accent/30 animate-bounce">
                  {nav.badge}
                </span>
              ) : null}
            </div>
            <span className="text-[9px] font-black uppercase tracking-[0.2em]">{nav.label}</span>
            {currentView === nav.id && (
              <motion.div 
                layoutId="nav-pill"
                className="absolute -bottom-1 w-6 h-1 bg-natural-accent rounded-full shadow-sm shadow-natural-accent/50"
              />
            )}
          </motion.button>
        ))}
      </nav>
      {/* Order Details Modal (Admin) */}
      <AnimatePresence>
        {selectedAdminOrder && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-natural-dark/95 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-natural-card w-full max-w-lg rounded-[3rem] overflow-hidden border border-natural-border shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedAdminOrder(null)}
                className="absolute top-6 right-6 w-10 h-10 bg-natural-bg shadow-sm rounded-full flex items-center justify-center text-natural-text hover:bg-natural-card transition-colors z-10"
              >
                <X size={20} />
              </button>

              <div className="p-8 pb-4">
                <div className="text-[10px] uppercase font-black tracking-[0.3em] text-natural-accent mb-2 italic font-serif">Order Dossier</div>
                <h4 className="text-3xl font-black italic tracking-tighter uppercase leading-none">#{selectedAdminOrder.id.slice(-6).toUpperCase()}</h4>
                <div className="flex items-center gap-3 mt-4">
                   <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    selectedAdminOrder.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                   )}>
                    {selectedAdminOrder.status}
                   </div>
                   <div className="text-xs font-bold text-natural-text/40">
                    {new Date(selectedAdminOrder.createdAt?.seconds * 1000).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                   </div>
                </div>

                {(selectedAdminOrder.customerName || selectedAdminOrder.customerEmail) && (
                  <div className="mt-6 p-4 bg-natural-bg rounded-2xl border border-natural-border/50">
                    <div className="text-[10px] uppercase font-bold tracking-widest text-natural-text/40 mb-2">Customer Relations</div>
                    <div className="flex flex-col gap-1">
                      {selectedAdminOrder.customerName && (
                        <div className="text-sm font-bold text-natural-text uppercase italic tracking-tighter">{selectedAdminOrder.customerName}</div>
                      )}
                      {selectedAdminOrder.customerEmail && (
                        <div className="text-[10px] font-medium text-natural-accent font-serif">{selectedAdminOrder.customerEmail}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="px-8 py-4 max-h-[40vh] overflow-y-auto no-scrollbar space-y-4">
                <div className="space-y-3">
                  {selectedAdminOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-natural-card p-4 rounded-2xl border border-natural-border/50 group hover:shadow-md transition-all">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white font-black overflow-hidden shadow-sm relative", item.color)}>
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-xs">{item.quantity}x</span>
                          )}
                          {!item.imageUrl && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-[10px]">
                                {item.initial}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-natural-text">
                            <span className="text-natural-accent mr-1">{item.quantity}x</span>
                            {item.name}
                          </div>
                          <div className="text-[10px] text-natural-text/40 font-medium italic font-serif">{item.category}</div>
                          {item.instructions && (
                            <div className="mt-2 flex items-start gap-1 p-2 bg-natural-bg rounded-lg border border-natural-accent/20">
                              <Info size={10} className="text-natural-accent mt-0.5" />
                              <p className="text-[10px] text-natural-accent font-black tracking-widest leading-tight">PREP NOTES: "{item.instructions}"</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-sm font-black italic font-serif text-natural-accent">
                        £{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 pt-4 bg-natural-card border-t border-natural-border">
                <div className="flex justify-between items-center mb-6">
                  <div className="text-xs font-black uppercase tracking-widest text-natural-text/40">Total Settlement</div>
                  <div className="text-3xl font-black italic tracking-tighter text-natural-accent">£{selectedAdminOrder.total.toFixed(2)}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {['preparing', 'ready', 'completed', 'delivered'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusUpdate(selectedAdminOrder.id, status as Order['status'])}
                      className={cn(
                        "py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2",
                        selectedAdminOrder.status === status 
                          ? "bg-natural-dark text-white border-natural-dark shadow-lg" 
                          : "bg-natural-card text-natural-text border-natural-border hover:border-natural-accent/30"
                      )}
                    >
                      Set {status}
                    </button>
                  ))}
                </div>
                
                {selectedAdminOrder.driverName && (
                  <div className="bg-natural-bg p-4 rounded-2xl flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                        <Users size={16} />
                      </div>
                      <div className="text-xs font-bold text-natural-text">{selectedAdminOrder.driverName}</div>
                    </div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600">On Route</div>
                  </div>
                )}

                <button 
                  onClick={() => setSelectedAdminOrder(null)}
                  className="w-full bg-natural-dark text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-natural-hover transition-all shadow-xl shadow-natural-dark/20"
                >
                  Return to Dashboard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {selectedMenuItemForInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-natural-dark/95 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-natural-card w-full max-w-md rounded-[3rem] overflow-hidden border border-natural-border shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedMenuItemForInfo(null)}
                className="absolute top-6 right-6 w-10 h-10 bg-natural-bg shadow-sm rounded-full flex items-center justify-center text-natural-text hover:bg-natural-card transition-colors z-10"
              >
                <X size={20} />
              </button>

              <div className="h-48 relative overflow-hidden">
                <div className={cn("absolute inset-0 flex items-center justify-center text-white text-6xl font-black italic", selectedMenuItemForInfo.color)}>
                  {selectedMenuItemForInfo.imageUrl ? (
                    <img src={selectedMenuItemForInfo.imageUrl} alt={selectedMenuItemForInfo.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : selectedMenuItemForInfo.initial}
                </div>
              </div>

              <div className="p-8">
                <div className="text-[10px] uppercase font-black tracking-[0.3em] text-natural-accent mb-2 italic font-serif">Product Profile</div>
                <h4 className="text-3xl font-black italic tracking-tighter uppercase leading-none mb-4">{selectedMenuItemForInfo.name}</h4>
                <p className="text-sm text-natural-text/60 leading-relaxed font-serif italic mb-8">{selectedMenuItemForInfo.description}</p>

                <div className="space-y-6">
                  {selectedMenuItemForInfo.nutrition && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-natural-bg p-4 rounded-2xl border border-natural-border/50">
                        <div className="text-[10px] uppercase font-black tracking-widest text-natural-text/30 mb-1">Energy</div>
                        <div className="text-lg font-black italic text-natural-text">{selectedMenuItemForInfo.nutrition.calories} <span className="text-[10px] font-normal not-italic opacity-40">kcal</span></div>
                      </div>
                      <div className="bg-natural-bg p-4 rounded-2xl border border-natural-border/50">
                        <div className="text-[10px] uppercase font-black tracking-widest text-natural-text/30 mb-1">Protein</div>
                        <div className="text-lg font-black italic text-natural-text">{selectedMenuItemForInfo.nutrition.protein || '—'}</div>
                      </div>
                      <div className="bg-natural-bg p-4 rounded-2xl border border-natural-border/50">
                        <div className="text-[10px] uppercase font-black tracking-widest text-natural-text/30 mb-1">Fats</div>
                        <div className="text-lg font-black italic text-natural-text">{selectedMenuItemForInfo.nutrition.fat || '—'}</div>
                      </div>
                      <div className="bg-natural-bg p-4 rounded-2xl border border-natural-border/50">
                        <div className="text-[10px] uppercase font-black tracking-widest text-natural-text/30 mb-1">Carbs</div>
                        <div className="text-lg font-black italic text-natural-text">{selectedMenuItemForInfo.nutrition.carbs || '—'}</div>
                      </div>
                    </div>
                  )}

                  {selectedMenuItemForInfo.allergens && selectedMenuItemForInfo.allergens.length > 0 && (
                    <div>
                      <div className="text-[10px] uppercase font-black tracking-widest text-rose-500 mb-3 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                        Allergen Warning
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedMenuItemForInfo.allergens.map(allergen => (
                          <span key={allergen} className="px-3 py-1 bg-rose-50 text-rose-500 text-[10px] font-black uppercase tracking-widest rounded-lg border border-rose-100">
                            {allergen}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setSelectedMenuItemForInfo(null)}
                  className="w-full mt-8 bg-natural-dark text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-natural-hover transition-all"
                >
                  Close Profile
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {itemToCustomize && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-natural-dark/95 backdrop-blur-md z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-natural-card w-full max-w-md rounded-[3rem] overflow-hidden border border-natural-border shadow-2xl relative"
            >
              <button 
                onClick={() => setItemToCustomize(null)}
                className="absolute top-6 right-6 w-10 h-10 bg-natural-bg shadow-sm rounded-full flex items-center justify-center text-natural-text hover:bg-natural-card transition-colors z-10"
              >
                <X size={20} />
              </button>

              <div className="h-40 relative overflow-hidden">
                <div className={cn("absolute inset-0 flex items-center justify-center text-white text-5xl font-black italic", itemToCustomize.color)}>
                  {itemToCustomize.imageUrl ? (
                    <img src={itemToCustomize.imageUrl} alt={itemToCustomize.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : itemToCustomize.initial}
                </div>
              </div>

              <div className="p-8">
                <div className="text-[10px] uppercase font-black tracking-[0.3em] text-natural-accent mb-2 italic font-serif">Personalize Item</div>
                <h4 className="text-3xl font-black italic tracking-tighter uppercase leading-none mb-2">{itemToCustomize.name}</h4>
                <p className="text-xs text-natural-text/40 font-medium mb-8">Add special instructions or modifications below.</p>

                <div className="space-y-4">
                  <div className="bg-natural-bg p-5 rounded-[2rem] border border-natural-border/50">
                    <label className="text-[10px] uppercase font-black tracking-widest text-natural-text/30 mb-3 block">Special Instructions</label>
                    <textarea 
                      placeholder="e.g. No onions, extra cheese, gluten-free bun..."
                      className="w-full bg-transparent border-none outline-none text-sm text-natural-text placeholder:text-natural-text/20 font-medium font-serif italic resize-none h-24"
                      value={customizationInstructions}
                      onChange={(e) => setCustomizationInstructions(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between px-4 py-2 bg-natural-accent/5 rounded-2xl border border-natural-accent/10">
                    <div className="text-[10px] font-black uppercase tracking-widest text-natural-accent">Current Price</div>
                    <div className="text-xl font-black italic text-natural-text">£{itemToCustomize.price.toFixed(2)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-8">
                  <button 
                    onClick={() => setItemToCustomize(null)}
                    className="py-4 bg-natural-bg text-natural-text rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-natural-border transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => addToCart(itemToCustomize, customizationInstructions)}
                    className="py-4 bg-natural-accent text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-xl shadow-natural-accent/20"
                  >
                    Add to Basket
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showPaymentModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-natural-dark/95 backdrop-blur-md z-[110] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-natural-card w-full max-w-sm rounded-[3rem] overflow-hidden border border-natural-border shadow-2xl p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-[0.3em] text-natural-accent mb-1 italic font-serif">Secure Gateway</div>
                  <h4 className="text-2xl font-black italic tracking-tighter uppercase">Payment</h4>
                </div>
                <div className="w-10 h-10 bg-natural-bg rounded-full flex items-center justify-center text-natural-accent">
                  <CreditCard size={20} />
                </div>
              </div>

              <form onSubmit={handleConfirmPayment} className="space-y-6">
                <div className="bg-natural-dark p-6 rounded-2xl text-white mb-8 shadow-inner border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-natural-accent opacity-10 rounded-full -m-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
                  <div className="relative z-10">
                    <div className="text-[9px] font-black uppercase tracking-[0.3em] opacity-40 mb-1">Settlement Amount</div>
                    <div className="text-3xl font-black italic tracking-tighter">£{cartTotal.toFixed(2)}</div>
                    <div className="mt-4 flex justify-between items-end">
                      <div className="text-[10px] font-medium opacity-40">Auth Token: GFD-{Math.random().toString(36).substr(2, 5).toUpperCase()}</div>
                      <Globe size={16} className="opacity-20 translate-y-1" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">Card Number</label>
                    <div className="flex items-center bg-natural-bg border border-natural-border rounded-xl px-4 py-3">
                      <CreditCard size={16} className="text-natural-text/20 mr-3" />
                      <input 
                        className="bg-transparent border-none p-0 text-sm font-bold w-full focus:ring-0 placeholder-natural-text/10"
                        placeholder="0000 0000 0000 0000"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">Expiry</label>
                      <input 
                        className="w-full bg-natural-bg border border-natural-border p-3 rounded-xl text-sm font-bold"
                        placeholder="MM/YY"
                        required
                      />
                    </div>
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-natural-card px-2 text-[8px] font-black uppercase text-natural-text/30">CVC</label>
                      <input 
                        className="w-full bg-natural-bg border border-natural-border p-3 rounded-xl text-sm font-bold"
                        placeholder="•••"
                        required
                        type="password"
                        maxLength={3}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="flex-1 py-4 bg-natural-bg text-natural-text rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-natural-border/30"
                  >
                    Cancel
                  </button>
                  <button 
                    disabled={isProcessingPayment}
                    className="flex-1 py-4 bg-natural-dark text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-natural-hover shadow-lg shadow-black/10 flex items-center justify-center gap-2"
                  >
                    {isProcessingPayment ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Verifying...
                      </>
                    ) : 'Pay Now'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
