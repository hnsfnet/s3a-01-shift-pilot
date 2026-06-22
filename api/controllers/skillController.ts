import type { Request, Response, NextFunction } from 'express'
import { skillRepository } from '../repositories/index.js'

export const listSkills = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const skills = skillRepository.getAll()
    res.json({ data: skills })
  } catch (error) {
    next(error)
  }
}
