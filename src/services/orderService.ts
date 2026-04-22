import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  updateDoc,
  setDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { Order, CartItem } from '../types';

const ORDERS_COLLECTION = 'orders';

export const subscribeToUserOrders = (callback: (orders: Order[]) => void) => {
  const user = auth.currentUser;
  if (!user) return () => {};

  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('userId', '==', user.uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Order[];
    callback(orders);
  }, (error) => {
    console.error("Error fetching user orders:", error);
    try { handleFirestoreError(error, 'list', ORDERS_COLLECTION); } catch(e) {}
  });
};

export const subscribeToAllOrders = (callback: (orders: Order[]) => void) => {
  const q = query(
    collection(db, ORDERS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const orders = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Order[];
    callback(orders);
  }, (error) => {
    console.error("Error fetching all orders:", error);
    try { handleFirestoreError(error, 'list', ORDERS_COLLECTION); } catch(e) {}
  });
};

export const updateOrderDriver = async (orderId: string, driverName: string, lat: number, lng: number) => {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  try {
    return await updateDoc(orderRef, {
      driverName,
      driverPosition: { lat, lng },
      status: 'ready', 
      estimatedTime: "15-20 min"
    });
  } catch (error) {
    handleFirestoreError(error, 'update', `${ORDERS_COLLECTION}/${orderId}`);
  }
};

export const updateOrderStatus = async (orderId: string, status: Order['status']) => {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  try {
    return await updateDoc(orderRef, { status });
  } catch (error) {
    handleFirestoreError(error, 'update', `${ORDERS_COLLECTION}/${orderId}`);
  }
};

export const placeOrder = async (items: CartItem[], total: number, comments?: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Must be signed in to place an order");

  const orderRef = doc(collection(db, ORDERS_COLLECTION));
  const orderData: any = {
    userId: user.uid,
    items,
    total,
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  if (user.email) orderData.customerEmail = user.email;
  if (user.displayName) orderData.customerName = user.displayName;
  if (comments && comments.trim() !== '') orderData.comments = comments.trim();

  try {
    await setDoc(orderRef, orderData);
    return orderRef.id;
  } catch (error) {
    handleFirestoreError(error, 'create', ORDERS_COLLECTION);
  }
};
