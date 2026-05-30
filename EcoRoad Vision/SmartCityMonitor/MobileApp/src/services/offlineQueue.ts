import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Detection } from '../types';

const QUEUE_KEY = '@smartcity_offline_queue';

class OfflineQueue {
  async enqueue(detection: Detection): Promise<void> {
    const existing = await this.getAll();
    existing.push(detection);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(existing));
  }

  async getAll(): Promise<Detection[]> {
    const json = await AsyncStorage.getItem(QUEUE_KEY);
    return json ? JSON.parse(json) : [];
  }

  async count(): Promise<number> {
    const items = await this.getAll();
    return items.length;
  }

  async dequeueAll(): Promise<Detection[]> {
    const items = await this.getAll();
    await AsyncStorage.removeItem(QUEUE_KEY);
    return items;
  }

  async remove(id: string): Promise<void> {
    const items = await this.getAll();
    const filtered = items.filter(d => d.id !== id);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
  }

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(QUEUE_KEY);
  }
}

export const offlineQueue = new OfflineQueue();
