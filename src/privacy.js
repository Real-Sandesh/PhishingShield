// The policy and language links work without JavaScript or an account session.
try {
  const theme = localStorage.getItem('phishingshield.theme.v2')
  if (theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.body.classList.add('dark')
  }
  if (!location.hash && localStorage.getItem('phishingshield.language') === 'ne') {
    location.replace('#ne')
  }
} catch {
  // Browser storage is optional.
}

function updateLanguage() {
  const nepali = document.querySelector('#ne:target, #ne :target') !== null
  document.documentElement.lang = nepali ? 'ne' : 'en'
  document.title = (nepali ? 'गोपनीयता नीति' : 'Privacy Policy') + ' · PhishingShield'
}
window.addEventListener('hashchange', updateLanguage)
updateLanguage()
