import './analytics-consent.css';

const measurementId = 'G-6D3JZYC4LP';
const consentStorageKey = 'yar_cookie_consent';

const banner = document.createElement('aside');
banner.className = 'analytics-consent-banner';
banner.hidden = true;
banner.setAttribute('role', 'region');
banner.setAttribute('aria-label', 'Analytics privacy choices');
banner.innerHTML = `
  <h2 class="analytics-consent-title">Your privacy choices</h2>
  <p class="analytics-consent-copy">Optional Google Analytics helps me understand how visitors use this site. It is not loaded unless you allow it. You can change your choice at any time.</p>
  <p class="analytics-consent-status" aria-live="polite"></p>
  <div class="analytics-consent-actions">
    <button class="analytics-consent-allow" type="button">Allow analytics</button>
    <button class="analytics-consent-reject" type="button">Reject analytics</button>
  </div>
`;

const settingsButton = document.createElement('button');
settingsButton.className = 'analytics-consent-settings';
settingsButton.type = 'button';
settingsButton.textContent = 'Privacy choices';
settingsButton.hidden = true;
settingsButton.setAttribute('aria-expanded', 'false');

document.body.append(banner, settingsButton);

const statusMessage = banner.querySelector('.analytics-consent-status');
const allowButton = banner.querySelector('.analytics-consent-allow');
const rejectButton = banner.querySelector('.analytics-consent-reject');
let analyticsConfigured = false;

function readChoice() {
  try {
    return window.localStorage.getItem(consentStorageKey);
  } catch (error) {
    console.error('Unable to read the analytics consent preference.', error);
    statusMessage.textContent = 'Browser storage is unavailable. Analytics stays off unless you allow it for this visit.';
    return null;
  }
}

function saveChoice(choice) {
  try {
    window.localStorage.setItem(consentStorageKey, choice);
    return true;
  } catch (error) {
    console.error('Unable to save the analytics consent preference.', error);
    statusMessage.textContent = 'Your choice applies to this page only because browser storage is unavailable.';
    return false;
  }
}

function configureAnalytics() {
  if (analyticsConfigured) {
    window[`ga-disable-${measurementId}`] = false;
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('event', 'page_view', {
      page_location: window.location.href,
      page_title: document.title,
      page_path: window.location.pathname
    });
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  script.onerror = () => {
    analyticsConfigured = false;
    console.error('Google Analytics could not be loaded.');
    statusMessage.textContent = 'Google Analytics could not be loaded. No usage report may be available for this visit.';
    banner.hidden = false;
    settingsButton.hidden = true;
    settingsButton.setAttribute('aria-expanded', 'true');
  };
  document.head.append(script);
  analyticsConfigured = true;
}

function revokeAnalytics() {
  if (!analyticsConfigured) return;
  window[`ga-disable-${measurementId}`] = true;
  window.gtag('consent', 'update', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
}

function closeBanner(saved) {
  banner.hidden = saved;
  settingsButton.hidden = !saved;
  settingsButton.setAttribute('aria-expanded', 'false');
}

allowButton.addEventListener('click', () => {
  const saved = saveChoice('granted');
  configureAnalytics();
  closeBanner(saved);
});

rejectButton.addEventListener('click', () => {
  const saved = saveChoice('denied');
  revokeAnalytics();
  closeBanner(saved);
});

settingsButton.addEventListener('click', () => {
  banner.hidden = false;
  settingsButton.hidden = true;
  settingsButton.setAttribute('aria-expanded', 'true');
  allowButton.focus();
});

const storedChoice = readChoice();
if (storedChoice === 'granted') {
  settingsButton.hidden = false;
  configureAnalytics();
} else if (storedChoice === 'denied') {
  settingsButton.hidden = false;
} else {
  banner.hidden = false;
}
