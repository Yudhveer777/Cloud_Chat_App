importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyB3StqNhXPYNjLtf6MMiBkUXMOYCUB0bJg",
  authDomain: "cloud-chat-app-78918.firebaseapp.com",
  projectId: "cloud-chat-app-78918",
  storageBucket: "cloud-chat-app-78918.firebasestorage.app",
  messagingSenderId: "121432980216",
  appId: "1:121432980216:web:75195213c9099926e9590d"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/vite.svg' // default vite icon
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
