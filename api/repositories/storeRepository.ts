import db from '../db/connection.js';
import type { Store } from '../../shared/types.js';

const getAll = (): Store[] => {
  const stmt = db.prepare('SELECT id, name, address FROM stores');
  return stmt.all() as Store[];
};

const getById = (id: number): Store | undefined => {
  const stmt = db.prepare('SELECT id, name, address FROM stores WHERE id = ?');
  return stmt.get(id) as Store | undefined;
};

export default {
  getAll,
  getById,
};
