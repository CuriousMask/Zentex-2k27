import {
  ACADEMIC_YEARS,
  BCOM_SECTIONS,
  DEPARTMENTS,
  SITE_CONFIG,
} from '../../data/siteConfig.js'
import { Button } from '../ui/Button.jsx'
import { FormField } from '../ui/FormField.jsx'
import { getInputClasses } from '../../utils/formStyles.js'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

export function Step1StudentInfo({
  student,
  errors,
  showBanner,
  onChange,
  onNext,
}) {
  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          Step 01 // Student Information
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Tell Us About Yourself
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Eligibility is restricted to students of {SITE_CONFIG.collegeName}. All
          fields marked with * are required.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <FormField
          id="input-name"
          label="Student Full Name"
          required
          error={errors.name}
        >
          <input
            id="input-name"
            type="text"
            value={student.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="Enter your full name"
            className={getInputClasses(Boolean(errors.name))}
          />
        </FormField>

        <FormField
          id="input-regno"
          label="College Register Number"
          required
          error={errors.regno}
        >
          <input
            id="input-regno"
            type="text"
            value={student.regno}
            onChange={(e) => onChange('regno', e.target.value.toUpperCase())}
            placeholder="e.g. 24CS1042"
            className={getInputClasses(Boolean(errors.regno), 'uppercase')}
          />
        </FormField>

        <FormField
          id="input-department"
          label="Department"
          required
          error={errors.department}
        >
          <select
            id="input-department"
            value={student.department}
            onChange={(e) => onChange('department', e.target.value)}
            className={getInputClasses(Boolean(errors.department))}
          >
            <option value="">Select your department</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </FormField>

        {student.department === 'B.Com' && (
          <FormField
            id="input-section"
            label="Section"
            required
            error={errors.section}
          >
            <select
              id="input-section"
              value={student.section || ''}
              onChange={(e) => onChange('section', e.target.value)}
              className={getInputClasses(Boolean(errors.section))}
            >
              <option value="">Select B.Com section</option>
              {BCOM_SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </FormField>
        )}

        <FormField
          id="input-year"
          label="Academic Year"
          required
          error={errors.year}
        >
          <select
            id="input-year"
            value={student.year}
            onChange={(e) => onChange('year', e.target.value)}
            className={getInputClasses(Boolean(errors.year))}
          >
            <option value="">Select academic year</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="input-phone"
          label="Mobile Number"
          required
          error={errors.phone}
        >
          <input
            id="input-phone"
            type="tel"
            value={student.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="10-digit mobile number"
            className={getInputClasses(Boolean(errors.phone))}
          />
        </FormField>

        <FormField
          id="input-email"
          label="College Email Address"
          required
          error={errors.email}
        >
          <input
            id="input-email"
            type="email"
            value={student.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="student@npsbasc.edu.in"
            className={getInputClasses(Boolean(errors.email))}
          />
        </FormField>
      </div>

      {showBanner && (
        <NoticeBanner variant="error">
          Please complete all required student information fields accurately
          before proceeding.
        </NoticeBanner>
      )}

      <div className="pt-gutter-md border-t border-outline-variant flex justify-end">
        <Button
          variant="primary"
          onClick={onNext}
          className="px-gutter-xl py-gutter-md"
        >
          <span className="text-label-lg">Next: Event Category</span>
          <Icon name="arrow_forward" className="text-title-md" />
        </Button>
      </div>
    </section>
  )
}
