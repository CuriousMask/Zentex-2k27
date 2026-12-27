import { useCallback, useEffect, useReducer } from 'react'
import { listRegistrations } from '../../services/adminApi.js'
import { useAdminPageTitle } from '../components/layout/AdminLayout.jsx'
import { RegistrationFilters } from '../components/RegistrationFilters.jsx'
import { RegistrationTable } from '../components/RegistrationTable.jsx'
import { StatsSummary } from '../components/StatsSummary.jsx'

const PAGE_SIZE = 20

const initialState = {
  registrations: [],
  totalCount: 0,
  page: 1,
  filters: { status: '', event: '', department: '', year: '', q: '' },
  loading: true,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null }
    case 'FETCH_SUCCESS':
      return {
        ...state,
        loading: false,
        registrations: action.registrations,
        totalCount: action.totalCount,
        page: action.page,
      }
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.error }
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.filters }, page: action.page ?? state.page }
    case 'SET_PAGE':
      return { ...state, page: action.page }
    default:
      return state
  }
}

export function AdminRegistrationsPage() {
  useAdminPageTitle('Registrations')
  const [state, dispatch] = useReducer(reducer, initialState)

  const fetchRegistrations = useCallback(async (filters, page) => {
    dispatch({ type: 'FETCH_START' })
    try {
      const data = await listRegistrations({ ...filters, page, pageSize: PAGE_SIZE })
      dispatch({
        type: 'FETCH_SUCCESS',
        registrations: data.registrations ?? [],
        totalCount: data.totalCount ?? 0,
        page: data.page ?? page,
      })
    } catch (error) {
      dispatch({ type: 'FETCH_ERROR', error: error?.message ?? 'Failed to load registrations.' })
    }
  }, [])

  useEffect(() => {
    fetchRegistrations(state.filters, state.page)
  }, [state.filters, state.page, fetchRegistrations])

  const handleFilterChange = useCallback((changes) => {
    dispatch({ type: 'SET_FILTERS', filters: changes, page: changes.page ?? 1 })
  }, [])

  const handlePageChange = useCallback((newPage) => {
    dispatch({ type: 'SET_PAGE', page: newPage })
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm flex flex-col gap-gutter-lg sm:gap-gutter-xl">
      {/* Page header */}
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          ZENTEX 2K27 Admin
        </span>
        <h1 className="hidden lg:block font-display text-display-lg-mobile md:text-headline-lg text-on-surface">
          Registrations
        </h1>
      </div>

      {/* Stats */}
      <StatsSummary />

      {/* Filters */}
      <section aria-labelledby="filters-heading">
        <h2 id="filters-heading" className="sr-only">Registration Filters</h2>
        <div className="p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container border border-outline-variant">
          <RegistrationFilters
            filters={state.filters}
            onChange={handleFilterChange}
          />
        </div>
      </section>

      {/* Error */}
      {state.error && (
        <div
          role="alert"
          className="p-gutter-md rounded-md border bg-error/15 border-error flex items-start gap-gutter-sm"
        >
          <span
            className="material-symbols-outlined text-title-lg text-error shrink-0 mt-0.5"
            aria-hidden="true"
          >
            error
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-on-surface">{state.error}</span>
            <button
              type="button"
              onClick={() => fetchRegistrations(state.filters, state.page)}
              className="font-label text-label-sm text-secondary hover:underline w-fit"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <section aria-labelledby="table-heading">
        <div className="flex items-center justify-between gap-gutter-md mb-gutter-md">
          <h2 id="table-heading" className="font-mono text-label-sm text-on-surface-variant uppercase">
            {state.loading ? 'Loading…' : `${state.totalCount.toLocaleString()} registration${state.totalCount !== 1 ? 's' : ''}`}
          </h2>
        </div>
        <RegistrationTable
          registrations={state.registrations}
          page={state.page}
          pageSize={PAGE_SIZE}
          totalCount={state.totalCount}
          loading={state.loading}
          onPageChange={handlePageChange}
        />
      </section>
    </div>
  )
}
