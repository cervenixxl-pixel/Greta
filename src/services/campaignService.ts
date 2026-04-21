import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  where,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { Campaign } from '../types';

const CAMPAIGNS_COLLECTION = 'campaigns';

export const subscribeToActiveCampaigns = (callback: (campaigns: Campaign[]) => void) => {
  const q = query(
    collection(db, CAMPAIGNS_COLLECTION),
    where('active', '==', true),
    orderBy('startDate', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const campaigns = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Campaign[];
    callback(campaigns);
  }, (error) => {
    console.error("Error fetching active campaigns:", error);
    try {
      handleFirestoreError(error, 'list', CAMPAIGNS_COLLECTION);
    } catch (e) {
      // already reported to console, but could be handled by UI
    }
  });
};

export const subscribeToAllCampaigns = (callback: (campaigns: Campaign[]) => void) => {
  const q = query(
    collection(db, CAMPAIGNS_COLLECTION),
    orderBy('startDate', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const campaigns = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Campaign[];
    callback(campaigns);
  }, (error) => {
    console.error("Error fetching all campaigns:", error);
    try {
      handleFirestoreError(error, 'list', CAMPAIGNS_COLLECTION);
    } catch (e) {
      // 
    }
  });
};

export const createCampaign = async (campaign: Omit<Campaign, 'id'>) => {
  try {
    return await addDoc(collection(db, CAMPAIGNS_COLLECTION), {
      ...campaign,
      startDate: Timestamp.fromDate(new Date(campaign.startDate)),
      endDate: Timestamp.fromDate(new Date(campaign.endDate)),
    });
  } catch (error) {
    handleFirestoreError(error, 'create', CAMPAIGNS_COLLECTION);
  }
};

export const updateCampaignStatus = async (id: string, active: boolean) => {
  const campaignRef = doc(db, CAMPAIGNS_COLLECTION, id);
  try {
    return await updateDoc(campaignRef, { active });
  } catch (error) {
    handleFirestoreError(error, 'update', `${CAMPAIGNS_COLLECTION}/${id}`);
  }
};

export const deleteCampaign = async (id: string) => {
  const campaignRef = doc(db, CAMPAIGNS_COLLECTION, id);
  try {
    return await deleteDoc(campaignRef);
  } catch (error) {
    handleFirestoreError(error, 'delete', `${CAMPAIGNS_COLLECTION}/${id}`);
  }
};
