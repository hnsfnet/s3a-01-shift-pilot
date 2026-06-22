import type { Skill } from '../../shared/types.js';
import { skillRepository } from '../repositories/index.js';

const getAllSkills = (): Skill[] => {
  return skillRepository.getAll();
};

export default {
  getAllSkills,
};
