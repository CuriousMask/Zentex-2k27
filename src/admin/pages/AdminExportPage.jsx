import { useRef, useState } from 'react'
import { exportRegistrations } from '../../services/adminApi.js'
import { useAdminPageTitle } from '../components/layout/AdminLayout.jsx'
import { RegistrationFilters } from '../components/RegistrationFilters.jsx'
import { getInputClasses } from '../../utils/formStyles.js'

export function AdminExportPage() {
  useAdminPageTitle('Export')

  const [filters, setFilters] = useState({ status: '', event: '', department: '', year: '', q: '' })
  const [exporting, setExporting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const anchorRef = useRef(null)

  const handleFilterChange = (changes) => {
    setFilters((prev) => ({ ...prev, ...changes }))
    setResult(null)
    setError(null)
  }

  const handleExport = async () => {
    setExporting(true)
    setResult(null)
    setError(null)
    try {
      const { blob, filename, rowCount } = await exportRegistrations(filters)
      const url = URL.createObjectURL(blob)
      const a = anchorRef.current
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      setResult({ filename, rowCount })
    } catch (err) {
      setError(err?.message ?? 'Export failed.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm flex flex-col gap-gutter-lg sm:gap-gutter-xl">
      {/* Hidden anchor for file download */}
      <a ref={anchorRef} className="hidden" aria-hidden="true" />

      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">Admin &amp; Super Admin</span>
        <h1 className="hidden lg:block font-display text-headline-lg text-on-surface">Export Registrations</h1>
        <p className="font-body text-body-md text-on-surface-variant max-w-prose">
          Export registration data to Excel (.xlsx). Apply filters to limit the
          export. The file contains two sheets: Registrations overview and Team
          Details including Campus Clash player information.
        </p>
      </div>

      <section className="p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container border border-outline-variant">
        <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-md">Filter Export</span>
        <RegistrationFilters filters={filters} onChange={handleFilterChange} />
      </section>

      <section className="p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">Export Limits</span>
          <ul className="font-body text-body-sm text-on-surface-variant flex flex-col gap-gutter-xs list-disc pl-gutter-lg">
            <li>Maximum 5,000 rows per export. Use filters to narrow the data if needed.</li>
            <li>Sensitive authentication data (password hashes, tokens) is never included.</li>
            <li>Every export is recorded in the admin audit log.</li>
          </ul>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-primary text-on-primary border border-secondary/50 font-label text-label-lg hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            {exporting ? (
              <>
                <span className="material-symbols-outlined text-title-md animate-spin" aria-hidden="true">progress_activity</span>
                Generating Excel…
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">download</span>
                Download Excel
              </>
            )}
          </button>
        </div>
      </section>

      {result && (
        <div className="p-gutter-md rounded-md border bg-primary/25 border-secondary/50 flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-lg text-secondary shrink-0" aria-hidden="true">check_circle</span>
          <span className="font-body text-body-sm text-on-surface">
            Downloaded <strong>{result.filename}</strong> — {result.rowCount.toLocaleString()} registration{result.rowCount !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-gutter-md rounded-md border bg-error/15 border-error flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-lg text-error shrink-0" aria-hidden="true">error</span>
          <span className="font-body text-body-sm text-on-surface">{error}</span>
        </div>
      )}
    </div>
  )
}
