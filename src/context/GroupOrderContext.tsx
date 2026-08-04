import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import {
  getFirestore,
  doc,
  onSnapshot,
  DocumentSnapshot,
} from '@react-native-firebase/firestore';
import {
  GroupOrder,
  GroupOrderItem,
  updateMemberItems,
} from '../services/groupOrderService';

interface GroupOrderContextType {
  activeGroup: GroupOrder | null;
  setActiveGroupId: (id: string | null) => void;
  updateMyItems: (userId: string, items: GroupOrderItem[]) => Promise<void>;
  clearGroup: () => void;
}

const GroupOrderContext = createContext<GroupOrderContextType>({
  activeGroup: null,
  setActiveGroupId: () => {},
  updateMyItems: async () => {},
  clearGroup: () => {},
});

const db = getFirestore();

export const GroupOrderProvider = ({children}: {children: ReactNode}) => {
  const [activeGroupId, setActiveGroupIdState] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<GroupOrder | null>(null);

  useEffect(() => {
    if (!activeGroupId) {
      setActiveGroup(null);
      return;
    }

    const docRef = doc(db, 'groupOrders', activeGroupId);
    const unsub = onSnapshot(docRef, (snap: DocumentSnapshot) => {
      if (snap.exists()) {
        setActiveGroup({id: snap.id, ...snap.data()} as GroupOrder);
      }
    });

    return unsub;
  }, [activeGroupId]);

  const setActiveGroupId = (id: string | null) => {
    setActiveGroupIdState(id);
  };

  const clearGroup = () => {
    setActiveGroupIdState(null);
    setActiveGroup(null);
  };

  const updateMyItems = async (userId: string, items: GroupOrderItem[]) => {
    if (!activeGroupId) return;
    await updateMemberItems(activeGroupId, userId, items);
  };

  return (
    <GroupOrderContext.Provider
      value={{activeGroup, setActiveGroupId, updateMyItems, clearGroup}}>
      {children}
    </GroupOrderContext.Provider>
  );
};

export const useGroupOrder = () => useContext(GroupOrderContext);
