import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Customer } from '../types';

export const subscribeToCustomers = (callback: (customers: Customer[]) => void) => {
  const q = query(collection(db, 'customers'), orderBy('joinedAt', 'desc'), limit(100));
  return onSnapshot(q, (snapshot) => {
    const customers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
    callback(customers);
  });
};
