(function () {
  'use strict';

  // ==========================================================================
  // DOM Elements Selection
  // ==========================================================================
  const docHtml = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const emailError = document.getElementById('email-error');
  const passwordError = document.getElementById('password-error');
  const passwordToggle = document.getElementById('password-toggle');
  const submitBtn = document.getElementById('submit-btn');
  const submitBtnText = submitBtn.querySelector('.btn-text');
  const submitSpinner = submitBtn.querySelector('.spinner');
  const toastContainer = document.getElementById('toast-container');
  const loginCard = document.querySelector('.login-card');

  // SVG Icons mapped for XSS-safe DOMParser injection
  const svgIcons = {
    checkCircle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    alertTriangle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    closeX: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
  };

  // ==========================================================================
  // Theme Management
  // ==========================================================================
  function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      docHtml.setAttribute('data-theme', savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const theme = prefersDark ? 'dark' : 'light';
      docHtml.setAttribute('data-theme', theme);
    }
  }

  function toggleTheme() {
    const currentTheme = docHtml.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    docHtml.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  }

  themeToggleBtn.addEventListener('click', toggleTheme);
  initTheme();

  // ==========================================================================
  // Password Visibility Toggle
  // ==========================================================================
  passwordToggle.addEventListener('click', function () {
    const isPassword = passwordInput.getAttribute('type') === 'password';
    passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
    passwordToggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    passwordToggle.setAttribute('aria-pressed', isPassword ? 'true' : 'false');
    
    // Toggle icon views
    const openIcon = passwordToggle.querySelector('.eye-open-icon');
    const closedIcon = passwordToggle.querySelector('.eye-closed-icon');
    
    if (isPassword) {
      openIcon.classList.add('hidden');
      closedIcon.classList.remove('hidden');
    } else {
      openIcon.classList.remove('hidden');
      closedIcon.classList.add('hidden');
    }
  });

  // ==========================================================================
  // Dynamic Input Validation
  // ==========================================================================
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  function validateEmail() {
    const val = emailInput.value.trim();
    if (!val) {
      showError(emailInput, emailError, 'Email address is required.');
      return false;
    }
    if (!emailRegex.test(val)) {
      showError(emailInput, emailError, 'Please enter a valid email address.');
      return false;
    }
    clearError(emailInput, emailError);
    return true;
  }

  function validatePassword() {
    const val = passwordInput.value;
    if (!val) {
      showError(passwordInput, passwordError, 'Password is required.');
      return false;
    }
    if (val.length < 8) {
      showError(passwordInput, passwordError, 'Password must be at least 8 characters long.');
      return false;
    }
    clearError(passwordInput, passwordError);
    return true;
  }

  function showError(inputEl, errorEl, message) {
    inputEl.classList.add('invalid');
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  }

  function clearError(inputEl, errorEl) {
    inputEl.classList.remove('invalid');
    errorEl.classList.remove('visible');
    errorEl.textContent = '';
  }

  // Real-time blur validation
  emailInput.addEventListener('blur', validateEmail);
  passwordInput.addEventListener('blur', validatePassword);

  // Clear errors on input
  emailInput.addEventListener('input', function() {
    if (emailInput.classList.contains('invalid')) {
      validateEmail();
    }
  });
  passwordInput.addEventListener('input', function() {
    if (passwordInput.classList.contains('invalid')) {
      validatePassword();
    }
  });

  // ==========================================================================
  // Toast Alert Notification System (XSS-Safe DOM Creation)
  // ==========================================================================
  function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.classList.add('toast', `toast-${type}`);
    
    // Create and insert type icon
    const iconContainer = document.createElement('div');
    iconContainer.classList.add('toast-icon');
    const parser = new DOMParser();
    const iconSvgStr = type === 'success' ? svgIcons.checkCircle : svgIcons.alertTriangle;
    const parsedSvgDoc = parser.parseFromString(iconSvgStr, 'image/svg+xml');
    iconContainer.appendChild(parsedSvgDoc.documentElement);
    toast.appendChild(iconContainer);
    
    // Create text elements
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('toast-content');
    
    const titleEl = document.createElement('div');
    titleEl.classList.add('toast-title');
    titleEl.textContent = title;
    
    const messageEl = document.createElement('div');
    messageEl.classList.add('toast-message');
    messageEl.textContent = message;
    
    contentDiv.appendChild(titleEl);
    contentDiv.appendChild(messageEl);
    toast.appendChild(contentDiv);
    
    // Create close button
    const closeBtn = document.createElement('button');
    closeBtn.classList.add('toast-close');
    closeBtn.setAttribute('aria-label', 'Close notification');
    const parsedCloseDoc = parser.parseFromString(svgIcons.closeX, 'image/svg+xml');
    closeBtn.appendChild(parsedCloseDoc.documentElement);
    
    closeBtn.addEventListener('click', function() {
      dismissToast(toast);
    });
    toast.appendChild(closeBtn);
    
    // Append to container
    toastContainer.appendChild(toast);
    
    // Trigger transition
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
    
    // Auto dismiss
    const autoDismissTimer = setTimeout(() => {
      dismissToast(toast);
    }, 5000);
    
    // Store timer on element to cancel if manual dismiss occurs
    toast.dataset.timerId = autoDismissTimer;
  }

  function dismissToast(toast) {
    if (toast.dataset.timerId) {
      clearTimeout(parseInt(toast.dataset.timerId, 10));
    }
    toast.classList.remove('show');
    toast.addEventListener('transitionend', function() {
      toast.remove();
    });
  }

  // ==========================================================================
  // Form Submission & Mock Authentication Flow
  // ==========================================================================
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    // Trigger validations
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();

    if (!isEmailValid || !isPasswordValid) {
      // Trigger card shake feedback
      loginCard.classList.add('shake');
      
      // Haptic vibration feedback for mobile users
      if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
      
      loginCard.addEventListener('animationend', function() {
        loginCard.classList.remove('shake');
      }, { once: true });

      showToast('Validation Error', 'Please check the input requirements.', 'error');
      return;
    }

    // Secure execution: Disable inputs & set loading state
    setLoadingState(true);

    const emailVal = emailInput.value.trim();
    const pwdVal = passwordInput.value;

    // Simulate async network request
    setTimeout(function () {
      setLoadingState(false);

      // Simulate success/failure based on email context
      // User can test error state by typing 'error@example.com'
      if (emailVal === 'error@example.com') {
        showToast('Login Failed', 'Invalid credentials or access denied.', 'error');
        passwordInput.value = '';
        validatePassword();
        passwordInput.focus();
      } else {
        showToast('Success', 'Welcome! Login was successful.', 'success');
        // Clear sensitive inputs
        loginForm.reset();
        // Reset floating label triggers
        emailInput.dispatchEvent(new Event('input'));
        passwordInput.dispatchEvent(new Event('input'));
      }
    }, 2000);
  });

  function setLoadingState(isLoading) {
    if (isLoading) {
      emailInput.disabled = true;
      passwordInput.disabled = true;
      submitBtn.disabled = true;
      submitBtnText.textContent = 'Verifying...';
      submitSpinner.classList.remove('hidden');
    } else {
      emailInput.disabled = false;
      passwordInput.disabled = false;
      submitBtn.disabled = false;
      submitBtnText.textContent = 'Sign In';
      submitSpinner.classList.add('hidden');
    }
  }

  // Demonstration links hooks
  const forgotPasswordLink = document.getElementById('forgot-password');
  const signupLink = document.getElementById('signup-link');

  forgotPasswordLink.addEventListener('click', function (e) {
    e.preventDefault();
    showToast('Info Link Clicked', 'Password recovery flow is a demonstration hook.', 'success');
  });

  signupLink.addEventListener('click', function (e) {
    e.preventDefault();
    showToast('Info Link Clicked', 'Signup portal redirection is a demonstration hook.', 'success');
  });

}());
