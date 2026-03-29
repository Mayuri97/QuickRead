// ===== AUTH GUARD =====
if (!localStorage.getItem("userEmail")) {
  window.location.href = "login.html";
}

// ===== CONFIG =====
const apiKey = "cd413907efa3c389bdbe6f4d9f2569b2";
const newsContainer = document.getElementById("newsContainer");

// ===== INIT =====
window.addEventListener("DOMContentLoaded", () => {
  // Restore theme
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-theme");
    updateDarkModeLabel(true);
  }

  // Show logged-in email
  const email = localStorage.getItem("userEmail");
  if (email) {
    const el = document.getElementById("userEmailDisplay");
    if (el) el.textContent = email;
  }

  // Load default news
  loadNews("general");
  setActiveCategory(document.querySelector('.category-bar span'));
});

// ===== LOADING SPINNER =====
function showLoader() {
  newsContainer.innerHTML = `
    <div class="loader-wrap">
      <div class="spinner"></div>
      <p>Fetching latest stories…</p>
    </div>`;
}

// ===== LOAD NEWS BY CATEGORY =====
function loadNews(category, el) {
  showLoader();
  if (el) setActiveCategory(el);

  let url;
  if (category === "education") {
    url = `https://gnews.io/api/v4/search?q=education+OR+university+OR+exam&country=in&lang=en&max=9&apikey=${apiKey}`;
  } else {
    url = `https://gnews.io/api/v4/top-headlines?category=${category}&country=in&lang=en&max=9&apikey=${apiKey}`;
  }

  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error("Network error");
      return res.json();
    })
    .then(data => {
      if (data.articles && data.articles.length > 0) {
        displayNews(data.articles);
      } else {
        showNoResults("No articles found for this category.");
      }
    })
    .catch(() => showNoResults("Failed to load news. Please check your connection."));
}

// ===== SEARCH NEWS =====
function searchNews() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) return;

  showLoader();
  clearActiveCategory();

  const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&country=in&lang=en&max=9&apikey=${apiKey}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.articles && data.articles.length > 0) {
        displayNews(data.articles);
      } else {
        showNoResults(`No results found for "${query}".`);
      }
    })
    .catch(() => showNoResults("Search failed. Please try again."));
}

// Enter key triggers search
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("searchInput");
  if (input) {
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") searchNews();
    });
  }
});

// ===== DISPLAY NEWS =====
function displayNews(articles) {
  newsContainer.innerHTML = "";
  const filtered = articles.filter(a => a.image);

  if (filtered.length === 0) {
    showNoResults("No articles with images available.");
    return;
  }

  filtered.forEach((article, i) => {
    const safeTitle = article.title.replace(/'/g, "\\'").replace(/"/g, "&quot;");
    const safeUrl   = article.url.replace(/'/g, "\\'");
    const safeImg   = (article.image || "").replace(/'/g, "\\'");

    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${i * 60}ms`;
    card.innerHTML = `
      <img src="${article.image}" alt="${safeTitle}" loading="lazy" onerror="this.parentElement.style.display='none'">
      <div class="card-content">
        <h3>${article.title}</h3>
        <div class="card-actions">
          <i class="fa-regular fa-heart" title="Like" onclick="toggleLike(this)"></i>
          <i class="fa-regular fa-bookmark" title="Save" onclick="saveArticle('${safeTitle}', '${safeUrl}', '${safeImg}', this)"></i>
          <a href="${article.url}" target="_blank" class="read-btn">Read →</a>
        </div>
      </div>`;
    newsContainer.appendChild(card);
  });
}

function showNoResults(msg) {
  newsContainer.innerHTML = `<div class="no-results"><i class="fa-regular fa-newspaper" style="font-size:2rem;margin-bottom:12px;display:block;"></i>${msg}</div>`;
}

// ===== LIKE TOGGLE =====
function toggleLike(el) {
  el.classList.toggle("fa-solid");
  el.classList.toggle("fa-regular");
  el.style.color = el.classList.contains("fa-solid") ? "#ef4444" : "";
}

// ===== SAVE ARTICLE =====
function saveArticle(title, url, image, iconEl) {
  let savedNews = JSON.parse(localStorage.getItem("savedQuickRead")) || [];
  const exists = savedNews.some(a => a.url === url);

  if (!exists) {
    savedNews.push({ title, url, image });
    localStorage.setItem("savedQuickRead", JSON.stringify(savedNews));
    if (iconEl) {
      iconEl.classList.replace("fa-regular", "fa-solid");
      iconEl.style.color = "#3b82f6";
    }
  } else {
    // Unsave
    savedNews = savedNews.filter(a => a.url !== url);
    localStorage.setItem("savedQuickRead", JSON.stringify(savedNews));
    if (iconEl) {
      iconEl.classList.replace("fa-solid", "fa-regular");
      iconEl.style.color = "";
    }
  }
}

// ===== LOAD SAVED =====
function loadSaved() {
  clearActiveCategory();
  const saved = JSON.parse(localStorage.getItem("savedQuickRead")) || [];
  newsContainer.innerHTML = "";

  if (saved.length === 0) {
    showNoResults("You haven't saved any articles yet.");
    return;
  }

  saved.forEach((article, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${i * 60}ms`;
    card.innerHTML = `
      ${article.image ? `<img src="${article.image}" alt="${article.title}" loading="lazy">` : ""}
      <div class="card-content">
        <h3>${article.title}</h3>
        <div class="card-actions">
          <i class="fa-solid fa-bookmark" style="color:#3b82f6" title="Saved"></i>
          <a href="${article.url}" target="_blank" class="read-btn">Read →</a>
        </div>
      </div>`;
    newsContainer.appendChild(card);
  });
}

// ===== DARK MODE =====
function toggleDarkMode() {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  updateDarkModeLabel(isDark);
}

function updateDarkModeLabel(isDark) {
  const label = document.getElementById("darkModeLabel");
  if (label) label.textContent = isDark ? "Light Mode" : "Dark Mode";
}

// ===== PROFILE DROPDOWN =====
function toggleProfileMenu() {
  const dropdown = document.getElementById("profileDropdown");
  if (!dropdown) return;
  const isOpen = dropdown.style.display === "block";
  dropdown.style.display = isOpen ? "none" : "block";
}

window.addEventListener("click", function (e) {
  if (!e.target.matches(".profile-icon") && !e.target.closest(".profile-dropdown")) {
    const dropdown = document.getElementById("profileDropdown");
    if (dropdown) dropdown.style.display = "none";
  }
});

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem("isLoggedIn");
  window.location.href = "login.html";
}

// ===== CATEGORY ACTIVE STATE =====
function setActiveCategory(el) {
  if (!el) return;
  document.querySelectorAll(".category-bar span").forEach(s => s.classList.remove("active"));
  el.classList.add("active");
}

function clearActiveCategory() {
  document.querySelectorAll(".category-bar span").forEach(s => s.classList.remove("active"));
}
