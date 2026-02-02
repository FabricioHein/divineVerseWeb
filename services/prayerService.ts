import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    query,
    orderBy,
    where,
    increment,
    serverTimestamp,
    limit
} from 'firebase/firestore';
import { db } from './firebase';
import { PrayerRequest, PrayerCategory } from '../types';

const COLLECTION = 'prayers';

export const prayerService = {
    // Create
    addPrayer: async (prayer: Omit<PrayerRequest, 'id' | 'createdAt' | 'prayerCount' | 'reactions'>) => {
        try {
            const docRef = await addDoc(collection(db, COLLECTION), {
                ...prayer,
                prayerCount: 0,
                reactions: { amen: 0, love: 0, support: 0 },
                createdAt: serverTimestamp() // Use server timestamp
            });
            return docRef.id;
        } catch (error) {
            console.error("Error adding prayer: ", error);
            throw error;
        }
    },

    // Read (All public, filtered by category optional)
    getPrayers: async (category?: PrayerCategory | 'All') => {
        try {
            let q = query(
                collection(db, COLLECTION),
                orderBy('createdAt', 'desc'),
                limit(50)
            );

            if (category && category !== 'All') {
                q = query(
                    collection(db, COLLECTION),
                    where('category', '==', category),
                    orderBy('createdAt', 'desc'),
                    limit(50)
                );
            }

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate?.()?.toISOString()
                    || (typeof doc.data().createdAt === 'string' ? doc.data().createdAt : new Date().toISOString())
            })) as PrayerRequest[];
        } catch (error) {
            console.error("Error fetching prayers: ", error);
            return [];
        }
    },

    // Update
    updatePrayer: async (id: string, content: string, category: PrayerCategory, colorTheme: string, isAnonymous: boolean) => {
        try {
            const prayerRef = doc(db, COLLECTION, id);
            await updateDoc(prayerRef, {
                content,
                category,
                colorTheme,
                isAnonymous
            });
        } catch (error) {
            console.error("Error updating prayer: ", error);
            throw error;
        }
    },

    // Delete
    deletePrayer: async (id: string) => {
        try {
            await deleteDoc(doc(db, COLLECTION, id));
        } catch (error) {
            console.error("Error deleting prayer: ", error);
            throw error;
        }
    },

    // Interact (Pray)
    incrementPrayerCount: async (id: string) => {
        try {
            const prayerRef = doc(db, COLLECTION, id);
            await updateDoc(prayerRef, {
                prayerCount: increment(1)
            });
        } catch (error) {
            console.error("Error incrementing prayer count: ", error);
        }
    }
};
