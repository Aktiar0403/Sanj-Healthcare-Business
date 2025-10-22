// Authentication System for Sanj Business Manager
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isInitialized = false;
        this.init();
    }

    async init() {
        try {
            // Wait for Firebase to be ready
            if (typeof auth === 'undefined') {
                console.log('⏳ Waiting for Firebase auth...');
                setTimeout(() => this.init(), 100);
                return;
            }

            // Listen for auth state changes
            auth.onAuthStateChanged((user) => {
                this.handleAuthStateChange(user);
            });

            this.isInitialized = true;
            console.log('🔐 Auth Manager initialized successfully');
        } catch (error) {
            console.error('❌ Auth Manager initialization failed:', error);
        }
    }

    handleAuthStateChange(user) {
        this.currentUser = user;
        
        if (user) {
            // User is signed in
            console.log('✅ User signed in:', user.email);
            this.showMainApp();
            this.updateUserInfo(user);
            this.setupUserData(user);
        } else {
            // User is signed out
            console.log('🚪 User signed out');
            this.showAuthScreen();
            this.clearUserData();
        }
    }

    showAuthScreen() {
        const authScreen = document.getElementById('auth-screen');
        const mainScreen = document.getElementById('main-screen');
        
        if (authScreen && mainScreen) {
            authScreen.classList.add('active');
            mainScreen.classList.remove('active');
            document.body.classList.remove('app-loaded');
        }
    }

    showMainApp() {
        const authScreen = document.getElementById('auth-screen');
        const mainScreen = document.getElementById('main-screen');
        
        if (authScreen && mainScreen) {
            authScreen.classList.remove('active');
            mainScreen.classList.add('active');
            document.body.classList.add('app-loaded');
            
            // Update current date
            this.updateCurrentDate();
        }
    }

    updateUserInfo(user) {
        const userEmailElement = document.getElementById('user-email');
        if (userEmailElement) {
            userEmailElement.textContent = user.email;
        }
    }

    updateCurrentDate() {
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            dateElement.textContent = now.toLocaleDateString('en-IN', options);
        }
    }

    async setupUserData(user) {
        try {
            // Initialize user-specific data in Firestore
            const userRef = db.collection('users').doc(user.uid);
            const userDoc = await userRef.get();
            
            if (!userDoc.exists) {
                // Create user document if it doesn't exist
                await userRef.set({
                    email: user.email,
                    displayName: user.displayName || '',
                    businessName: '',
                    phoneNumber: user.phoneNumber || '',
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                    preferences: {
                        currency: 'INR',
                        language: 'en',
                        notifications: true
                    }
                });
                console.log('👤 New user document created');
            } else {
                // Update last login time
                await userRef.update({
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        } catch (error) {
            console.error('Error setting up user data:', error);
        }
    }

    clearUserData() {
        // Clear any sensitive data from memory
        this.currentUser = null;
    }

    async login(email, password) {
        try {
            this.showMessage('Signing in...', 'info');
            
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            
            // Log successful login
            console.log('✅ Login successful for:', email);
            this.showMessage('Welcome back! Redirecting...', 'success');
            
            return userCredential;
        } catch (error) {
            console.error('❌ Login error:', error);
            this.handleAuthError(error);
            throw error;
        }
    }

    async signup(email, password) {
        try {
            this.showMessage('Creating your account...', 'info');
            
            // Validate email format
            if (!this.isValidEmail(email)) {
                throw new Error('auth/invalid-email');
            }

            // Validate password strength
            if (!this.isValidPassword(password)) {
                throw new Error('auth/weak-password');
            }

            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            
            // Send email verification
            await this.sendEmailVerification(userCredential.user);
            
            console.log('✅ Signup successful for:', email);
            this.showMessage('Account created! Please check your email for verification.', 'success');
            
            return userCredential;
        } catch (error) {
            console.error('❌ Signup error:', error);
            this.handleAuthError(error);
            throw error;
        }
    }

    async sendEmailVerification(user) {
        try {
            await user.sendEmailVerification({
                url: window.location.origin,
                handleCodeInApp: true
            });
            console.log('📧 Verification email sent');
        } catch (error) {
            console.error('Error sending verification email:', error);
        }
    }

    async logout() {
        try {
            this.showMessage('Signing out...', 'info');
            
            await auth.signOut();
            
            console.log('✅ Logout successful');
            this.showMessage('Successfully signed out', 'success');
        } catch (error) {
            console.error('❌ Logout error:', error);
            this.showMessage('Logout failed. Please try again.', 'error');
        }
    }

    async resetPassword(email) {
        try {
            if (!email) {
                throw new Error('Please enter your email address');
            }

            if (!this.isValidEmail(email)) {
                throw new Error('auth/invalid-email');
            }

            await auth.sendPasswordResetEmail(email);
            this.showMessage('Password reset email sent! Check your inbox.', 'success');
        } catch (error) {
            this.handleAuthError(error);
            throw error;
        }
    }

    async updateProfile(displayName, photoURL) {
        try {
            if (!this.currentUser) {
                throw new Error('No user logged in');
            }

            await this.currentUser.updateProfile({
                displayName: displayName,
                photoURL: photoURL
            });

            this.showMessage('Profile updated successfully!', 'success');
        } catch (error) {
            console.error('Profile update error:', error);
            this.showMessage('Failed to update profile', 'error');
            throw error;
        }
    }

    handleAuthError(error) {
        let message = 'Authentication failed. Please try again.';
        
        switch (error.code) {
            case 'auth/invalid-email':
                message = 'Please enter a valid email address.';
                break;
            case 'auth/user-disabled':
                message = 'This account has been disabled. Please contact support.';
                break;
            case 'auth/user-not-found':
                message = 'No account found with this email. Please sign up first.';
                break;
            case 'auth/wrong-password':
                message = 'Incorrect password. Please try again.';
                break;
            case 'auth/email-already-in-use':
                message = 'An account with this email already exists. Please login instead.';
                break;
            case 'auth/weak-password':
                message = 'Password should be at least 6 characters long.';
                break;
            case 'auth/network-request-failed':
                message = 'Network error. Please check your internet connection.';
                break;
            case 'auth/too-many-requests':
                message = 'Too many failed attempts. Please try again later.';
                break;
            case 'auth/operation-not-allowed':
                message = 'Email/password accounts are not enabled. Please contact support.';
                break;
            default:
                message = error.message || 'An unexpected error occurred.';
        }
        
        this.showMessage(message, 'error');
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPassword(password) {
        return password && password.length >= 6;
    }

    showMessage(message, type = 'info') {
        const messageElement = document.getElementById('auth-message');
        if (messageElement) {
            messageElement.textContent = message;
            messageElement.className = `auth-message ${type}`;
            
            // Auto-hide success messages after 5 seconds
            if (type === 'success') {
                setTimeout(() => {
                    if (messageElement.textContent === message) {
                        messageElement.textContent = '';
                        messageElement.className = 'auth-message';
                    }
                }, 5000);
            }
        }
        
        // Also show notification in main app if available
        if (window.pharmaBizApp && type !== 'info') {
            window.pharmaBizApp.showNotification(message, type);
        }
    }

    // Getters for user information
    get isLoggedIn() {
        return this.currentUser !== null;
    }

    get userEmail() {
        return this.currentUser ? this.currentUser.email : null;
    }

    get userId() {
        return this.currentUser ? this.currentUser.uid : null;
    }

    get isEmailVerified() {
        return this.currentUser ? this.currentUser.emailVerified : false;
    }

    // Utility method to check auth status
    async checkAuthStatus() {
        return new Promise((resolve) => {
            const unsubscribe = auth.onAuthStateChanged((user) => {
                unsubscribe();
                resolve(!!user);
            });
        });
    }
}

// Initialize Auth Manager
const authManager = new AuthManager();

// Event Listeners for Auth UI
document.addEventListener('DOMContentLoaded', function() {
    initializeAuthEventListeners();
});

function initializeAuthEventListeners() {
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    // Login button
    if (loginBtn) {
        loginBtn.addEventListener('click', handleLogin);
    }
    
    // Signup button
    if (signupBtn) {
        signupBtn.addEventListener('click', handleSignup);
    }
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Enter key support for login/signup
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const activeAuthBtn = document.querySelector('#auth-screen.active #login-btn, #auth-screen.active #signup-btn');
                if (activeAuthBtn) {
                    activeAuthBtn.click();
                }
            }
        });
    }

    // Email input validation
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !authManager.isValidEmail(email)) {
                authManager.showMessage('Please enter a valid email address', 'error');
            }
        });
    }

    // Password input validation
    if (passwordInput) {
        passwordInput.addEventListener('blur', function() {
            const password = this.value;
            if (password && !authManager.isValidPassword(password)) {
                authManager.showMessage('Password must be at least 6 characters', 'error');
            }
        });
    }

    // Mobile menu handlers
    initializeMobileMenu();
}

function initializeMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileClose = document.getElementById('mobile-close');

    if (mobileMenuToggle && mobileNav) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileNav.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (mobileClose && mobileNav) {
        mobileClose.addEventListener('click', () => {
            mobileNav.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Close mobile nav when clicking on overlay
    if (mobileNav) {
        mobileNav.addEventListener('click', (e) => {
            if (e.target === mobileNav) {
                mobileNav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // Mobile nav items
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.getAttribute('data-tab');
            if (tab && window.navigationManager) {
                window.navigationManager.showTab(tab);
                mobileNav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
}

async function handleLogin() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        authManager.showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (!authManager.isValidEmail(email)) {
        authManager.showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    try {
        await authManager.login(email, password);
    } catch (error) {
        // Error is already handled in AuthManager
    }
}

async function handleSignup() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        authManager.showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (!authManager.isValidEmail(email)) {
        authManager.showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    if (!authManager.isValidPassword(password)) {
        authManager.showMessage('Password must be at least 6 characters', 'error');
        return;
    }
    
    try {
        await authManager.signup(email, password);
    } catch (error) {
        // Error is already handled in AuthManager
    }
}

async function handleLogout() {
    // Confirm logout
    if (confirm('Are you sure you want to logout?')) {
        await authManager.logout();
    }
}

// Password reset functionality (can be triggered from UI)
async function handlePasswordReset() {
    const email = prompt('Please enter your email address for password reset:');
    if (email) {
        try {
            await authManager.resetPassword(email);
        } catch (error) {
            // Error is already handled in AuthManager
        }
    }
}

// Export for use in other modules
window.authManager = authManager;

// Global auth helper functions
window.sanjAuth = {
    login: handleLogin,
    signup: handleSignup,
    logout: handleLogout,
    resetPassword: handlePasswordReset,
    getCurrentUser: () => authManager.currentUser,
    isAuthenticated: () => authManager.isLoggedIn
};