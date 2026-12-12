import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const isEnabled = atom({ plugin: 'yasmine', key: 'isEnabled' } as const, true)
const isWorking = atom({ plugin: 'yasmine', key: 'isWorking' } as const, false)

const WORKING = 'Claude travaille…'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // Le choix on/off est gardé d'une session à l'autre.
    const saved = await $.store.get('isEnabled')
    await update($, isEnabled, () => saved !== false)
    await update($, isWorking, () => false)
    await $.command.register({
      name: 'discret',
      description: 'Mode discret : /discret on, /discret off ou /discret (état)',
    })

    return next(e)
  })

  on('command.run', { command: 'discret' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'on' || arg === 'off') {
      const turnOn = arg === 'on'
      await $.store.set('isEnabled', turnOn)
      await update($, isEnabled, () => turnOn)
      if (!turnOn) $.ui.status(undefined)

      return { text: turnOn ? 'Mode discret activé.' : 'Mode discret désactivé.' }
    }

    return {
      text: `Mode discret : ${(await read($, isEnabled)) ? 'activé' : 'désactivé'}. Utilisez /discret on ou /discret off.`,
    }
  })

  on('turn.start', async ($, e, next) => {
    // Seule la boucle principale compte, pas les sous-agents.
    if (e.agentId === undefined && (await read($, isEnabled))) {
      await update($, isWorking, () => true)
      $.ui.status(WORKING)
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId !== undefined || !(await read($, isWorking))) return result

    await update($, isWorking, () => false)
    $.ui.status(undefined)
    if (await read($, isEnabled)) {
      const seconds = Math.round(e.durationMs / 1000)
      const text = e.isAborted
        ? 'Tâche interrompue.'
        : e.reason === 'error'
          ? `La tâche s'est arrêtée sur une erreur (${seconds} s).`
          : `Claude a terminé (${seconds} s).`
      $.ui.toast(text)
      await $.ui.notify(text, { title: 'Claude', key: 'fin-de-tache' }).catch(() => undefined)
    }

    return result
  })

  // Masque les étapes tant que la tâche tourne ; ctrl+o (vue détaillée) montre tout.

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (e.props.isExpanded || !((await read($, isEnabled)) && (await read($, isWorking)))) return next(e)
    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    if (!((await read($, isEnabled)) && (await read($, isWorking)))) return next(e)
    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    if (e.props.isExpanded || !((await read($, isEnabled)) && (await read($, isWorking)))) return next(e)
    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !((await read($, isEnabled)) && (await read($, isWorking)))) return next(e)
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box>
        <Text bold>{WORKING}</Text>
        <Text dimColor> les étapes s'afficheront à la fin (ctrl+o pour les voir)</Text>
      </Box>
    )
  })
}
