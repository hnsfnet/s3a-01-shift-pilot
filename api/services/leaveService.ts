import type { LeaveRequest } from '../../shared/types.js';
import { leaveRepository } from '../repositories/index.js';

interface LeaveCreateInput {
  employeeId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  type: 'annual' | 'sick' | 'personal';
  reason: string;
}

const getLeavesByStore = (storeId: number): LeaveRequest[] => {
  return leaveRepository.getByStoreId(storeId);
};

const createLeave = (input: LeaveCreateInput): LeaveRequest => {
  return leaveRepository.create(input);
};

const approveLeave = (id: number): LeaveRequest | undefined => {
  return leaveRepository.updateStatus(id, 'approved');
};

const rejectLeave = (id: number): LeaveRequest | undefined => {
  return leaveRepository.updateStatus(id, 'rejected');
};

export default {
  getLeavesByStore,
  createLeave,
  approveLeave,
  rejectLeave,
};
