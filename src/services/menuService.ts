import { 
  collection, 
  getDocs, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy,
  setDoc
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { MenuItem } from '../types';

const MENU_COLLECTION = 'menu_items';

export const subscribeToMenuItems = (callback: (items: MenuItem[]) => void) => {
  const q = query(
    collection(db, MENU_COLLECTION),
    orderBy('name', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({
      ...doc.data()
    })) as MenuItem[];
    callback(items);
  }, (error) => {
    console.error("Error fetching menu items:", error);
    try { handleFirestoreError(error, 'list', MENU_COLLECTION); } catch(e) {}
  });
};

export const updateMenuItem = async (item: MenuItem) => {
  const itemRef = doc(db, MENU_COLLECTION, item.id);
  try {
    return await updateDoc(itemRef, { ...item });
  } catch (error) {
    handleFirestoreError(error, 'update', `${MENU_COLLECTION}/${item.id}`);
  }
};

// Helper to seed the database if empty
export const seedMenuItems = async (items: MenuItem[]) => {
  const snapshot = await getDocs(collection(db, MENU_COLLECTION));
  if (snapshot.empty) {
    for (const item of items) {
      await setDoc(doc(db, MENU_COLLECTION, item.id), item);
    }
  }
};
