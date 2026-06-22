import db from '../db/connection.js';
import type { Position } from '../../shared/types.js';

const getAll = (): Position[] => {
  const stmt = db.prepare('SELECT id, name FROM positions');
  return stmt.all() as Position[];
};

export default {
  getAll,
};
