import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  doc,
  updateDoc,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Employee, TimeEntry } from '../types';

export const subscribeToEmployees = (callback: (employees: Employee[]) => void) => {
  const q = query(collection(db, 'employees'), orderBy('name'));
  return onSnapshot(q, (snapshot) => {
    const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee));
    callback(employees);
  });
};

export const subscribeToMyTimeEntries = (employeeId: string, callback: (entries: TimeEntry[]) => void) => {
  const q = query(
    collection(db, 'time_entries'), 
    where('employeeId', '==', employeeId),
    orderBy('timestamp', 'desc'),
    limit(50)
  );
  return onSnapshot(q, (snapshot) => {
    const entries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TimeEntry));
    callback(entries);
  });
};

export const subscribeToAllTimeEntries = (callback: (entries: TimeEntry[]) => void) => {
  const q = query(collection(db, 'time_entries'), orderBy('timestamp', 'desc'), limit(200));
  return onSnapshot(q, (snapshot) => {
    const entries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TimeEntry));
    callback(entries);
  });
};

export const clockIn = async (employeeId: string, note?: string) => {
  return addDoc(collection(db, 'time_entries'), {
    employeeId,
    type: 'clock_in',
    timestamp: serverTimestamp(),
    note: note || ''
  });
};

export const clockOut = async (employeeId: string, note?: string) => {
  return addDoc(collection(db, 'time_entries'), {
    employeeId,
    type: 'clock_out',
    timestamp: serverTimestamp(),
    note: note || ''
  });
};

export const addEmployee = async (employee: Omit<Employee, 'id'>) => {
  return addDoc(collection(db, 'employees'), {
    ...employee,
    joinedAt: serverTimestamp()
  });
};

export const updateEmployeeStatus = async (id: string, status: Employee['status']) => {
  const employeeRef = doc(db, 'employees', id);
  return updateDoc(employeeRef, { status });
};
