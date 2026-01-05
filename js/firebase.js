// Initialize Firebase using CDN (compatible with Vercel)
const firebaseConfig = {
    apiKey: "AIzaSyDk7pMB4lLLCC90GYzLeI-Kq7pc89fS26Q",
    authDomain: "faith-general-ministry.firebaseapp.com",
    projectId: "faith-general-ministry",
    storageBucket: "faith-general-ministry.firebasestorage.app",
    messagingSenderId: "836873381860",
    appId: "1:836873381860:web:899b0997f6d76e5d7209f1"
};

// Initialize Firebase
try {
    if (typeof firebase !== 'undefined') {
        // Check if already initialized
        if (!firebase.apps.length) {
            const app = firebase.initializeApp(firebaseConfig);
            console.log('Firebase app initialized');
        } else {
            console.log('Firebase app already initialized');
        }
        
        // Initialize services
        const auth = firebase.auth();
        const db = firebase.firestore();
        const storage = firebase.storage();
        
        // Make available globally
        window.firebaseApp = firebase.app();
        window.auth = auth;
        window.db = db;
        window.storage = storage;
        
        // Configure Firestore settings for better performance
        if (db) {
            db.settings({
                cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED
            });
            
            // Enable offline persistence
            db.enablePersistence()
                .catch((err) => {
                    console.log('Firestore persistence error:', err.code);
                });
        }
        
        console.log('Firebase services initialized successfully');
        
        // Dispatch event that Firebase is ready
        window.dispatchEvent(new Event('firebase-ready'));
        
    } else {
        console.error('Firebase CDN not loaded');
    }
} catch (error) {
    console.error('Firebase initialization error:', error);
}

// Firebase services getters (compatibility with your existing code)
function getAuth() {
    return window.auth;
}

function getFirestore() {
    return window.db;
}

function getStorage() {
    return window.storage;
}

// Export for compatibility
window.firebaseFunctions = {
    getAuth,
    getFirestore,
    getStorage
};