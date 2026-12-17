import { compareVersions } from '@/lib/compareVersions'
import type {
    InstalledApp,
    ReleaseIndex,
    ToolRelease,
    ToolRow,
    ToolStatus,
} from '@/types'

const statusFor = (
    tool: ToolRelease,
    installed: InstalledApp | undefined,
    appsUnavailable: boolean
): ToolStatus => {
    if (appsUnavailable) {
        return 'unknown'
    }
    if (tool.version === null) {
        return 'no-release'
    }
    if (installed === undefined) {
        return 'not-installed'
    }
    const installedIsOlder =
        compareVersions(installed.version, tool.version) < 0
    return installedIsOlder ? 'update-available' : 'up-to-date'
}

const repoName = (repo: string): string => repo.split('/')[1] ?? repo

/**
 * Finds the installed app for a tool. The app key is the repo name and never
 * changes (reference-tool-conventions, NAMING.md), so it is tried first. Older
 * releases may have another key; for those, fall back to a case-insensitive
 * match on the display name.
 */
const findInstalled = (
    tool: ToolRelease,
    installedApps: InstalledApp[]
): InstalledApp | undefined => {
    const key = repoName(tool.repo)
    const name = tool.name.toLowerCase()
    return (
        installedApps.find((app) => app.key === key) ??
        installedApps.find((app) => app.name.toLowerCase() === name)
    )
}

/**
 * Joins the published release index with the apps installed on this
 * instance. `installedApps` is undefined when /api/apps could not be read;
 * every row is then 'unknown' rather than misleadingly 'not-installed'.
 */
export const mergeTools = (
    index: ReleaseIndex,
    installedApps: InstalledApp[] | undefined
): ToolRow[] => {
    const appsUnavailable = installedApps === undefined
    return [...index.tools]
        .sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
        )
        .map((tool) => {
            const installed =
                installedApps === undefined
                    ? undefined
                    : findInstalled(tool, installedApps)
            return {
                repo: tool.repo,
                name: tool.name,
                latestVersion: tool.version,
                publishedAt: tool.published_at,
                downloadUrl: tool.download_url,
                releaseUrl: tool.release_url,
                installedVersion: installed?.version ?? null,
                status: statusFor(tool, installed, appsUnavailable),
            }
        })
}
