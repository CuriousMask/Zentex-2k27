import { useEffect, useRef, useState } from 'react'
import { DEPARTMENTS, ACADEMIC_YEARS } from '../../data/siteConfig.js'
import { getInputClasses } from '../../utils/formStyles.js'

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
]

const EVENT_OPTIONS = [
  { value: '', label: 'All Events' },
  { value: 'idea2web', label: 'IDEA2WEB' },
  { value: 'codecraft', label: 'CODECRAFT' },
  { value: 'digital-escape-room', label: 'DIGITAL ESCAPE ROOM' },
  { value: 'newsnova', label: 'NEWSNOVA' },
  { value: 'pixel-bloom', label: 'PIXEL BLOOM' },
  { value: 'ad-fusion', label: 'AD FUSION' },
  { value: 'memory-blitz', label: 'MEMORY BLITZ' },
  { value: 'campus-clash', label: 'CAMPUS CLASH' },
]

const YEAR_OPTIONS = [
  { value: '', label: 'All Years' },
  ...ACADEMIC_YEARS.map((y) => ({ value: y, label: y })),
]

const DEPT_OPTIONS = [
  { value: '', label: 'All Departments' },
  ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
]

function FilterSelect({ id, label, value, onChange, options, className = '' }) {
  return (
    <label className={`flex flex-col gap-gutter-xs ${className}`}>
      <span className="font-label text-label-sm text-on-surface-variant uppercase">
        {label}
      </span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={getInputClasses(false)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function RegistrationFilters({ filters, onChange }) {
  const [searchDraft, setSearchDraft] = useState(filters.q ?? '')
  const debounceRef = useRef(null)

  // Sync external q reset (e.g. clear all).
  useEffect(() => {
    setSearchDraft(filters.q ?? '')
  }, [filters.q])

  // Cancel any pending debounce when the component unmounts.
  useEffect(() => () => clearTimeout(debounceRef.current), [])

  const handleSearch = (value) => {
    setSearchDraft(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onChange({ q: value, page: 1 })
    }, 350)
  }

  const handleSelect = (field) => (value) => {
    onChange({ [field]: value, page: 1 })
  }

  const hasActiveFilters =
    filters.status || filters.event || filters.department || filters.year || filters.q

  const clearAll = () => {
    setSearchDraft('')
    onChange({ status: '', event: '', department: '', year: '', q: '', page: 1 })
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Search bar */}
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-variant uppercase">
          Search
        </span>
        <div className="relative">
          <span
            className="material-symbols-outlined absolute left-gutter-md top-1/2 -translate-y-1/2 text-title-md text-on-surface-variant pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchDraft}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Name or register number"
            className={`${getInputClasses(false)} pl-[2.75rem]`}
          />
        </div>
      </label>

      {/* Filter row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
        <FilterSelect
          id="filter-status"
          label="Status"
          value={filters.status ?? ''}
          onChange={handleSelect('status')}
          options={STATUS_OPTIONS}
        />
        <FilterSelect
          id="filter-event"
          label="Event"
          value={filters.event ?? ''}
          onChange={handleSelect('event')}
          options={EVENT_OPTIONS}
        />
        <FilterSelect
          id="filter-year"
          label="Year"
          value={filters.year ?? ''}
          onChange={handleSelect('year')}
          options={YEAR_OPTIONS}
        />
        <FilterSelect
          id="filter-dept"
          label="Department"
          value={filters.department ?? ''}
          onChange={handleSelect('department')}
          options={DEPT_OPTIONS}
        />
      </div>

      {/* Active filter indicator + clear */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Filters active
          </span>
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant hover:text-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              close
            </span>
            Clear all
          </button>
        </div>
      )}
    </div>
  )
}
