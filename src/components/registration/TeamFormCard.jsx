import { ACADEMIC_YEARS, BCOM_SECTIONS, DEPARTMENTS } from '../../data/siteConfig.js'
import { getInputClasses } from '../../utils/formStyles.js'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

export function TeamFormCard({
  event,
  team,
  leader,
  onChangeTeamName,
  onChangeTeamSize,
  onChangeMemberField,
  onChangePlayerField,
}) {
  const canAddMember =
    event.maxMembers > event.minMembers && team.memberCount < event.maxMembers
  const canRemoveMember =
    event.maxMembers > event.minMembers && team.memberCount > event.minMembers

  return (
    <div className="p-gutter-lg rounded-lg bg-surface-container-low border border-secondary/40 flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            {event.participationLabel} • {event.feeLabel}
          </span>
          <h3 className="font-headline text-title-lg text-on-surface">
            {event.name} Team
          </h3>
        </div>

        {event.maxMembers > event.minMembers && (
          <div className="flex items-center gap-gutter-sm">
            {canRemoveMember && (
              <button
                type="button"
                onClick={() => onChangeTeamSize(event.id, -1)}
                className="px-gutter-md py-gutter-xs rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:border-secondary font-label text-label-sm cursor-pointer"
              >
                Remove Member {team.memberCount}
              </button>
            )}
            {canAddMember && (
              <button
                type="button"
                onClick={() => onChangeTeamSize(event.id, 1)}
                className="px-gutter-md py-gutter-xs rounded-full bg-primary/30 border border-secondary/60 text-on-surface hover:bg-primary font-label text-label-sm cursor-pointer"
              >
                + Add Member {team.memberCount + 1}
              </button>
            )}
          </div>
        )}
      </div>

      {event.paymentNotice && (
        <NoticeBanner variant="offline-fee">{event.paymentNotice}</NoticeBanner>
      )}

      {event.hasTeamName && (
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-on-surface">
            Team Name <span className="text-secondary">*</span>
          </span>
          <input
            type="text"
            value={team.teamName}
            onChange={(e) => onChangeTeamName(event.id, e.target.value)}
            placeholder={`Enter team name for ${event.name}`}
            className={getInputClasses(false, 'bg-surface-container')}
          />
        </label>
      )}

      {event.customTeamForm === 'campus-clash' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          {(team.players || []).map((p, idx) => {
            const playerNum = idx + 1
            return (
              <div
                key={playerNum}
                className="p-gutter-md rounded-md bg-surface-container border border-outline-variant flex flex-col gap-gutter-sm"
              >
                <span className="font-mono text-label-sm text-secondary uppercase">
                  Player {playerNum} — Required{' '}
                  <span className="text-secondary">*</span>
                </span>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">
                    Name *
                  </span>
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) =>
                      onChangePlayerField(event.id, idx, 'name', e.target.value)
                    }
                    placeholder={`Player ${playerNum} name`}
                    className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">
                    In-Game Name *
                  </span>
                  <input
                    type="text"
                    value={p.inGameName}
                    onChange={(e) =>
                      onChangePlayerField(
                        event.id,
                        idx,
                        'inGameName',
                        e.target.value,
                      )
                    }
                    placeholder={`Player ${playerNum} IGN`}
                    className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface">
                    UID *
                  </span>
                  <input
                    type="text"
                    value={p.uid}
                    onChange={(e) =>
                      onChangePlayerField(event.id, idx, 'uid', e.target.value)
                    }
                    placeholder={`Player ${playerNum} Free Fire UID`}
                    className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                  />
                </label>
              </div>
            )
          })}
        </div>
      ) : (
        <>
          <div className="p-gutter-md rounded-md bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Team Leader (Member 1 — Auto-filled)
            </span>
            <p className="font-body text-body-md text-on-surface">
              {leader.name} • {leader.regno}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {leader.department} • {leader.year} • {leader.phone}
            </p>
          </div>

          {Array.from({ length: team.memberCount - 1 }, (_, i) => {
            const idx = i + 1
            const memberNum = idx + 1
            const m = team.members[idx] || {
              name: '',
              regno: '',
              department: '',
              year: '',
              phone: '',
            }

            return (
              <div
                key={memberNum}
                className="p-gutter-md rounded-md bg-surface-container border border-outline-variant flex flex-col gap-gutter-sm"
              >
                <span className="font-mono text-label-sm text-secondary uppercase">
                  Member {memberNum} Information{' '}
                  <span className="text-secondary">*</span>
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) =>
                        onChangeMemberField(event.id, idx, 'name', e.target.value)
                      }
                      placeholder={`Member ${memberNum} full name`}
                      className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface">
                      College Register Number *
                    </span>
                    <input
                      type="text"
                      value={m.regno}
                      onChange={(e) =>
                        onChangeMemberField(
                          event.id,
                          idx,
                          'regno',
                          e.target.value.toUpperCase(),
                        )
                      }
                      placeholder="e.g. 24CS1045"
                      className={getInputClasses(
                        false,
                        'text-body-sm px-gutter-md py-gutter-sm uppercase',
                      )}
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface">
                      Department *
                    </span>
                    <select
                      value={m.department}
                      onChange={(e) =>
                        onChangeMemberField(event.id, idx, 'department', e.target.value)
                      }
                      className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                    >
                      <option value="">Select department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </label>

                  {m.department === 'B.Com' && (
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-surface">
                        Section *
                      </span>
                      <select
                        value={m.section || ''}
                        onChange={(e) =>
                          onChangeMemberField(event.id, idx, 'section', e.target.value)
                        }
                        className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                      >
                        <option value="">Select section</option>
                        {BCOM_SECTIONS.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface">
                      Academic Year *
                    </span>
                    <select
                      value={m.year}
                      onChange={(e) =>
                        onChangeMemberField(event.id, idx, 'year', e.target.value)
                      }
                      className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                    >
                      <option value="">Select year</option>
                      {ACADEMIC_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </label>

                  {m.department === 'B.Com' && (
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-on-surface">
                        Section *
                      </span>
                      <select
                        value={m.section || ''}
                        onChange={(e) =>
                          onChangeMemberField(event.id, idx, 'section', e.target.value)
                        }
                        className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                      >
                        <option value="">Select section</option>
                        {BCOM_SECTIONS.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="flex flex-col gap-gutter-xs md:col-span-2">
                    <span className="font-label text-label-sm text-on-surface">
                      Mobile Number *
                    </span>
                    <input
                      type="tel"
                      value={m.phone}
                      onChange={(e) =>
                        onChangeMemberField(event.id, idx, 'phone', e.target.value)
                      }
                      placeholder="10-digit mobile number"
                      className={getInputClasses(false, 'text-body-sm px-gutter-md py-gutter-sm')}
                    />
                  </label>
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
