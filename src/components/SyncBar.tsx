import { useState } from 'react'
import {
  AlertCircle,
  Check,
  Cloud,
  CloudOff,
  Copy,
  RefreshCw,
  Shuffle,
} from 'lucide-react'
import type { SyncStatus } from '../hooks/useTodos'

interface SyncBarProps {
  syncCode: string | null
  syncStatus: SyncStatus
  onConnect: (code: string) => void
  onDisconnect: () => void
}

function randomCode(): string {
  const part = () => Math.random().toString(36).slice(2, 6)
  return `todos-${part()}-${part()}`
}

function StatusPill({ status }: { status: SyncStatus }) {
  if (status === 'connecting' || status === 'syncing') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        Syncing…
      </span>
    )
  }
  if (status === 'synced') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <Check className="h-3.5 w-3.5" />
        Synced
      </span>
    )
  }
  if (status === 'error') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
        <AlertCircle className="h-3.5 w-3.5" />
        Offline · saved locally
      </span>
    )
  }
  return null
}

export function SyncBar({ syncCode, syncStatus, onConnect, onDisconnect }: SyncBarProps) {
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    if (!syncCode) return
    try {
      await navigator.clipboard.writeText(syncCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  if (syncCode) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Cloud className="h-5 w-5 text-indigo-500" />
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 dark:text-slate-500">Sync code</span>
            <button
              type="button"
              onClick={copyCode}
              title="Copy sync code"
              className="flex items-center gap-1.5 font-mono text-sm font-medium text-slate-800 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
            >
              {syncCode}
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5 opacity-60" />
              )}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusPill status={syncStatus} />
          <button
            type="button"
            onClick={onDisconnect}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-rose-600 dark:border-slate-600 dark:hover:bg-slate-700 dark:hover:text-rose-400"
          >
            Disconnect
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <CloudOff className="h-5 w-5 shrink-0" />
        <span>Sync across devices — enter a code on each device</span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onConnect(draft)
        }}
        className="flex flex-1 items-center gap-2 sm:justify-end"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="your-sync-code"
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-1.5 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:border-slate-600 dark:text-slate-200 sm:max-w-[200px]"
        />
        <button
          type="button"
          onClick={() => setDraft(randomCode())}
          title="Generate a random code"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4" />
        </button>
        <button
          type="submit"
          disabled={!draft.trim()}
          className="shrink-0 rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Connect
        </button>
      </form>
    </div>
  )
}
