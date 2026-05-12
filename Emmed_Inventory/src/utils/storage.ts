import localforage from 'localforage';
import type { ConsignmentItem } from '../types/consignment';
import { loadInitialData } from './dataLoader';

const LOCATIONS_KEY = 'locations';

export const initConsignmentData = async () => {
  const stored = await localforage.getItem<ConsignmentItem[]>('consignments');
  if (!stored || stored.length === 0) {
    const initialData = await loadInitialData();
    await saveConsignments(initialData);
  }
};

export const saveConsignments = async (items: ConsignmentItem[]) => {
  await localforage.setItem('consignments', items);
};

export const loadConsignments = async (): Promise<ConsignmentItem[]> => {
  return (await localforage.getItem('consignments')) || [];
};

export const saveLocations = async (locations: string[]) => {
  await localforage.setItem<string[]>(LOCATIONS_KEY, locations);
};

export const loadLocations = async (): Promise<string[]> => {
  return (await localforage.getItem<string[]>(LOCATIONS_KEY)) || [];
};

export const getLocations = async (): Promise<string[]> => {
  const consignments = await loadConsignments();
  const builtIn = Array.from(new Set(consignments.map(item => item.location)));
  const saved = await loadLocations();

  // Combine and deduplicate
  const combined = Array.from(new Set([...builtIn, ...saved]));
  return combined;
};

export const getConsignmentNames = async (): Promise<string[]> => {
  const consignments = await loadConsignments();
  return Array.from(new Set(consignments.map(item => item.consignment)));
};

export const clearAllConsignments = async () => {
  await localforage.removeItem('consignments');
};