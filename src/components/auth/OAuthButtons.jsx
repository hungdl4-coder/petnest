import { useTranslation } from 'react-i18next'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 9a9 9 0 1 0-10.406 8.892V11.6H5.31V9h2.284V7.017c0-2.254 1.343-3.5 3.4-3.5.985 0 2.015.175 2.015.175v2.215h-1.135c-1.118 0-1.466.694-1.466 1.406V9h2.496l-.399 2.6H10.41v6.292A9.003 9.003 0 0 0 18 9Z" fill="#1877F2"/>
      <path d="m12.505 11.6.399-2.6H10.41V7.313c0-.712.348-1.406 1.466-1.406h1.135V3.692S12.001 3.517 11.016 3.517c-2.057 0-3.4 1.246-3.4 3.5V9H5.31v2.6h2.306v6.292a9.07 9.07 0 0 0 2.794 0V11.6h2.095Z" fill="white"/>
    </svg>
  )
}

export default function OAuthButtons({ onGoogle, onFacebook, loading }) {
  const { t } = useTranslation()

  return (
    <div>
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface px-3 text-xs text-muted">{t('auth.orContinueWith')}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onGoogle}
          disabled={loading}
          className="flex items-center justify-center gap-3 w-full border border-border bg-bg text-foreground text-sm font-medium py-2.5 rounded-full hover:border-accent/40 hover:bg-surface transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <GoogleIcon />
          {t('auth.continueWithGoogle')}
        </button>

        <button
          type="button"
          onClick={onFacebook}
          disabled={loading}
          className="flex items-center justify-center gap-3 w-full border border-border bg-bg text-foreground text-sm font-medium py-2.5 rounded-full hover:border-accent/40 hover:bg-surface transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FacebookIcon />
          {t('auth.continueWithFacebook')}
        </button>
      </div>
    </div>
  )
}
