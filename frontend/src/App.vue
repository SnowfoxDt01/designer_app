<script setup>
import { RouterLink, RouterView } from 'vue-router'

</script>

<template>
  <div class="layout">
    <header>
      <h1>Logo Website</h1>
      <nav style="display: contents">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/projects">Projects</RouterLink>
        <RouterLink to="/editor">Edit</RouterLink>
        <RouterLink to="/test">Test</RouterLink>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>

    <footer>
      <p>&copy; 2025 - Tất cả quyền được bảo lưu.</p>
    </footer>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  padding: 0;
  box-sizing: border-box;
}

header {
  flex: 0 0 auto;
  width: 100%;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.03);
  position: sticky;
  top: 0;
  z-index: 10;
}

main {
  flex: 1 0 auto;
  width: 100%;
  /* Đảm bảo nội dung không bị giới hạn chiều ngang */
  box-sizing: border-box;
  padding: 2rem 0;
}

footer {
  flex-shrink: 0;
  width: 100%;
  background: #f8f8f8;
  text-align: center;
  padding: 1rem 0;
  margin-top: auto; /* đẩy footer xuống cuối */
}


nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

/* Xóa hoặc sửa lại các media query nếu cần */
@media (min-width: 1024px) {
  header {
    /* display: flex; */
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
