import db from '../db/connection.js';
import type { Skill } from '../../shared/types.js';

const getAll = (): Skill[] => {
  const stmt = db.prepare('SELECT id, name FROM skills');
  return stmt.all() as Skill[];
};

export default {
  getAll,
};
