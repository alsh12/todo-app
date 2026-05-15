<template>
  <div id="app">
    <b-navbar type="dark" variant="primary" class="shadow-sm">
      <b-navbar-brand class="font-weight-bold">
        <b-icon icon="check2-square" class="mr-2" />
        TodoList App
      </b-navbar-brand>
      <b-navbar-nav class="ml-auto">
        <b-nav-text class="text-white-50 small">
          Vue 2 + Vuex + Flask
        </b-nav-text>
      </b-navbar-nav>
    </b-navbar>

    <b-container class="mt-4 pb-5">
      <Home />
    </b-container>
  </div>
</template>

<script>
import Home from './views/Home.vue'

export default {
  name: 'App',
  components: { Home }
}
</script>

<style>
body {
  background-color: #f8f9fa;
}
</style>
