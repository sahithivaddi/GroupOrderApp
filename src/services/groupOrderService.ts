import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  query,
  where,
  arrayUnion,
} from '@react-native-firebase/firestore';

const db = getFirestore();

export interface GroupOrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  emoji: string;
}

export interface GroupMember {
  email: string;
  items: GroupOrderItem[];
}

export interface GroupOrder {
  id: string;
  hostId: string;
  hostEmail: string;
  status: 'open' | 'checkedOut';
  createdAt: number;
  invitedEmails: string[];
  members: Record<string, GroupMember>;
}

export const createGroupOrder = async (
  hostId: string,
  hostEmail: string,
): Promise<string> => {
  const colRef = collection(db, 'groupOrders');
  const docRef = doc(colRef);
  const email = hostEmail.toLowerCase().trim();
  await setDoc(docRef, {
    hostId,
    hostEmail: email,
    status: 'open',
    createdAt: Date.now(),
    invitedEmails: [],
    members: {
      [hostId]: {email, items: []},
    },
  });
  return docRef.id;
};

export const inviteToGroup = async (
  groupId: string,
  email: string,
): Promise<void> => {
  const docRef = doc(db, 'groupOrders', groupId);
  await updateDoc(docRef, {
    invitedEmails: arrayUnion(email.toLowerCase().trim()),
  });
};

export const joinGroupOrder = async (
  groupId: string,
  userId: string,
  email: string,
): Promise<void> => {
  const docRef = doc(db, 'groupOrders', groupId);
  await updateDoc(docRef, {
    [`members.${userId}`]: {email: email.toLowerCase().trim(), items: []},
  });
};

export const updateMemberItems = async (
  groupId: string,
  userId: string,
  items: GroupOrderItem[],
): Promise<void> => {
  const docRef = doc(db, 'groupOrders', groupId);
  await updateDoc(docRef, {
    [`members.${userId}.items`]: items,
  });
};

export const checkoutGroupOrder = async (groupId: string): Promise<void> => {
  const docRef = doc(db, 'groupOrders', groupId);
  await updateDoc(docRef, {status: 'checkedOut'});
};

export const getPendingInvites = async (
  userEmail: string,
): Promise<GroupOrder[]> => {
  const colRef = collection(db, 'groupOrders');
  const q = query(
    colRef,
    where('invitedEmails', 'array-contains', userEmail.toLowerCase().trim()),
    where('status', '==', 'open'),
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({id: d.id, ...d.data()} as GroupOrder));
};

export const getActiveGroupsForUser = async (
  userId: string,
  userEmail: string,
): Promise<GroupOrder[]> => {
  const colRef = collection(db, 'groupOrders');

  // Groups where user is host
  const hostQ = query(
    colRef,
    where('hostId', '==', userId),
    where('status', '==', 'open'),
  );

  // Groups where user was invited (covers already-joined members too)
  const memberQ = query(
    colRef,
    where('invitedEmails', 'array-contains', userEmail.toLowerCase().trim()),
    where('status', '==', 'open'),
  );

  const [hostSnap, memberSnap] = await Promise.all([
    getDocs(hostQ),
    getDocs(memberQ),
  ]);

  const seen = new Set<string>();
  const results: GroupOrder[] = [];

  for (const d of [...hostSnap.docs, ...memberSnap.docs]) {
    if (!seen.has(d.id)) {
      seen.add(d.id);
      const group = {id: d.id, ...d.data()} as GroupOrder;
      // Only include if user is already a member (joined)
      if (group.members[userId]) {
        results.push(group);
      }
    }
  }

  return results;
};
