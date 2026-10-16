'use client'

import { TextInput, useField, useFormFields, useTranslation } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import { type ChangeEvent, useCallback, useState } from 'react'

const COPY = {
  en: 'Write alt text before saving. Describe what is in the image.',
  ar: 'اكتب النص البديل قبل الحفظ. صِف ما في الصورة.',
} as const

/*
 * The media `alt` field, validated in the browser. Payload only checks
 * `required` on the server, so an image went up before the editor learnt
 * the alt was missing. This runs the check locally, shows it as soon as a
 * file is picked or the field is left, and stops the form submitting. Every
 * create-media form (the collection page, the upload drawers, bulk upload)
 * renders this collection's fields, so all of them get it.
 */
export const AltTextField: TextFieldClientComponent = ({ field, path: pathFromProps, readOnly }) => {
  const { i18n } = useTranslation()
  const message = i18n.language === 'ar' ? COPY.ar : COPY.en
  const [touched, setTouched] = useState(false)

  const validate = useCallback(
    (value: unknown) => (typeof value === 'string' && value.trim() ? true : message),
    [message],
  )

  const { customComponents: { AfterInput, BeforeInput, Description, Error, Label } = {}, disabled, formSubmitted, path, setValue, valid, value } =
    useField<string>({ potentiallyStalePath: pathFromProps, validate })

  const hasFile = useFormFields(([fields]) => Boolean(fields.file?.value))

  return (
    <div onBlur={() => setTouched(true)}>
      <TextInput
        AfterInput={AfterInput}
        BeforeInput={BeforeInput}
        className={field.admin?.className}
        Description={Description}
        description={field.admin?.description}
        Error={Error}
        Label={Label}
        label={field.label}
        localized={field.localized}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
        path={path}
        placeholder={field.admin?.placeholder}
        readOnly={readOnly || disabled}
        required
        showError={valid === false && (formSubmitted || touched || hasFile)}
        value={value || ''}
      />
    </div>
  )
}
