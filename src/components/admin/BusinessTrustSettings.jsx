import { T } from '../../i18n/Language'
import { trustDefaults } from '../../data/searchReadiness'

const fieldClass =
  'w-full rounded-xl border border-primary-700 bg-white px-4 py-3 text-sm text-primary'
export default function BusinessTrustSettings({ form, setValue }) {
  const trust = { ...trustDefaults, ...form.trust }
  return (
    <section className="workflow-card space-y-5">
      <h2>
        <T>Business identity, policies and search visibility</T>
      </h2>
      <p>
        <T>
          Publish only confirmed public business details. Leave unknown fields blank. These settings
          appear on the website and in search metadata. Notification recipients belong in
          Integrations.
        </T>
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ['Legal business name', 'legalName', 200],
          ['Business registration number', 'registrationNumber', 100],
          ['Tax registration number', 'taxId', 100],
          ['Service area', 'serviceArea', 500],
          ['Google Business Profile URL', 'googleBusinessProfile', 2000],
          ['Public security contact URL', 'securityContact', 2000],
        ].map(([label, key, maxLength]) => (
          <label className="block space-y-2" key={key}>
            <span>
              <T>{label}</T>
            </span>
            <input
              className={fieldClass}
              type={key.endsWith('Profile') || key === 'securityContact' ? 'url' : 'text'}
              maxLength={maxLength}
              value={trust[key]}
              onChange={(event) => setValue(`trust.${key}`, event.target.value)}
            />
          </label>
        ))}
      </div>
      {[
        ['Qualifications and evidence of experience', 'credentials'],
        ['How website information is checked and corrected', 'editorialPolicy'],
        ['Data retention and privacy requests', 'privacyRetention'],
        ['Accepted payment methods', 'paymentMethods'],
      ].map(([label, key]) => (
        <fieldset className="content-bilingual" key={key}>
          <legend>
            <T>{label}</T>
          </legend>
          {['en', 'ur'].map((language) => (
            <label key={language}>
              <span>{language === 'en' ? 'English' : 'اردو'}</span>
              <textarea
                className={fieldClass}
                rows={3}
                maxLength={3000}
                lang={language}
                dir={language === 'ur' ? 'rtl' : 'ltr'}
                value={trust[key]?.[language] || ''}
                onChange={(event) => setValue(`trust.${key}.${language}`, event.target.value)}
              />
            </label>
          ))}
        </fieldset>
      ))}
      <p>
        <T>
          Edit the complete delivery and returns pages in Content & SEO → Policy content. Keep the
          structured terms below consistent with those pages. Enable them only when they apply to
          every quoted product.
        </T>
      </p>
      <label className="flex gap-3">
        <input
          type="checkbox"
          checked={trust.returnsEnabled}
          onChange={(event) => setValue('trust.returnsEnabled', event.target.checked)}
        />
        <T>Publish confirmed return terms in product search metadata</T>
      </label>
      {trust.returnsEnabled && (
        <div className="grid gap-4 sm:grid-cols-3">
          <label>
            <T>Return window (days)</T>
            <input
              className={fieldClass}
              type="number"
              min="1"
              max="365"
              required
              value={trust.returnDays}
              onChange={(event) => setValue('trust.returnDays', Number(event.target.value))}
            />
          </label>
          <label>
            <T>Return charges</T>
            <select
              className={fieldClass}
              value={trust.returnFees}
              onChange={(event) => setValue('trust.returnFees', event.target.value)}
            >
              <option value="FreeReturn">
                <T>Free returns</T>
              </option>
              <option value="ReturnFeesCustomerResponsibility">
                <T>Customer pays return costs</T>
              </option>
            </select>
          </label>
          <label>
            <T>Return method</T>
            <select
              className={fieldClass}
              value={trust.returnMethod}
              onChange={(event) => setValue('trust.returnMethod', event.target.value)}
            >
              <option value="ReturnInStore">
                <T>At the shop</T>
              </option>
              <option value="ReturnByMail">
                <T>By post</T>
              </option>
            </select>
          </label>
        </div>
      )}
      <label className="flex gap-3">
        <input
          type="checkbox"
          checked={trust.shippingEnabled}
          onChange={(event) => setValue('trust.shippingEnabled', event.target.checked)}
        />
        <T>Publish a confirmed Pakistan-wide flat delivery rate and timing</T>
      </label>
      {trust.shippingEnabled && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['Delivery charge (PKR)', 'shippingRate', 100000],
            ['Handling: minimum days', 'handlingMin', 365],
            ['Handling: maximum days', 'handlingMax', 365],
            ['Transit: minimum days', 'transitMin', 365],
            ['Transit: maximum days', 'transitMax', 365],
          ].map(([label, key, max]) => (
            <label key={key}>
              <T>{label}</T>
              <input
                className={fieldClass}
                type="number"
                min="0"
                max={max}
                required
                value={trust[key]}
                onChange={(event) => setValue(`trust.${key}`, Number(event.target.value))}
              />
            </label>
          ))}
        </div>
      )}
      <p className="text-sm">
        <T>
          Page and policy revision dates are recorded by the server when relevant content changes.
          Unrelated saves preserve the dates.
        </T>
      </p>
    </section>
  )
}
