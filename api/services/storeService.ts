import type { Store } from '../../shared/types.js';
import { storeRepository } from '../repositories/index.js';

const getAllStores = (): Store[] => {
  return storeRepository.getAll();
};

const getStoreById = (id: number): Store | undefined => {
  return storeRepository.getById(id);
};

export default {
  getAllStores,
  getStoreById,
};
