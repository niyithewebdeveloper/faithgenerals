// Authentication functionality - Updated for CDN compatibility
document.addEventListener('DOMContentLoaded', function() {
    // Check if Firebase is loaded
    if (typeof firebase === 'undefined' || !window.auth) {
        console.error('Firebase not loaded');
        // Try to initialize after delay
        setTimeout(() => {
            if (typeof firebase !== 'undefined' && !window.auth) {
                console.log('Firebase loaded late, initializing auth...');
                initializeAuth();
            }
        }, 1000);
        return;
    }
    
    // Check if we're on the login page
    if (window.location.pathname.includes('login.html')) {
        initializeLogin();
    } else if (window.location.pathname.includes('dashboard.html')) {
        checkAuthState();
    }
});

function initializeAuth() {
    // This function ensures auth is properly initialized
    if (typeof firebase !== 'undefined') {
        try {
            window.auth = firebase.auth();
            console.log('Auth initialized');
        } catch (error) {
            console.error('Error initializing auth:', error);
        }
    }
}

function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = document.getElementById('loginBtn');
    
    if (!loginForm) return;
    
    // Wait for Firebase auth to be ready
    const waitForAuth = setInterval(function() {
        if (window.auth) {
            clearInterval(waitForAuth);
            setupLoginForm();
        }
    }, 100);
    
    function setupLoginForm() {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Show loading state
            loginBtn.disabled = true;
            const originalText = loginBtn.textContent;
            loginBtn.textContent = 'Signing In...';
            
            try {
                // Sign in with Firebase
                const userCredential = await auth.signInWithEmailAndPassword(email, password);
                const user = userCredential.user;
                
                console.log('Login successful! Redirecting to dashboard...');
                
                // Show success and redirect
                loginBtn.textContent = 'Success! Redirecting...';
                
                // Use absolute path for redirect
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 500);
                
            } catch (error) {
                console.error('Login error:', error);
                
                // Show error message
                let errorText = 'An error occurred during login.';
                switch (error.code) {
                    case 'auth/invalid-email':
                        errorText = 'Invalid email address.';
                        break;
                    case 'auth/user-disabled':
                        errorText = 'This account has been disabled.';
                        break;
                    case 'auth/user-not-found':
                        errorText = 'No account found with this email.';
                        break;
                    case 'auth/wrong-password':
                        errorText = 'Incorrect password.';
                        break;
                    case 'auth/too-many-requests':
                        errorText = 'Too many failed attempts. Please try again later.';
                        break;
                }
                
                errorMessage.textContent = errorText;
                errorMessage.classList.add('show');
                
                // Reset button
                loginBtn.disabled = false;
                loginBtn.textContent = originalText;
            }
        });
    }
}

function checkAuthState() {
    // Wait for auth to be available
    const waitForAuth = setInterval(function() {
        if (window.auth) {
            clearInterval(waitForAuth);
            
            auth.onAuthStateChanged(function(user) {
                console.log('Auth state check - User:', user ? user.email : 'No user');
                
                if (!user) {
                    // User not logged in, redirect to login
                    // Get current path to determine correct redirect
                    const currentPath = window.location.pathname;
                    let loginPath = 'login.html';
                    
                    // Adjust path based on current location
                    if (currentPath.includes('/admin/')) {
                        loginPath = 'login.html';
                    } else if (currentPath.includes('dashboard.html')) {
                        loginPath = 'admin/login.html';
                    }
                    
                    console.log('Redirecting to:', loginPath);
                    window.location.href = loginPath;
                    return;
                }
                
                // User is logged in
                console.log('User authenticated, initializing dashboard...');
                if (typeof initializeDashboard === 'function') {
                    initializeDashboard(user);
                }
            });
        }
    }, 100);
}

// Function to get current user
function getCurrentUser() {
    return auth.currentUser;
}

// Function to check if user is authenticated
function isAuthenticated() {
    return auth && auth.currentUser !== null;
}

// Export functions
window.authFunctions = {
    getCurrentUser,
    isAuthenticated,
    checkAuthState,
    initializeLogin
};