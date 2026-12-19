/*
 * Cherga web push service worker (plain JavaScript: a service worker cannot load the Kotlin bundle).
 *
 * Messages carry only an FCM `notification` payload (title, body). While the page is hidden or closed the
 * Firebase SDK below displays them itself, so this worker must NOT call showNotification for them (duplicates).
 * While the page is visible the SDK forwards them to the page (`onMessage` in Kotlin), which displays them.
 *
 * The Firebase compat scripts are copied from the npm `firebase` package by the webApp build
 * (task firebaseServiceWorkerScripts), so their version always equals the page's SDK.
 */
'use strict';

// ---- logging: same levels and "LEVEL/tag: message" format as the Kotlin facade (LogConfig, log/Log.kt) ----
const LOG_TAG = 'push-sw';
const LOG_LEVELS = ['VERBOSE', 'DEBUG', 'INFO', 'WARN', 'ERROR'];
const MIN_LOG_LEVEL = 'DEBUG'; // keep equal to LogConfig.DEFAULT_MIN_LEVEL
function log(level, message) {
  if (LOG_LEVELS.indexOf(level) < LOG_LEVELS.indexOf(MIN_LOG_LEVEL)) return;
  const line = level + '/' + LOG_TAG + ': ' + message;
  if (level === 'ERROR') console.error(line);
  else if (level === 'WARN') console.warn(line);
  else if (level === 'INFO') console.info(line);
  else console.debug(line);
}

/**
 * The single hook for the `data` map of a message received here (page hidden or closed). It does nothing yet:
 * there are no data keys today and none are invented. The page side has its twin (Kotlin `PushDataHandler`).
 */
function handlePushData(data) {
  const count = Object.keys(data).length;
  if (count > 0) log('DEBUG', 'Push data with ' + count + ' keys (no handler yet)');
}

// Tapping a notification opens or focuses the app. Registered before the Firebase SDK, whose own click handler
// stops other listeners for FCM notifications but does nothing when the message has no link (ours have none).
self.addEventListener('notificationclick', (event) => {
  const fcm = event.notification.data && event.notification.data.FCM_MSG;
  const link = fcm && ((fcm.fcmOptions && fcm.fcmOptions.link) || (fcm.notification && fcm.notification.click_action));
  if (link) return; // the SDK opens it
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appUrl = new URL('./', self.location.href).href;
    const open = windows.find((client) => client.url.startsWith(appUrl));
    if (open) return open.focus();
    return self.clients.openWindow(appUrl);
  })());
});

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// ---- config: same rule as Kotlin WebPushConfigRules ----
const REQUIRED_FIREBASE_KEYS = ['apiKey', 'projectId', 'messagingSenderId', 'appId'];
function isPlaceholder(value) {
  return typeof value !== 'string' || value.trim() === '' || value.trim().startsWith('REPLACE_');
}
function missingConfigValues(config) {
  if (!config || typeof config !== 'object') return REQUIRED_FIREBASE_KEYS.concat(['vapidKey']);
  const firebase = config.firebase || {};
  const missing = REQUIRED_FIREBASE_KEYS.filter((key) => isPlaceholder(firebase[key]));
  if (isPlaceholder(config.vapidKey)) missing.push('vapidKey');
  return missing;
}

try {
  importScripts('firebase-config.js');
} catch (e) {
  log('WARN', 'firebase-config.js could not be loaded: ' + e);
}
const missing = missingConfigValues(self.CHERGA_WEB_PUSH_CONFIG);
if (missing.length > 0) {
  log('WARN', 'Web push is not configured (placeholder in firebase-config.js: ' + missing.join(', ') + '): push disabled');
} else {
  try {
    // Must run during the worker's first evaluation: the SDK adds its push listeners here.
    importScripts('firebase-app-compat.js', 'firebase-messaging-compat.js');
    firebase.initializeApp(self.CHERGA_WEB_PUSH_CONFIG.firebase);
    const messaging = firebase.messaging();
    messaging.onBackgroundMessage((payload) => {
      // The SDK has already displayed the notification part; only the data map is ours.
      log('INFO', 'Background message received (shown by the browser)');
      handlePushData(payload.data || {});
    });
    log('INFO', 'Firebase messaging ready in the service worker');
  } catch (e) {
    log('ERROR', 'Firebase messaging could not start in the service worker: ' + e);
  }
}
