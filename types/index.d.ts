export type Flag = boolean

declare module 'claude-code' {
  interface PluginState {
    'yasmine': { isEnabled: Flag; isWorking: Flag }
  }
}
