// Levanta api y web juntos y los baja juntos con Ctrl+C.
//
// `bun run --filter '*' dev` no lo hacía en Windows: el Ctrl+C llegaba al
// padre pero los hijos (y los `node` que lanzan por detrás, como vite) se
// quedaban vivos y la terminal no volvía. Acá se mata el árbol entero.

const root = new URL('..', import.meta.url).pathname.replace(
  /^\/([A-Za-z]:)/,
  '$1',
)

const services = [
  { name: 'api', cmd: [process.execPath, 'run', '--cwd', 'api', 'dev'] },
  { name: 'web', cmd: [process.execPath, 'run', '--cwd', 'web', 'dev'] },
]

const children = services.map((s) =>
  Bun.spawn(s.cmd, { cwd: root, stdio: ['inherit', 'inherit', 'inherit'] }),
)

function killTree(pid: number): void {
  if (process.platform === 'win32') {
    Bun.spawnSync(['taskkill', '/T', '/F', '/PID', String(pid)], {
      stdout: 'ignore',
      stderr: 'ignore',
    })
  } else {
    try {
      process.kill(pid, 'SIGTERM')
    } catch {}
  }
}

let stopping = false
function stop(code: number): never {
  if (!stopping) {
    stopping = true
    for (const c of children) killTree(c.pid)
  }
  process.exit(code)
}

for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK'] as const) {
  process.on(sig, () => stop(0))
}

// Si uno se cae, el otro no tiene sentido solo: se baja todo y se ve el error.
children.forEach((c, i) => {
  void c.exited.then((code) => {
    if (stopping) return
    console.error(`[dev] ${services[i]!.name} salió con código ${code}`)
    stop(code || 1)
  })
})
