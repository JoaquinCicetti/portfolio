import { useState } from 'react'
import { api } from '../api.ts'
import { AdminRow } from './AdminRow.tsx'
import { DeployLog } from './DeployLog.tsx'
import { useAdminProjects } from './useAdminProjects.ts'

interface ActiveDeploy {
  projectName: string
  uuid: string
}

export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const admin = useAdminProjects(onLogout)
  const [activeDeploy, setActiveDeploy] = useState<ActiveDeploy | null>(null)

  function toggle(id: string, enabled: boolean) {
    void admin.run(id, () => api.setEnabled(id, enabled))
  }

  function deploy(id: string, projectName: string) {
    void admin.run(id, async () => {
      const { deployment } = await api.deploy(id)
      setActiveDeploy({ projectName, uuid: deployment })
    })
  }

  async function logout() {
    await api.logout().catch(() => undefined)
    onLogout()
  }

  return (
    <>
      {admin.mockCoolify && (
        <p className="mb-6 rounded-md border border-warn/40 bg-warn/10 px-4 py-2 font-mono text-xs text-warn">
          Mock Coolify: set COOLIFY_URL and COOLIFY_TOKEN to drive the real VM.
        </p>
      )}
      {admin.error && <p className="mb-4 text-sm text-warn">{admin.error}</p>}

      <ul className="divide-y divide-line rounded-lg border border-line bg-panel/40">
        {admin.projects.map((project) => (
          <AdminRow
            key={project.id}
            project={project}
            busy={admin.busyId === project.id}
            onToggle={(enabled) => toggle(project.id, enabled)}
            onDeploy={() => deploy(project.id, project.name)}
          />
        ))}
      </ul>

      {activeDeploy && (
        <DeployLog
          key={activeDeploy.uuid}
          title={activeDeploy.projectName}
          uuid={activeDeploy.uuid}
          onClose={() => setActiveDeploy(null)}
          onFinished={admin.refresh}
        />
      )}

      <button
        onClick={logout}
        className="mt-10 font-mono text-xs text-ink-muted hover:text-ink"
      >
        log out
      </button>
    </>
  )
}
