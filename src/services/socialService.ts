import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { SocialPost } from '../types';

const SOCIAL_COLLECTION = 'social_posts';

export const subscribeToSocialPosts = (callback: (posts: SocialPost[]) => void) => {
  const q = query(
    collection(db, SOCIAL_COLLECTION),
    orderBy('scheduledAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as SocialPost[];
    callback(posts);
  }, (error) => {
    console.error("Error fetching social posts:", error);
    try { handleFirestoreError(error, 'list', SOCIAL_COLLECTION); } catch(e) {}
  });
};

export const createSocialPost = async (post: Omit<SocialPost, 'id' | 'createdAt'>) => {
  try {
    const docRef = await addDoc(collection(db, SOCIAL_COLLECTION), {
      ...post,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, 'create', SOCIAL_COLLECTION);
    throw error;
  }
};

export const updateSocialPost = async (id: string, updates: Partial<SocialPost>) => {
  const postRef = doc(db, SOCIAL_COLLECTION, id);
  try {
    await updateDoc(postRef, updates);
  } catch (error) {
    handleFirestoreError(error, 'update', `${SOCIAL_COLLECTION}/${id}`);
    throw error;
  }
};

export const deleteSocialPost = async (id: string) => {
  const postRef = doc(db, SOCIAL_COLLECTION, id);
  try {
    await deleteDoc(postRef);
  } catch (error) {
    handleFirestoreError(error, 'delete', `${SOCIAL_COLLECTION}/${id}`);
    throw error;
  }
};
