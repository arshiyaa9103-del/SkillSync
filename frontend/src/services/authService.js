import { api } from './api';

const AUTH_STORAGE_KEY = 'skillsync_auth';
const TOKEN_STORAGE_KEY = 'skillsync_auth_token';

// Demo credentials for quick-fill / presentation testing
export const DEMO_CREDENTIALS = {
  email: 'AARAVMEHTA@GMAIL.COM',
  password: 'SYNC@1234'
};

export const authService = {
  // Get current logged-in user and authentication status
  getAuthState() {
    try {
      const data = localStorage.getItem(AUTH_STORAGE_KEY);
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed && parsed.isAuthenticated) {
          return {
            isAuthenticated: true,
            userId: parsed.userId,
            email: parsed.email,
            user: parsed.user,
            token: token || parsed.token || null
          };
        }
      }
    } catch {
      // Fallback on parse error
    }

    return {
      isAuthenticated: false,
      userId: null,
      email: null,
      user: null,
      token: null
    };
  },

  getToken() {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  },

  // Perform login via real backend API
  async login(email, password) {
    if (!email || !password) {
      return { user: null, error: 'Please enter both email and password.' };
    }

    const res = await api.post('/auth/login', {
      email: email.trim(),
      password
    });

    if (res.data && res.data.success && res.data.user) {
      const token = res.data.token || null;
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
      const authData = {
        isAuthenticated: true,
        userId: res.data.user.id,
        email: res.data.user.email,
        user: res.data.user,
        token
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      return { user: res.data.user, token, error: null };
    }

    return {
      user: null,
      error: res.error || res.data?.error || 'Invalid email or password.'
    };
  },

  // Perform sign up via real backend API
  async signup(formData) {
    const {
      fullName,
      email,
      password,
      confirmPassword,
      university,
      course,
      year,
      branch,
      primaryRole,
      skills,
      agreedToTerms
    } = formData;

    // Client-side validations
    if (!fullName || !email || !password || !confirmPassword || !university || !course || !year || !branch) {
      return { user: null, error: 'Please fill in all required fields.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { user: null, error: 'Please enter a valid email address.' };
    }

    if (password.length < 6) {
      return { user: null, error: 'Password must be at least 6 characters long.' };
    }

    if (password !== confirmPassword) {
      return { user: null, error: 'Passwords do not match.' };
    }

    if (!agreedToTerms) {
      return { user: null, error: 'You must agree to the SkillSync terms and privacy policy.' };
    }

    // Call real backend API
    const res = await api.post('/auth/signup', formData);

    if (res.data && res.data.success && res.data.user) {
      const token = res.data.token || null;
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
      const authData = {
        isAuthenticated: true,
        userId: res.data.user.id,
        email: res.data.user.email,
        user: res.data.user,
        token
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      return { user: res.data.user, token, error: null };
    }

    return {
      user: null,
      error: res.error || res.data?.error || 'Failed to create account.'
    };
  },

  // Perform logout
  logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return { success: true };
  }
};
