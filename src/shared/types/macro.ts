export enum MacroEventType {
  KeyDown = 'key_down',
  KeyUp = 'key_up',
  MouseButtonDown = 'mouse_button_down',
  MouseButtonUp = 'mouse_button_up',
  MouseMove = 'mouse_move',
  MouseScroll = 'mouse_scroll',
  Delay = 'delay',
}

export interface KeyEvent {
  type: MacroEventType.KeyDown | MacroEventType.KeyUp
  key: string
  hidKeyCode: number
  modifiers: string[]
  delayMs: number
}

export interface MouseButtonEvent {
  type: MacroEventType.MouseButtonDown | MacroEventType.MouseButtonUp
  button: number
  delayMs: number
}

export interface MouseMoveEvent {
  type: MacroEventType.MouseMove
  x: number
  y: number
  relative: boolean
  delayMs: number
}

export interface MouseScrollEvent {
  type: MacroEventType.MouseScroll
  deltaX: number
  deltaY: number
  delayMs: number
}

export interface DelayEvent {
  type: MacroEventType.Delay
  delayMs: number
}

export type MacroEvent =
  | KeyEvent
  | MouseButtonEvent
  | MouseMoveEvent
  | MouseScrollEvent
  | DelayEvent

export enum MacroRepeatMode {
  Once = 'once',
  Times = 'times',
  WhileHeld = 'while_held',
  Toggle = 'toggle',
}

export interface MacroDefinition {
  id: string
  name: string
  events: MacroEvent[]
  repeatMode: MacroRepeatMode
  repeatCount: number
  createdAt: string
  updatedAt: string
}
