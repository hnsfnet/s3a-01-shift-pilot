import db from '../db/connection.js';
import type { LeaveRequest } from '../../shared/types.js';

interface LeaveRequestRow {
  id: number;
  employee_id: number;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  type: 'annual' | 'sick' | 'personal';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface LeaveRequestCreateInput {
  employeeId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  type: 'annual' | 'sick' | 'personal';
  reason: string;
}

const mapRow = (row: LeaveRequestRow): LeaveRequest => ({
  id: row.id,
  employeeId: row.employee_id,
  startDate: row.start_date,
  endDate: row.end_date,
  startTime: row.start_time,
  endTime: row.end_time,
  type: row.type,
  reason: row.reason,
  status: row.status,
  createdAt: row.created_at,
});

const getByStoreId = (storeId: number): LeaveRequest[] => {
  const stmt = db.prepare(`
    SELECT lr.id, lr.employee_id, lr.start_date, lr.end_date, lr.start_time, lr.end_time, lr.type, lr.reason, lr.status, lr.created_at
    FROM leave_requests lr
    INNER JOIN employees e ON lr.employee_id = e.id
    WHERE e.store_id = ?
    ORDER BY lr.created_at DESC
  `);
  const rows = stmt.all(storeId) as LeaveRequestRow[];
  return rows.map(mapRow);
};

const getById = (id: number): LeaveRequest | undefined => {
  const stmt = db.prepare(
    'SELECT id, employee_id, start_date, end_date, start_time, end_time, type, reason, status, created_at FROM leave_requests WHERE id = ?',
  );
  const row = stmt.get(id) as LeaveRequestRow | undefined;
  return row ? mapRow(row) : undefined;
};

const create = (input: LeaveRequestCreateInput): LeaveRequest => {
  const createdAt = new Date().toISOString();
  const stmt = db.prepare(
    'INSERT INTO leave_requests (employee_id, start_date, end_date, start_time, end_time, type, reason, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  );
  const result = stmt.run(
    input.employeeId,
    input.startDate,
    input.endDate,
    input.startTime,
    input.endTime,
    input.type,
    input.reason,
    'pending',
    createdAt,
  );
  const id = result.lastInsertRowid as number;
  const created = getById(id);
  if (!created) {
    throw new Error('Failed to create leave request');
  }
  return created;
};

const updateStatus = (id: number, status: 'approved' | 'rejected'): LeaveRequest | undefined => {
  const stmt = db.prepare('UPDATE leave_requests SET status = ? WHERE id = ?');
  const result = stmt.run(status, id);
  if (result.changes === 0) return undefined;
  return getById(id);
};

const getApprovedByEmployeeAndDateRange = (
  employeeId: number,
  startDate: string,
  endDate: string,
): LeaveRequest[] => {
  const stmt = db.prepare(
    'SELECT id, employee_id, start_date, end_date, start_time, end_time, type, reason, status, created_at FROM leave_requests WHERE employee_id = ? AND status = ? AND start_date <= ? AND end_date >= ? ORDER BY start_date',
  );
  const rows = stmt.all(employeeId, 'approved', endDate, startDate) as LeaveRequestRow[];
  return rows.map(mapRow);
};

export default {
  getByStoreId,
  getById,
  create,
  updateStatus,
  getApprovedByEmployeeAndDateRange,
};
