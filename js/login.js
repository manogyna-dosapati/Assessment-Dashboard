// Manogyna Portal - Login & Sign up handlers

document.addEventListener('DOMContentLoaded', () => {
  const portal_title = document.getElementById('portal_title');
  const portal_subtitle = document.getElementById('portal_subtitle');
  
  const login_form = document.getElementById('login_form');
  const signup_form = document.getElementById('signup_form');
  
  const to_signup = document.getElementById('switch_to_signup');
  const to_login = document.getElementById('switch_to_login');
  
  const error_banner = document.getElementById('error_banner');
  const error_message = document.getElementById('error_message');
  
  const success_banner = document.getElementById('success_banner');
  const success_message = document.getElementById('success_message');

  // redirect if already logged in
  if (localStorage.getItem('isLoggedIn') === 'true' && localStorage.getItem('currentUser')) {
    window.location.replace('dashboard.html');
    return;
  }

  // initialize mock db with a demo account if not set
  let registered_users = [];
  try {
    const stored = localStorage.getItem('registeredUsers');
    if (stored) {
      registered_users = JSON.parse(stored);
    } else {
      registered_users = [
        {
          name: 'Demo User',
          email: 'demo@manogyna.com',
          password: 'Password@123',
          role: 'Software Engineer Intern'
        }
      ];
      localStorage.setItem('registeredUsers', JSON.stringify(registered_users));
    }
  } catch (err) {
    console.error('db init error:', err);
  }

  // alert message handlers
  function show_error(msg) {
    hide_banners();
    error_message.textContent = msg;
    error_banner.classList.add('show');
  }

  // success message handlers
  function show_success(msg) {
    hide_banners();
    success_message.textContent = msg;
    success_banner.classList.add('show');
  }

  function hide_banners() {
    error_banner.classList.remove('show');
    success_banner.classList.remove('show');
  }

  function check_email(email) {
    const email_regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return email_regex.test(email);
  }

  // switch between login and signup views
  function toggle_signup() {
    hide_banners();
    login_form.classList.remove('active');
    signup_form.classList.add('active');
    portal_title.textContent = 'Create Account';
    portal_subtitle.textContent = 'Please fill out the details to register as an employee.';
  }

  function toggle_login() {
    hide_banners();
    signup_form.classList.remove('active');
    login_form.classList.add('active');
    portal_title.textContent = 'Welcome Back';
    portal_subtitle.textContent = 'Please enter your credentials to access the workspace.';
  }

  if (to_signup) to_signup.addEventListener('click', toggle_signup);
  if (to_login) to_login.addEventListener('click', toggle_login);

  // eye toggler for passwords
  const toggle_password_btns = document.querySelectorAll('.toggle-password');
  toggle_password_btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target_id = btn.getAttribute('data-target');
      const input_field = document.getElementById(target_id);
      const eye_open_icon = btn.querySelector('.eye-open');
      const eye_closed_icon = btn.querySelector('.eye-closed');

      if (input_field) {
        const is_password = input_field.getAttribute('type') === 'password';
        if (is_password) {
          input_field.setAttribute('type', 'text');
          eye_open_icon.style.display = 'none';
          eye_closed_icon.style.display = 'block';
          btn.setAttribute('aria-label', 'Hide password');
        } else {
          input_field.setAttribute('type', 'password');
          eye_open_icon.style.display = 'block';
          eye_closed_icon.style.display = 'none';
          btn.setAttribute('aria-label', 'Show password');
        }
      }
    });
  });

  // sign in handler
  login_form.addEventListener('submit', (e) => {
    e.preventDefault();
    hide_banners();

    const email_val = document.getElementById('email').value.trim();
    const password_val = document.getElementById('password').value;

    if (!email_val) {
      show_error('Please enter your email address.');
      document.getElementById('email').focus();
      return;
    }
    if (!check_email(email_val)) {
      show_error('Please enter a valid email format (e.g., name@company.com).');
      document.getElementById('email').focus();
      return;
    }
    if (!password_val) {
      show_error('Please enter your password.');
      document.getElementById('password').focus();
      return;
    }

    const matched_user = registered_users.find(
      user => user.email.toLowerCase() === email_val.toLowerCase() && user.password === password_val
    );

    if (matched_user) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUser', JSON.stringify({
        name: matched_user.name,
        email: matched_user.email,
        role: matched_user.role || 'Junior Associate'
      }));
      window.location.href = 'dashboard.html';
    } else {
      show_error('Incorrect email or password. Please verify credentials or sign up.');
    }
  });

  // registration handler
  signup_form.addEventListener('submit', (e) => {
    e.preventDefault();
    hide_banners();

    const name_val = document.getElementById('signup_name').value.trim();
    const email_val = document.getElementById('signup_email').value.trim();
    const password_val = document.getElementById('signup_password').value;
    const confirm_password_val = document.getElementById('signup_confirm_password').value;

    if (!name_val) {
      show_error('Please enter your full name.');
      document.getElementById('signup_name').focus();
      return;
    }
    if (!email_val) {
      show_error('Please enter an email address.');
      document.getElementById('signup_email').focus();
      return;
    }
    if (!check_email(email_val)) {
      show_error('Please enter a valid email format.');
      document.getElementById('signup_email').focus();
      return;
    }
    if (!password_val) {
      show_error('Please create a password.');
      document.getElementById('signup_password').focus();
      return;
    }
    const password_regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!password_regex.test(password_val)) {
      show_error('Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).');
      document.getElementById('signup_password').focus();
      return;
    }
    if (password_val !== confirm_password_val) {
      show_error('Confirm password does not match. Please re-enter.');
      document.getElementById('signup_confirm_password').focus();
      return;
    }

    // prevent duplicate accounts
    const email_exists = registered_users.some(
      user => user.email.toLowerCase() === email_val.toLowerCase()
    );

    if (email_exists) {
      show_error('This email is already registered. Please Log In instead.');
      return;
    }

    const new_user = {
      name: name_val,
      email: email_val,
      password: password_val,
      role: 'Software Engineer Intern'
    };

    registered_users.push(new_user);
    localStorage.setItem('registeredUsers', JSON.stringify(registered_users));

    show_success(`Registration successful! Account registered for ${name_val}.`);
    signup_form.reset();

    document.getElementById('email').value = email_val;
    document.getElementById('password').value = '';

    setTimeout(() => {
      toggle_login();
      show_success('Account registered. Please enter your password to log in.');
    }, 1500);
  });
});
