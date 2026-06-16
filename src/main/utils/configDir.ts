import { app } from 'electron'
import path from 'path'
import fs from 'fs'

let configDir: string | null = null

export function getConfigDir(): string {
  if (configDir) return configDir

  const home = process.env.HOME || app.getPath('home')
  configDir = path.join(home, '.config', 'g304-manager')

  const subdirs = ['profiles', 'macros', 'logs']
  for (const sub of subdirs) {
    fs.mkdirSync(path.join(configDir, sub), { recursive: true })
  }

  return configDir
}

export function getProfilesDir(): string {
  return path.join(getConfigDir(), 'profiles')
}

export function getMacrosDir(): string {
  return path.join(getConfigDir(), 'macros')
}
