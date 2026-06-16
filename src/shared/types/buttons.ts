export enum ButtonId {
  Left = 'left',
  Right = 'right',
  Middle = 'middle',
  SideForward = 'side_forward',
  SideBack = 'side_back',
  DpiCycle = 'dpi_cycle',
}

export const BUTTON_LABELS: Record<ButtonId, string> = {
  [ButtonId.Left]: 'Left Click',
  [ButtonId.Right]: 'Right Click',
  [ButtonId.Middle]: 'Middle Click',
  [ButtonId.SideForward]: 'Side Forward',
  [ButtonId.SideBack]: 'Side Back',
  [ButtonId.DpiCycle]: 'DPI Button',
}

export enum ActionType {
  Default = 'default',
  Keystroke = 'keystroke',
  MediaControl = 'media_control',
  Macro = 'macro',
  ShellCommand = 'shell_command',
  LaunchApp = 'launch_app',
  Disable = 'disable',
  DpiShift = 'dpi_shift',
  DpiCycle = 'dpi_cycle',
  ProfileCycle = 'profile_cycle',
}

export interface KeystrokeAction {
  type: ActionType.Keystroke
  key: string
  modifiers: string[]
  hidKeyCode: number
}

export interface MediaControlAction {
  type: ActionType.MediaControl
  control: 'play_pause' | 'next' | 'prev' | 'volume_up' | 'volume_down' | 'mute'
}

export interface MacroAction {
  type: ActionType.Macro
  macroId: string
}

export interface ShellCommandAction {
  type: ActionType.ShellCommand
  command: string
}

export interface LaunchAppAction {
  type: ActionType.LaunchApp
  appPath: string
  appName: string
}

export interface DefaultAction {
  type: ActionType.Default
}

export interface DisableAction {
  type: ActionType.Disable
}

export interface DpiShiftAction {
  type: ActionType.DpiShift
  dpi: number
}

export interface DpiCycleAction {
  type: ActionType.DpiCycle
}

export interface ProfileCycleAction {
  type: ActionType.ProfileCycle
}

export type ButtonAction =
  | DefaultAction
  | DisableAction
  | KeystrokeAction
  | MediaControlAction
  | MacroAction
  | ShellCommandAction
  | LaunchAppAction
  | DpiShiftAction
  | DpiCycleAction
  | ProfileCycleAction

export type ButtonAssignments = Partial<Record<ButtonId, ButtonAction>>

export interface ButtonInfo {
  id: ButtonId
  hardwareIndex: number
  controlId: number
  taskId: number
  defaultAction: ButtonAction
  currentAction: ButtonAction
  reportableActions: number
}
