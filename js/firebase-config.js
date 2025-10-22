// Firebase Configuration for Sanj Business Manager
const firebaseConfig = {
    apiKey: "AIzaSyARxCkcyB7ts0EWoq9x9G31xhIN6fpR9kk",
    authDomain: "sanj-healthcare-77e02.firebaseapp.com",
    projectId: "sanj-healthcare-77e02",
    storageBucket: "sanj-healthcare-77e02.firebasestorage.app",
    messagingSenderId: "710696156355",
    appId: "1:710696156355:web:13bcee177f46e3aebc7676",
    measurementId: "G-HDKXN3LZ7P"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log('🔥 Firebase initialized successfully for Sanj Business Manager');
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
}

// Firebase Services
const auth = firebase.auth();
const db = firebase.firestore();

// Firestore settings for offline persistence
db.enablePersistence()
  .catch((err) => {
      console.log('Firestore persistence failed:', err);
  });

// Export services for use in other modules
window.firebaseServices = {
    auth: auth,
    db: db,
    firebase: firebase
};