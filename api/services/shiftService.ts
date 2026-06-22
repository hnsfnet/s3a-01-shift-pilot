import type { Shift, ValidationWarning } from '../../shared/types.js';
import { shiftRepository } from '../repositories/index.js';
import { validateShift, type ShiftData } from '../rules/shiftValidationRules.js';

interface ShiftCreateInput {
  storeId: number;
  date: string;
  startTime: string;
  endTime: string;
  positionId: number;
  requiredSkillIds: number[];
  employeeId: number | null;
}

interface ShiftUpdateInput {
  date?: string;
  startTime?: string;
  endTime?: string;
  positionId?: number;
  requiredSkillIds?: number[];
  employeeId?: number | null;
}

const getShiftsByStoreAndWeek = (storeId: number, weekStart: string): Shift[] => {
  return shiftRepository.getByStoreIdAndWeek(storeId, weekStart);
};

const getShiftById = (id: number): Shift | undefined => {
  return shiftRepository.getById(id);
};

const createShift = (input: ShiftCreateInput): Shift => {
  return shiftRepository.create(input);
};

const updateShift = (id: number, input: ShiftUpdateInput): Shift | undefined => {
  return shiftRepository.update(id, input);
};

const deleteShift = (id: number): boolean => {
  return shiftRepository.delete(id);
};

const validateShiftService = async (
  shiftData: ShiftData,
  excludeShiftId?: number,
): Promise<ValidationWarning[]> => {
  return validateShift(shiftData, excludeShiftId);
};

export default {
  getShiftsByStoreAndWeek,
  getShiftById,
  createShift,
  updateShift,
  deleteShift,
  validateShift: validateShiftService,
};
