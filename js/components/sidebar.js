import { save, read, remove, STORAGE_KEYS } from "../services/storage.js";
import { applyTheme } from "../ui/global-ui.js";
import { logout, searchTask, getSubjects } from "../services/api.js";
import { confirmAlert } from "../ui/alerts-ui.js";

const isSubpage = window.location.pathname.includes("/pages/");
const base = isSubpage ? "../" : "";
const currentPath = window.location.pathname;
const isAdmin = read(STORAGE_KEYS.user)?.role === "ADMIN";

const userNavItems = [
  {
    href: `${base}pages/tasks.html`,
    match: ["/pages/tasks.html"],
    title: "Tareas",
    icon: `<rect width="18" height="18" x="3" y="3" rx="3"></rect><path d="m9 12 2 2 4-4"></path>`
  },
  {
    href: `${base}pages/subjects.html`,
    match: ["/pages/subjects.html"],
    title: "Materias",
    icon: `<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path>`
  },
  {
    href: `${base}pages/profile.html`,
    match: ["/pages/profile.html"],
    title: "Perfil",
    icon: `<circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path>`
  },
  {
    href: `${base}pages/settings.html`,
    match: ["/pages/settings.html"],
    title: "Configuración",
    icon: `<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle>`
  }
];

const adminNavItems = [
  {
    href: `${base}pages/subjects.html`,
    match: ["/pages/subjects.html"],
    title: "Materias",
    icon: `<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path>`
  },
  {
    href: `${base}pages/careers.html`,
    match: ["/pages/careers.html"],
    title: "Carreras",
    icon: `<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"></path><path d="M22 10v6"></path><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path>`
  },
  {
    href: `${base}pages/groups.html`,
    match: ["/pages/groups.html"],
    title: "Grupos",
    icon: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>`
  },
  {
    href: `${base}pages/profile.html`,
    match: ["/pages/profile.html"],
    title: "Perfil",
    icon: `<circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path>`
  },
  {
    href: `${base}pages/settings.html`,
    match: ["/pages/settings.html"],
    title: "Configuración",
    icon: `<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle>`
  }
];

const navItems = isAdmin ? adminNavItems : userNavItems;

const linksHtml = navItems.map(({ href, match, title, icon }) => {
  const isActive = match.some((path) => currentPath.endsWith(path));
  return `
    <li>
      <a class="sidebar__navbar-item ${isActive ? "sidebar__navbar-item--active" : ""}"
         href="${isActive ? "#top" : href}"
         ${isActive ? 'aria-current="page"' : ""}
         title="${title}">
        <svg class="sidebar__icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          ${icon}
        </svg>
        <span class="sidebar__label">${title}</span>
      </a>
    </li>`;
}).join("");

const searchBarHtml = isAdmin
  ? ""
  : `
      <div class="sidebar-search" id="sidebar-search">
        <svg class="sidebar-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.3-4.3"></path>
        </svg>
        <input
          type="search"
          id="sidebar-search-input"
          class="sidebar-search__input"
          placeholder="Buscar tarea..."
          autocomplete="off"
        />
        <ul class="sidebar-search__results" hidden></ul>
      </div>`;

const template = document.createElement("template");
template.innerHTML = `
  <div class="sidebar">
    <header class="sidebar__header">
      <div class="sidebar__app-logo">
        <img class="sidebar__app-icon" src="${base}assets/img/unitasks-logo.png" alt="Logo UniTasks" width="30" height="30">
        <span class="sidebar__app-name">UniTasks</span>
      </div>
      <button class="sidebar__menu-icon" id="menu-button" type="button" aria-label="Alternar menú lateral">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect width="18" height="18" x="3" y="3" rx="3"></rect>
          <path d="M9 3v18"></path>
        </svg>
      </button>
    </header>

    <aside class="sidebar__body">
      ${searchBarHtml}

      <nav class="sidebar__nav" aria-label="Navegación principal">
        <ul class="sidebar__navbar">${linksHtml}</ul>
      </nav>

      <div class="sidebar__footer">
        <a href="#" id="logout-btn" class="sidebar__navbar-item sidebar__logout-item" title="Cerrar sesión">
          <svg class="sidebar__icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span class="sidebar__label">Cerrar sesión</span>
        </a>

        <div class="separator-line"></div>

        <button class="theme-switch" id="theme-button" type="button" aria-label="Cambiar tema claro u oscuro">
          <span class="theme-switch__info">
            <svg class="theme-switch__icon theme-switch__icon--sun" viewBox="0 0 24 24" width="18" height="18"
              fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              aria-hidden="true">
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M12 2v2"></path><path d="M12 20v2"></path>
              <path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>
              <path d="M2 12h2"></path><path d="M20 12h2"></path>
              <path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>
            </svg>
            <svg class="theme-switch__icon theme-switch__icon--moon" viewBox="0 0 24 24" width="18" height="18"
              fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
            </svg>
            <span class="sidebar__label theme-switch__label">Modo oscuro</span>
          </span>
          <span class="theme-switch__track" aria-hidden="true">
            <span class="theme-switch__thumb"></span>
          </span>
        </button>
      </div>
    </aside>
  </div>
`;

class Sidebar extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    this.appendChild(template.content.cloneNode(true));

    const menuButton = this.querySelector("#menu-button");
    const sidebarBody = this.querySelector(".sidebar__body");
    const themeButton = this.querySelector("#theme-button");
    const searchContainer = this.querySelector("#sidebar-search");
    const searchInput = this.querySelector("#sidebar-search-input");
    const logoutBtn = this.querySelector("#logout-btn");
    const isDesktop = () => window.innerWidth >= 768;

    this.searchInput = searchInput;
    this.resultsList = this.querySelector(".sidebar-search__results");
    this.currentMatches = [];
    let debounceTimer = null;

    // AVOID RELOAD ANIMATION
    const animateLayout = () => {
      document.body.classList.add("is-animating");
      setTimeout(() => document.body.classList.remove("is-animating"), 260);
    };

    // MENU ARIA-EXPANDED
    // the same class collapses the sidebar on desktop but opens the menu on mobile
    const updateMenuExpanded = () => {
      const hasClass = sidebarBody.classList.contains("sidebar__body--open");
      menuButton.setAttribute("aria-expanded", String(isDesktop() ? !hasClass : hasClass));
    };

    // SIDEBAR STATUS
    const savedCollapsed = Boolean(read(STORAGE_KEYS.sidebarCollapsed, false));
    if (isDesktop() && savedCollapsed) {
      sidebarBody.classList.add("sidebar__body--open");
    }
    updateMenuExpanded();

    // HAMBURGER MENU
    menuButton.addEventListener("click", () => {
      animateLayout();
      const isNowCollapsed = sidebarBody.classList.toggle("sidebar__body--open");
      updateMenuExpanded();
      if (isNowCollapsed) {
        this.hideSearchResults();
      }
      if (isDesktop()) {
        save(STORAGE_KEYS.sidebarCollapsed, isNowCollapsed);
      }
    });

    // SEARCH TASK (solo cuando existe la barra de búsqueda)
    if (searchInput && this.resultsList) {
      searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        const query = searchInput.value.trim();

        if (!query) {
          this.hideSearchResults();
          return;
        }

        debounceTimer = setTimeout(() => this.searchATask(query), 250);
      });

      searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          clearTimeout(debounceTimer);
          const query = searchInput.value.trim();
          if (query) {
            this.searchATask(query);
          }
        }
      });

      // MOSTRAR RESULTADOS
      this.resultsList.addEventListener("click", async (e) => {
        const itemBtn = e.target.closest(".sidebar-search__item");
        if (!itemBtn) return;

        const taskId = itemBtn.dataset.id;
        const selectedTask = this.currentMatches.find(
          (t) => String(t.id) === String(taskId)
        );
        if (!selectedTask) return;

        this.hideSearchResults();
        this.searchInput.value = "";

        // abrir detalles de la tarea seleccionada
        const taskDetails = document.querySelector("task-details");
        if (taskDetails) {
          if (!this.subjects) {
            this.subjects = await getSubjects();
          }
          const subject = this.subjects.find(
            (s) => String(s.id) === String(selectedTask.subjectId)
          );

          if (!isDesktop()) {
            sidebarBody.classList.remove("sidebar__body--open");
            updateMenuExpanded();
          }
          taskDetails.open(selectedTask, subject);
        } else {
          window.location.href = `${base}pages/tasks.html?edit=${selectedTask.id}`;
        }
      });

      document.addEventListener("click", (e) => {
        if (!this.contains(e.target)) {
          this.hideSearchResults();
        }
      });

      // OPEN SIDEBAR AT SEARCH
      searchContainer?.addEventListener("click", () => {
        if (isDesktop() && sidebarBody.classList.contains("sidebar__body--open")) {
          animateLayout();
          sidebarBody.classList.remove("sidebar__body--open");
          updateMenuExpanded();
          save(STORAGE_KEYS.sidebarCollapsed, false);
          searchInput.focus();
        }
      });
    }

    // LIGHT/DARK MODE
    let theme = read(STORAGE_KEYS.theme, "light");
    if (theme !== "light" && theme !== "dark") theme = "light";
    applyTheme(theme);

    themeButton.addEventListener("click", () => {
      theme = document.body.classList.contains("dark") ? "light" : "dark";
      applyTheme(theme);
      save(STORAGE_KEYS.theme, theme);
    });

    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogout();
    });

    async function handleLogout() {
      const confirmed = await confirmAlert(
        "Cerrar sesión",
        "¿Deseas cerrar tu sesión?",
        "Cerrar",
        "Cancelar"
      );

      if (!confirmed) return;

      try {
        await logout();
        remove(STORAGE_KEYS.user);
      } catch (error) {
        console.error("Error al cerrar sesión:", error);
      } finally {
        window.location.href = `${base}index.html`;
      }
    }
  }

  async searchATask(search) {
    if (!this.resultsList) return;

    try {
      const matches = await searchTask(search);

      if (!Array.isArray(matches) || !matches.length) {
        this.currentMatches = [];
        this.resultsList.innerHTML = `<li class="sidebar-search__empty">No se encontraron tareas</li>`;
        this.resultsList.hidden = false;
        return;
      }

      this.currentMatches = matches;
      // Titles are typed by users, so they go in with textContent, not innerHTML
      this.resultsList.replaceChildren(
        ...matches.map((task) => {
          const item = document.createElement("li");
          const button = document.createElement("button");
          button.type = "button";
          button.className = "sidebar-search__item";
          button.dataset.id = task.id;
          button.title = task.title;
          button.textContent = task.title;
          item.append(button);
          return item;
        })
      );

      this.resultsList.hidden = false;
    } catch (error) {
      console.error(error.message);
      this.hideSearchResults();
    }
  }

  hideSearchResults() {
    if (!this.resultsList) return;
    this.resultsList.hidden = true;
    this.resultsList.innerHTML = "";
  }
}

customElements.define("sidebar-component", Sidebar);