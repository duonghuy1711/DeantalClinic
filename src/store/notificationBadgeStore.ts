import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notificationApi from '../api/notificationApi';

type Listener = () => void;

interface StoreState {
  count: number;
  readIds: Set<number>;
  initialized: boolean;
  currentScope: string | null;
}

let state: StoreState = {
  count: 0,
  readIds: new Set<number>(),
  initialized: false,
  currentScope: null,
};

const listeners = new Set<Listener>();

const notify = () => {
  listeners.forEach(listener => listener());
};

const subscribe = (listener: Listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

const setState = (partial: Partial<StoreState>, shouldNotify = false) => {
  state = { ...state, ...partial };
  if (shouldNotify) {
    notify();
  }
};

const getUserScope = async () => {
  const userId = (await AsyncStorage.getItem('@user_id')) || 'anonymous';
  return userId;
};

const getReadKey = async () => {
  const scope = await getUserScope();
  return {
    key: `@notification_read_${scope}`,
    scope,
  };
};

const ensureReadIdsLoaded = async () => {
  const { key, scope } = await getReadKey();
  if (state.initialized && state.currentScope === scope) {
    return;
  }
  try {
    const json = await AsyncStorage.getItem(key);
    const ids: number[] = json ? JSON.parse(json) : [];
    setState({
      readIds: new Set(ids),
      initialized: true,
      currentScope: scope,
    });
  } catch (error) {
    console.log('Error loading read notification ids:', error);
    setState({
      readIds: new Set(),
      initialized: true,
      currentScope: scope,
    });
  }
};

const persistReadIds = async () => {
  try {
    const { key } = await getReadKey();
    await AsyncStorage.setItem(key, JSON.stringify(Array.from(state.readIds)));
  } catch (error) {
    console.log('Error saving read notification ids:', error);
  }
};

const setCount = (value: number) => {
  const normalized = Math.max(0, value);
  if (normalized !== state.count) {
    setState({ count: normalized }, true);
  }
};

const decrement = () => {
  if (state.count > 0) {
    setState({ count: state.count - 1 }, true);
  }
};

const reset = () => {
  setState(
    {
      count: 0,
      readIds: new Set<number>(),
      initialized: false,
      currentScope: null,
    },
    true,
  );
};

export const useNotificationBadgeStore = () => {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return {
    count: snapshot.count,
    setCount,
    refresh: async () => {
      try {
        await ensureReadIdsLoaded();
        const response = await notificationApi.getAllByCurrentUser();
        if (response?.data?.success && Array.isArray(response.data.data)) {
          const total = response.data.data.length;
          const readCount = response.data.data.reduce(
            (acc, item) => (state.readIds.has(item.id) ? acc + 1 : acc),
            0
          );
          setCount(Math.max(0, total - readCount));
        }
      } catch (error) {
        console.log('Failed to refresh notification badge:', error);
      }
    },
    markRead: async (notificationId: number) => {
      await ensureReadIdsLoaded();
      if (!state.readIds.has(notificationId)) {
        const nextReadIds = new Set(state.readIds);
        nextReadIds.add(notificationId);
        setState({ readIds: nextReadIds });
        await persistReadIds();
        decrement();
      }
    },
    getReadIds: async () => {
      await ensureReadIdsLoaded();
      return new Set(state.readIds);
    },
  };
};

