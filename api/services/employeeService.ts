import type { Employee } from '../../shared/types.js';
import { employeeRepository } from '../repositories/index.js';

const getEmployeesByStoreId = (storeId: number): Employee[] => {
  return employeeRepository.getByStoreId(storeId);
};

const getEmployeeById = (id: number): Employee | undefined => {
  return employeeRepository.getById(id);
};

export default {
  getEmployeesByStoreId,
  getEmployeeById,
};
