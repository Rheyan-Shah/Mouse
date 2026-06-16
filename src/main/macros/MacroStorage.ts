import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { getMacrosDir } from '../utils/configDir'
import type { MacroDefinition } from '../../shared/types/macro'
import logger from '../utils/logger'

export class MacroStorage {
  private dir(): string {
    return getMacrosDir()
  }

  private filePath(id: string): string {
    return path.join(this.dir(), `${id}.json`)
  }

  list(): MacroDefinition[] {
    const dir = this.dir()
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    return files.map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), 'utf8')
      return JSON.parse(raw) as MacroDefinition
    })
  }

  get(id: string): MacroDefinition | null {
    const fp = this.filePath(id)
    if (!fs.existsSync(fp)) return null
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as MacroDefinition
  }

  save(macro: MacroDefinition): void {
    if (!macro.id) macro.id = uuidv4()
    const now = new Date().toISOString()
    if (!macro.createdAt) macro.createdAt = now
    macro.updatedAt = now
    fs.writeFileSync(this.filePath(macro.id), JSON.stringify(macro, null, 2), 'utf8')
    logger.info(`Macro saved: ${macro.name} (${macro.id})`)
  }

  delete(id: string): void {
    const fp = this.filePath(id)
    if (fs.existsSync(fp)) {
      fs.unlinkSync(fp)
      logger.info(`Macro deleted: ${id}`)
    }
  }
}

export const macroStorage = new MacroStorage()
