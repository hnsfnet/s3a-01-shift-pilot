import type { Position } from '../../shared/types.js';
import { positionRepository } from '../repositories/index.js';

const getAllPositions = (): Position[] => {
  return positionRepository.getAll();
};

export default {
  getAllPositions,
};
