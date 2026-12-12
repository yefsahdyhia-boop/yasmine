import { expect, test } from 'claude-code/testing'

const ROW = {
  plugin: 'yasmine',
  component: 'ToolUse',
  requestId: 't1',
  props: { tool_use_id: 't1', tool: 'Bash', input: { command: 'ls' }, isRunning: true, isErrored: false, isInterrupted: false },
} as const

test('les étapes sont masquées pendant la tâche, puis réapparaissent', async ($, on) => {
  on('command.register', () => ({ value: { command: 'discret' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('store.get', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.notify', () => ({ value: { isSent: true, channel: 'client' } }))
  on('turn.complete', () => ({ text: '' }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>ligne du moteur</Text>
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.turn.start({ text: 'fais un truc', turnId: 'x' })

  let ui = await $.ui.mount({ ...ROW, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /moteur/ })).toBe(undefined)
  await ui.unmount()

  const band = await $.ui.mount({ plugin: 'yasmine', component: 'AbovePrompt', surface: 'desktop', props: { hasSurvey: false, bodyColumns: 60 } } as never)
  expect((await band.find({ type: 'Text', text: /travaille/ }))?.text).toBe('Claude travaille…')
  await band.unmount()

  await $.turn.complete({ answer: 'ok', durationMs: 5000, isAborted: false, turnId: 'x', reason: 'answer' })
  ui = await $.ui.mount({ ...ROW, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /moteur/ }))?.text).toBe('ligne du moteur')
  await ui.unmount()
})
