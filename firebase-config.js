/*
 * ============================  PLACEHOLDER - NOT A REAL CONFIG  ============================
 * Firebase web config and VAPID key for web push. The owner replaces every "REPLACE_..." value
 * before deploying; while any required value is a placeholder, the app runs without push
 * (no token, registration with push_address "", one WARN in the console).
 *
 * Loaded by index.html (before webApp.js) and by firebase-messaging-sw.js (importScripts),
 * so this is the only file to edit. Never commit real values to a public repository.
 *
 * Where to get the values (Firebase console, https://console.firebase.google.com):
 *   firebase.*  Project settings > General > Your apps > (add a Web app if there is none) >
 *               "SDK setup and configuration" > Config. Copy apiKey, projectId,
 *               messagingSenderId and appId (authDomain, storageBucket, measurementId may be
 *               added too, they are passed through but not needed for push).
 *   vapidKey    Project settings > Cloud Messaging > Web configuration > Web Push certificates >
 *               "Generate key pair"; copy the public key ("Key pair").
 * The same Firebase project must be the one the backend sends FCM messages from.
 * ===========================================================================================
 */
self.CHERGA_WEB_PUSH_CONFIG = {
  firebase: {
    apiKey: "AIzaSyAyteudQPWB_RL-fwGY917Gi3SXIjWchNg",
    authDomain: "svitlo-availability-app.firebaseapp.com",
    projectId: "svitlo-availability-app",
    storageBucket: "svitlo-availability-app.firebasestorage.app",
    messagingSenderId: "993204375961",
    appId: "1:993204375961:web:9ede561341138799a40308",
    measurementId: "G-V64EPHP1D8"
  },
  vapidKey: "BCII_elwFU-0lcIIHbub_13Teuju9z4ZKCbPujJjyqSSP-Iqpjbul1XCo-V59e9YI_k-VXnp0bZe5-a21wevUtk",
};
