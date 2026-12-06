import assert from 'node:assert/strict'
import fs from 'node:fs'
import { compileFunction } from 'node:vm'
import { createPinia, defineStore } from 'pinia'
import { computed, reactive, ref, watch } from 'vue'

const read = name => fs.readFileSync(new URL(name, import.meta.url), 'utf8')
const app = read('./src/App.vue')
const settings = read('./src/stores/settings.js')
const topBar = read('./src/components/TopBar.vue')
const welcome = read('./src/components/WelcomeView.vue')
const dock = read('./src/components/ScreenshotDock.vue')
const solve = read('./src/components/SolveView.vue')
const empty = read('./src/components/EmptyState.vue')
const error = read('./src/components/ErrorView.vue')

assert.ok(app.includes('vkCode: data.comboID'), 'recorded shortcut must persist the backend vkCode field')
assert.ok(app.includes('delete recordedBinding.comboID'), 'temporary comboID must not leak into saved settings')
assert.equal(app.includes('comboID: data.comboID'), false, 'event-only comboID must not be persisted')
assert.match(app, /settingsStore\.shortcuts\[action\]\s*=\s*JSON\.parse\(JSON\.stringify\(draft\)\)/, 'saved recording must update desktop runtime hint baseline')
assert.ok(app.includes('保存全部设置后将在重启后保留'))

assert.ok(settings.includes("{ action: 'toggle', label: '隐身模式'"))
assert.ok(settings.includes("{ action: 'toggle_window', label: '隐藏/显示窗口'"))
assert.match(welcome, /class="shortcuts-rows"[^>]*>\s*<div\s+v-for="group in settingsStore\.welcomeShortcutGroups"[^>]*class="shortcuts-row"/)
assert.match(welcome, /v-for="item in group\.items"[^>]*>\s*<kbd>\{\{ item\.keyName \}\}<\/kbd>\s*<span>\{\{ item\.label \}\}<\/span>/)
assert.doesNotMatch(welcome, /\bshortcut-sep\b/)
assert.equal(welcome.includes('<span>隐藏窗口</span>'), false)

for (const token of [
  'settingsStore.solveShortcut',
  'settingsStore.sendShortcut',
  'settingsStore.fastSendShortcut',
  'settingsStore.cancelSolveShortcut',
  'settingsStore.toggleShortcut',
]) {
  assert.ok(topBar.includes(token), `TopBar must use ${token}`)
}
assert.match(dock, /storeToRefs\(settingsStore\)/)
for (const token of ['solveShortcut', 'sendShortcut', 'fastSendShortcut', 'cancelSolveShortcut', 'deleteShortcut']) assert.ok(dock.includes(`{{ ${token} }}`))
assert.ok(solve.includes(':shortcut="settingsStore.solveShortcut"'))
assert.ok(solve.includes(':sendShortcut="settingsStore.sendShortcut"'))
assert.ok(solve.includes(':cancel-shortcut="settingsStore.cancelSolveShortcut"'))
assert.ok(empty.includes('{{ shortcut }}') && empty.includes('{{ sendShortcut }}'))
assert.equal(error.includes('{{ solveShortcut }}'), false)
assert.ok(error.includes('重试本题'))

assert.match(settings, /export const useSettingsStore\b[\s\S]*\}\),\s*resolveWelcomeShortcutGroups\s*=/)
assert.match(settings, /const welcomeShortcutGroups\s*=\s*computed\(/)

// Load the real store without its Vite-resolved imports and browser services.
const loadSettingsModule = compileFunction(
  settings.replace(/^import .*$/gm, '').replace('export const useSettingsStore', 'const useSettingsStore') +
    '\nreturn { useSettingsStore, resolveWelcomeShortcutGroups }',
  ['defineStore', 'reactive', 'ref', 'computed', 'watch', 'useUIStore', 'currentTheme', 'navigator', 'window'],
)

function setup(platform) {
  const { useSettingsStore, resolveWelcomeShortcutGroups } = loadSettingsModule(
    defineStore, reactive, ref, computed, watch, () => ({}), ref('light'),
    { platform, userAgent: '' }, { addEventListener() {} },
  )
  return { store: useSettingsStore(createPinia()), resolveWelcomeShortcutGroups }
}

const solveActions = ['screenshot', 'send', 'send_fast', 'cancel_solve', 'delete']
const windowActions = ['toggle', 'toggle_window', 'clickthrough']
const workflowActions = ['cycle_routing_mode', 'clear_mobile_display', 'start_next_exam']
const groupActions = groups => groups.map(({ id, items }) => ({ id, actions: items.map(item => item.action) }))
const findItem = (groups, action) => groups.flatMap(group => group.items).find(item => item.action === action)

const { store: windows, resolveWelcomeShortcutGroups } = setup('Win32')
const resolveWindows = runtime => resolveWelcomeShortcutGroups(windows.shortcutActions, runtime)
const windowsDefaults = resolveWindows()
assert.deepEqual(groupActions(windowsDefaults), [
  { id: 'solve', actions: solveActions },
  { id: 'window', actions: windowActions },
  { id: 'workflow', actions: workflowActions },
])
assert.deepEqual(findItem(windowsDefaults, 'screenshot'), { action: 'screenshot', label: '截图', keyName: 'F8' })
assert.deepEqual(windows.welcomeShortcutGroups, windowsDefaults)

const { store: mac } = setup('MacIntel')
const macDefaults = resolveWelcomeShortcutGroups(mac.shortcutActions, {}, true)
assert.deepEqual(groupActions(macDefaults), [
  { id: 'solve', actions: solveActions },
  { id: 'window', actions: windowActions },
  { id: 'workflow', actions: ['cycle_routing_mode'] },
])
assert.equal(findItem(macDefaults, 'screenshot').keyName, 'Cmd+1')
assert.deepEqual(mac.welcomeShortcutGroups, macDefaults)

const conflict = { send_fast: { keyName: 'F10' }, clickthrough: { keyName: '' } }
const reassigned = resolveWindows(conflict)
assert.equal(findItem(reassigned, 'send_fast').keyName, 'F10')
assert.equal(findItem(reassigned, 'clickthrough'), undefined)
Object.assign(windows.shortcuts, conflict)
assert.deepEqual(windows.welcomeShortcutGroups, reassigned)
windows.shortcuts.send_fast.keyName = 'F12'
assert.equal(findItem(windows.welcomeShortcutGroups, 'send_fast').keyName, 'F12')
delete windows.shortcuts.send_fast
assert.equal(findItem(windows.welcomeShortcutGroups, 'send_fast').keyName, 'Ctrl+Shift+J')

const legacy = { solve: { keyName: 'F7' } }
assert.equal(findItem(resolveWindows({ ...legacy, screenshot: { keyName: '' } }), 'screenshot'), undefined)
assert.equal(findItem(resolveWindows(legacy), 'screenshot').keyName, 'F7')
assert.equal(findItem(resolveWindows({ solve: { keyName: '   ' } }), 'screenshot'), undefined)
assert.equal(findItem(resolveWindows({ ...legacy, screenshot: { keyName: ' F6 ' } }), 'screenshot').keyName, 'F6')
assert.equal(findItem(resolveWindows(Object.create({ screenshot: { keyName: 'F6' } })), 'screenshot').keyName, 'F8')

const unboundSolve = Object.fromEntries(solveActions.map(action => [action, { keyName: '' }]))
assert.deepEqual(groupActions(resolveWindows(unboundSolve)), [
  { id: 'window', actions: windowActions },
  { id: 'workflow', actions: workflowActions },
])

console.log('Shortcut hint sync regression tests passed')
