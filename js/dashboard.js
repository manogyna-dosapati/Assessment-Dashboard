// Manogyna Portal - Simplified Dashboard SPA Script

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. AuthGuard - Verify active session
  const raw_user = localStorage.getItem('currentUser');
  if (!raw_user || localStorage.getItem('isLoggedIn') !== 'true') {
    window.location.replace('index.html');
    return;
  }

  const current_user = JSON.parse(raw_user);
  const user_email = current_user.email;

  // 2. Setup profile header
  const header_user_name = document.getElementById('user_name');
  const header_user_avatar = document.getElementById('user_avatar');

  if (header_user_name) header_user_name.textContent = current_user.name;
  if (header_user_avatar) {
    header_user_avatar.textContent = current_user.name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'EM';
  }

  // 3. Tab Routing Logic
  const menu_items = document.querySelectorAll('.sidebar-menu .menu-item');
  const tabs = document.querySelectorAll('.tab-content');

  function switch_tab(tab_id) {
    tabs.forEach(tab => tab.classList.remove('active'));
    menu_items.forEach(item => item.classList.remove('active'));

    const target_tab = document.getElementById(`${tab_id}-tab`);
    const target_menu_item = document.querySelector(`.sidebar-menu [data-tab="${tab_id}"]`);

    if (target_tab) target_tab.classList.add('active');
    if (target_menu_item) target_menu_item.classList.add('active');

    // Trigger news fetch when switching to news tab
    if (tab_id === 'news') {
      fetch_tech_news();
    }
  }

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'tasks';
    if (['tasks', 'news', 'settings'].includes(hash)) {
      switch_tab(hash);
    }
  });

  menu_items.forEach(item => {
    item.addEventListener('click', () => {
      const tab_id = item.getAttribute('data-tab');
      window.location.hash = `#${tab_id}`;
      close_mobile_sidebar();
    });
  });

  // Load initial tab
  const initial_hash = window.location.hash.replace('#', '') || 'tasks';
  if (['tasks', 'news', 'settings'].includes(initial_hash)) {
    switch_tab(initial_hash);
  } else {
    window.location.hash = '#tasks';
  }

  // 4. Live System Clock
  const live_clock = document.getElementById('live_clock');
  function update_time() {
    const now = new Date();
    const options = { 
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true 
    };
    if (live_clock) live_clock.textContent = now.toLocaleDateString('en-US', options).replace(',', '');
  }
  update_time();
  setInterval(update_time, 1000);

  // 5. Mobile Responsive Sidebar Drawer
  const menu_toggle_btn = document.getElementById('menu_toggle_btn');
  const sidebar = document.getElementById('sidebar');
  const sidebar_overlay = document.getElementById('sidebar_overlay');

  function open_mobile_sidebar() {
    sidebar.classList.add('open');
    sidebar_overlay.classList.add('active');
  }

  function close_mobile_sidebar() {
    sidebar.classList.remove('open');
    sidebar_overlay.classList.remove('active');
  }

  if (menu_toggle_btn) menu_toggle_btn.addEventListener('click', open_mobile_sidebar);
  if (sidebar_overlay) sidebar_overlay.addEventListener('click', close_mobile_sidebar);

  // 6. Task Manager CRUD Logic
  const task_list = document.getElementById('task_list');
  const add_task_form = document.getElementById('add_task_form');
  const task_input = document.getElementById('task_input');
  const filter_buttons = document.querySelectorAll('.btn-filter');
  const btn_clear_completed = document.getElementById('clear_completed_btn');

  let tasks = [];
  let current_filter = 'all';

  function load_tasks() {
    try {
      const stored = localStorage.getItem(`tasks_${user_email}`);
      tasks = stored ? JSON.parse(stored) : [];
    } catch (e) {
      tasks = [];
    }
  }

  // save tasks
  function save_tasks() {
    localStorage.setItem(`tasks_${user_email}`, JSON.stringify(tasks));
  }

  function render_tasks() {
    if (!task_list) return;
    task_list.innerHTML = '';

    let filtered_tasks = tasks;
    if (current_filter === 'pending') filtered_tasks = tasks.filter(t => !t.completed);
    if (current_filter === 'completed') filtered_tasks = tasks.filter(t => t.completed);

    if (filtered_tasks.length === 0) {
      task_list.innerHTML = `<p style="text-align:center; padding: 20px; color: var(--text-muted); font-size: 13.5px;">No ${current_filter !== 'all' ? current_filter : ''} tasks found.</p>`;
      return;
    }

    filtered_tasks.forEach(task => {
      const item = document.createElement('div');
      item.className = `task-item ${task.completed ? 'completed' : ''}`;

      item.innerHTML = `
        <div class="task-item-left">
          <input type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Toggle task state">
          <span class="task-text">${escape_html(task.text)}</span>
        </div>
        <button class="btn-delete-task" aria-label="Delete task">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
      `;

      item.querySelector('input[type="checkbox"]').addEventListener('change', () => {
        task.completed = !task.completed;
        save_tasks();
        render_tasks();
      });

      item.querySelector('.btn-delete-task').addEventListener('click', () => {
        tasks = tasks.filter(t => t.id !== task.id);
        save_tasks();
        render_tasks();
      });

      task_list.appendChild(item);
    });
  }

  if (add_task_form) {
    add_task_form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = task_input.value.trim();
      if (!val) return;
      tasks.unshift({ id: Date.now(), text: val, completed: false });
      save_tasks();
      render_tasks();
      task_input.value = '';
    });
  }

  filter_buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      filter_buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      current_filter = btn.getAttribute('data-filter');
      render_tasks();
    });
  });

  if (btn_clear_completed) {
    btn_clear_completed.addEventListener('click', () => {
      tasks = tasks.filter(t => !t.completed);
      save_tasks();
      render_tasks();
    });
  }

  // 7. Tech News API Fetcher (Dev.to API integration)
  const news_grid = document.getElementById('news_grid');
  const news_loading = document.getElementById('news_loading');
  const news_error = document.getElementById('news_error');
  let news_loaded = false;

  async function fetch_tech_news() {
    if (news_loaded) return; // cache loaded tab content
    
    if (news_loading) news_loading.style.display = 'flex';
    if (news_error) news_error.style.display = 'none';
    if (news_grid) news_grid.innerHTML = '';

    try {
      const response = await fetch('https://dev.to/api/articles?per_page=20');
      if (!response.ok) throw new Error('API request failed');
      const all_articles = await response.json();
      
      // Filter out articles that do not have a cover image, then take the first 6
      const articles_with_images = all_articles.filter(article => article.cover_image).slice(0, 6);
      
      if (articles_with_images.length < 3) throw new Error('Too few image articles');

      if (news_loading) news_loading.style.display = 'none';
      render_news_cards(articles_with_images);
      news_loaded = true;
    } catch (err) {
      console.warn('News API failed, loading local fallback articles:', err);
      if (news_loading) news_loading.style.display = 'none';
      
      const fallback_articles = [
        {
          title: "How I made a Rust hot path 27x faster, and the AI fix I refused to merge",
          description: "A deep dive into profile-guided optimization and why standard compiler optimizations sometimes miss the hot path in high-performance network queues.",
          cover_image: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&auto=format&fit=crop&q=60",
          url: "https://dev.to",
          user: { name: "Zach" }
        },
        {
          title: "The Myth of the Post-Documentation Era",
          description: "Why code comments and architecture diagrams are more critical than ever in the age of generative AI assistance and microservice sprawl.",
          cover_image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=60",
          url: "https://dev.to",
          user: { name: "Ben Halpern" }
        },
        {
          title: "I Finally Built the Dev Opportunity Radar Website",
          description: "A developer portal designed to query real-time tech opportunities, aggregate remote job postings, and map global salary trends.",
          cover_image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60",
          url: "https://dev.to",
          user: { name: "Hemapriya" }
        },
        {
          title: "Understanding CSS Subgrid and Container Queries",
          description: "Learn how modern layout techniques solve complex alignment problems without requiring heavy JS resize observers or style overrides.",
          cover_image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=60",
          url: "https://dev.to",
          user: { name: "Sarah Drasner" }
        },
        {
          title: "Why We Switched Our Core APIs from Node.js to Go",
          description: "An engineering post-mortem detailing how a startup reduced server memory usage by 70% and lowered latency spikes by migrating to Go.",
          cover_image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60",
          url: "https://dev.to",
          user: { name: "Aris Thorne" }
        },
        {
          title: "Securing Frontend Apps: A Practical 2026 Checklist",
          description: "From Content Security Policies (CSP) to secure HTTP-only cookie handlers, here is how to protect your modern single-page apps.",
          cover_image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=60",
          url: "https://dev.to",
          user: { name: "Elena Rostova" }
        }
      ];

      render_news_cards(fallback_articles);
      news_loaded = true;
    }
  }

  function render_news_cards(articles_list) {
    if (!news_grid) return;
    news_grid.innerHTML = '';
    articles_list.forEach(article => {
      const card = document.createElement('article');
      card.className = 'news-card';
      card.innerHTML = `
        <img src="${article.cover_image}" alt="${escape_html(article.title)}" class="news-card-img" loading="lazy">
        <div class="news-card-content">
          <h3 class="news-card-title">${escape_html(article.title)}</h3>
          <p class="news-card-desc">${escape_html(article.description || 'No description available.')}</p>
        </div>
        <div class="news-card-footer">
          <span>By ${escape_html(article.user.name)}</span>
          <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="news-link">Read article</a>
        </div>
      `;
      news_grid.appendChild(card);
    });
  }

  // 8. Settings Visual Theme and Revoke Action
  const theme_toggler = document.getElementById('theme_toggler');
  const btn_reset_database = document.getElementById('btn_reset_database');

  // Load theme preference
  const is_dark = localStorage.getItem('themePreference') === 'dark';
  if (theme_toggler) {
    theme_toggler.checked = is_dark;
    theme_toggler.addEventListener('change', () => {
      if (theme_toggler.checked) {
        document.documentElement.classList.add('dark-theme');
        localStorage.setItem('themePreference', 'dark');
      } else {
        document.documentElement.classList.remove('dark-theme');
        localStorage.setItem('themePreference', 'light');
      }
    });
  }

  if (btn_reset_database) {
    btn_reset_database.addEventListener('click', () => {
      const c1 = confirm("WARNING: This will clear all registered user accounts, custom tasks, and settings stored in LocalStorage. Proceed?");
      if (c1) {
        const c2 = confirm("Confirming database scrub: This action is irreversible. Proceed?");
        if (c2) {
          localStorage.clear();
          alert("Database successfully reset. Redirecting to access portal.");
          window.location.replace('index.html');
        }
      }
    });
  }

  // Logout controls
  const header_logout_btn = document.getElementById('header_logout_btn');
  const sidebar_logout_btn = document.getElementById('sidebar_logout_btn');

  function perform_logout() {
    if (confirm("Are you sure you want to log out?")) {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('currentUser');
      window.location.replace('index.html');
    }
  }

  if (header_logout_btn) header_logout_btn.addEventListener('click', perform_logout);
  if (sidebar_logout_btn) sidebar_logout_btn.addEventListener('click', perform_logout);

  // Helper function to escape HTML markup
  function escape_html(str) {
    if (!str) return '';
    return str.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Initial startup execution
  load_tasks();
  render_tasks();
});
