import { compileTheme, PRESETS, themeToCss } from '@platform/theme'
import type { ServerProps } from 'payload'

/*
 * The sign-in screen wears the public site's world: La Maison's compiled
 * theme, scoped to the login template so the rest of the admin keeps
 * Payload's own tokens. Styles live in custom.scss; this only supplies the
 * variables, the face and the copy.
 */
const theme = compileTheme(PRESETS.laMaison.tokens)
const SCOPE = '.template-minimal.login'

const COPY = {
  en: { lead: 'Sign in to the', mark: 'Studio' },
  ar: { lead: 'الدخول إلى', mark: 'الاستوديو' },
} as const

export function LoginLogo() {
  return <img className="login-brand__logo" src="/login/lamaison-logo.png" alt="La Maison Real Estate" width={300} height={119} />
}

export function LoginIntro({ i18n }: ServerProps) {
  const copy = i18n?.language === 'ar' ? COPY.ar : COPY.en

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={theme.fontHref} precedence="default" />
      <style>{themeToCss(theme, SCOPE)}</style>
      <h1 className="login-brand__title">
        {copy.lead} <strong>{copy.mark}</strong>
      </h1>
    </>
  )
}
