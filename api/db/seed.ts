import { db } from './connection.ts';
import { initDatabase } from './init.ts';
import type { TimeSlot } from '../../shared/types.ts';

function clearTables(): void {
  const tables = [
    'leave_requests',
    'shift_skills',
    'shifts',
    'employee_skills',
    'employees',
    'skills',
    'positions',
    'stores',
  ];
  for (const table of tables) {
    db.exec(`DELETE FROM ${table}`);
    db.exec(`DELETE FROM sqlite_sequence WHERE name = '${table}'`);
  }
}

function seedStores(): void {
  const stmt = db.prepare('INSERT INTO stores (name, address) VALUES (?, ?)');
  stmt.run('中心店', '上海市静安区南京西路1688号');
  stmt.run('浦东店', '上海市浦东新区陆家嘴环路500号');
}

function seedPositions(): void {
  const stmt = db.prepare('INSERT INTO positions (name) VALUES (?)');
  stmt.run('收银员');
  stmt.run('理货员');
  stmt.run('店长');
  stmt.run('保洁员');
}

function seedSkills(): void {
  const stmt = db.prepare('INSERT INTO skills (name) VALUES (?)');
  stmt.run('收银系统操作');
  stmt.run('商品陈列');
  stmt.run('客诉处理');
  stmt.run('库存盘点');
  stmt.run('清洁作业');
}

interface EmployeeSeed {
  name: string;
  storeId: number;
  positionId: number;
  skillIds: number[];
  availableSlots: TimeSlot[];
  weeklyHoursLimit: number;
}

function seedEmployees(): void {
  const employees: EmployeeSeed[] = [
    {
      name: '张伟',
      storeId: 1,
      positionId: 3,
      skillIds: [1, 2, 3],
      availableSlots: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' },
      ],
      weeklyHoursLimit: 40,
    },
    {
      name: '李娜',
      storeId: 1,
      positionId: 1,
      skillIds: [1, 3],
      availableSlots: [
        { dayOfWeek: 1, startTime: '08:00', endTime: '16:00' },
        { dayOfWeek: 2, startTime: '08:00', endTime: '16:00' },
        { dayOfWeek: 3, startTime: '14:00', endTime: '22:00' },
        { dayOfWeek: 4, startTime: '08:00', endTime: '16:00' },
        { dayOfWeek: 5, startTime: '14:00', endTime: '22:00' },
      ],
      weeklyHoursLimit: 40,
    },
    {
      name: '王强',
      storeId: 1,
      positionId: 2,
      skillIds: [2, 4],
      availableSlots: [
        { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' },
      ],
      weeklyHoursLimit: 40,
    },
    {
      name: '刘芳',
      storeId: 1,
      positionId: 4,
      skillIds: [5],
      availableSlots: [
        { dayOfWeek: 1, startTime: '06:00', endTime: '14:00' },
        { dayOfWeek: 2, startTime: '06:00', endTime: '14:00' },
        { dayOfWeek: 4, startTime: '06:00', endTime: '14:00' },
        { dayOfWeek: 5, startTime: '06:00', endTime: '14:00' },
        { dayOfWeek: 6, startTime: '06:00', endTime: '14:00' },
      ],
      weeklyHoursLimit: 35,
    },
    {
      name: '陈明',
      storeId: 2,
      positionId: 3,
      skillIds: [1, 2, 3, 4],
      availableSlots: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 6, startTime: '09:00', endTime: '18:00' },
      ],
      weeklyHoursLimit: 40,
    },
    {
      name: '赵丽',
      storeId: 2,
      positionId: 1,
      skillIds: [1, 2],
      availableSlots: [
        { dayOfWeek: 1, startTime: '14:00', endTime: '22:00' },
        { dayOfWeek: 2, startTime: '14:00', endTime: '22:00' },
        { dayOfWeek: 3, startTime: '08:00', endTime: '16:00' },
        { dayOfWeek: 4, startTime: '14:00', endTime: '22:00' },
        { dayOfWeek: 6, startTime: '08:00', endTime: '16:00' },
      ],
      weeklyHoursLimit: 40,
    },
    {
      name: '孙磊',
      storeId: 2,
      positionId: 2,
      skillIds: [2, 4],
      availableSlots: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 6, startTime: '09:00', endTime: '17:00' },
      ],
      weeklyHoursLimit: 40,
    },
  ];

  const insertEmployee = db.prepare(
    'INSERT INTO employees (name, store_id, position_id, available_slots, weekly_hours_limit) VALUES (?, ?, ?, ?, ?)'
  );
  const insertEmployeeSkill = db.prepare(
    'INSERT INTO employee_skills (employee_id, skill_id) VALUES (?, ?)'
  );

  const transaction = db.transaction(() => {
    for (const emp of employees) {
      const result = insertEmployee.run(
        emp.name,
        emp.storeId,
        emp.positionId,
        JSON.stringify(emp.availableSlots),
        emp.weeklyHoursLimit
      );
      const employeeId = result.lastInsertRowid as number;
      for (const skillId of emp.skillIds) {
        insertEmployeeSkill.run(employeeId, skillId);
      }
    }
  });

  transaction();
}

interface ShiftSeed {
  storeId: number;
  date: string;
  startTime: string;
  endTime: string;
  positionId: number;
  requiredSkillIds: number[];
  employeeId: number | null;
}

function seedShifts(): void {
  const shifts: ShiftSeed[] = [
    { storeId: 1, date: '2026-06-22', startTime: '08:00', endTime: '16:00', positionId: 1, requiredSkillIds: [1], employeeId: 2 },
    { storeId: 1, date: '2026-06-22', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [1, 3], employeeId: 1 },
    { storeId: 1, date: '2026-06-22', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2], employeeId: 3 },
    { storeId: 1, date: '2026-06-22', startTime: '06:00', endTime: '14:00', positionId: 4, requiredSkillIds: [5], employeeId: 4 },
    { storeId: 1, date: '2026-06-23', startTime: '08:00', endTime: '16:00', positionId: 1, requiredSkillIds: [1], employeeId: 2 },
    { storeId: 1, date: '2026-06-23', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [1, 3], employeeId: 1 },
    { storeId: 1, date: '2026-06-23', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2, 4], employeeId: 3 },
    { storeId: 1, date: '2026-06-24', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1], employeeId: 2 },
    { storeId: 1, date: '2026-06-24', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [1, 3], employeeId: 1 },
    { storeId: 1, date: '2026-06-24', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2], employeeId: 3 },
    { storeId: 1, date: '2026-06-25', startTime: '08:00', endTime: '16:00', positionId: 1, requiredSkillIds: [1], employeeId: 2 },
    { storeId: 1, date: '2026-06-25', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [3], employeeId: 1 },
    { storeId: 1, date: '2026-06-25', startTime: '06:00', endTime: '14:00', positionId: 4, requiredSkillIds: [5], employeeId: 4 },
    { storeId: 1, date: '2026-06-26', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1, 3], employeeId: 2 },
    { storeId: 1, date: '2026-06-26', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2, 4], employeeId: 3 },
    { storeId: 1, date: '2026-06-27', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2], employeeId: 3 },
    { storeId: 1, date: '2026-06-27', startTime: '06:00', endTime: '14:00', positionId: 4, requiredSkillIds: [5], employeeId: 4 },
    { storeId: 1, date: '2026-06-22', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1], employeeId: null },
    { storeId: 1, date: '2026-06-23', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1], employeeId: null },
    { storeId: 2, date: '2026-06-22', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [1, 2, 3], employeeId: 5 },
    { storeId: 2, date: '2026-06-22', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1], employeeId: 6 },
    { storeId: 2, date: '2026-06-22', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2], employeeId: 7 },
    { storeId: 2, date: '2026-06-23', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [3], employeeId: 5 },
    { storeId: 2, date: '2026-06-23', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1], employeeId: 6 },
    { storeId: 2, date: '2026-06-24', startTime: '08:00', endTime: '16:00', positionId: 1, requiredSkillIds: [1], employeeId: 6 },
    { storeId: 2, date: '2026-06-24', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2, 4], employeeId: 7 },
    { storeId: 2, date: '2026-06-25', startTime: '14:00', endTime: '22:00', positionId: 1, requiredSkillIds: [1, 2], employeeId: 6 },
    { storeId: 2, date: '2026-06-25', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2], employeeId: 7 },
    { storeId: 2, date: '2026-06-26', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [3], employeeId: 5 },
    { storeId: 2, date: '2026-06-26', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2, 4], employeeId: 7 },
    { storeId: 2, date: '2026-06-27', startTime: '09:00', endTime: '18:00', positionId: 3, requiredSkillIds: [1, 3], employeeId: 5 },
    { storeId: 2, date: '2026-06-27', startTime: '08:00', endTime: '16:00', positionId: 1, requiredSkillIds: [1], employeeId: 6 },
    { storeId: 2, date: '2026-06-27', startTime: '09:00', endTime: '17:00', positionId: 2, requiredSkillIds: [2], employeeId: 7 },
  ];

  const insertShift = db.prepare(
    'INSERT INTO shifts (store_id, date, start_time, end_time, position_id, employee_id) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertShiftSkill = db.prepare(
    'INSERT INTO shift_skills (shift_id, skill_id) VALUES (?, ?)'
  );

  const transaction = db.transaction(() => {
    for (const shift of shifts) {
      const result = insertShift.run(
        shift.storeId,
        shift.date,
        shift.startTime,
        shift.endTime,
        shift.positionId,
        shift.employeeId
      );
      const shiftId = result.lastInsertRowid as number;
      for (const skillId of shift.requiredSkillIds) {
        insertShiftSkill.run(shiftId, skillId);
      }
    }
  });

  transaction();
}

function seedLeaveRequests(): void {
  const stmt = db.prepare(
    'INSERT INTO leave_requests (employee_id, start_date, end_date, start_time, end_time, type, reason, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  stmt.run(2, '2026-06-28', '2026-06-28', '08:00', '16:00', 'annual', '家中有事需要处理', 'pending', '2026-06-20T10:30:00Z');
  stmt.run(3, '2026-06-25', '2026-06-25', '09:00', '17:00', 'sick', '身体不适需就医', 'approved', '2026-06-19T08:15:00Z');
  stmt.run(6, '2026-06-30', '2026-07-01', '08:00', '18:00', 'personal', '参加朋友婚礼', 'pending', '2026-06-21T14:20:00Z');
  stmt.run(4, '2026-06-23', '2026-06-23', '06:00', '14:00', 'sick', '感冒发烧', 'rejected', '2026-06-22T07:00:00Z');
}

export function seedDatabase(): void {
  initDatabase();
  clearTables();
  seedStores();
  seedPositions();
  seedSkills();
  seedEmployees();
  seedShifts();
  seedLeaveRequests();
}
