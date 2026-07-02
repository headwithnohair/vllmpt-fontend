<script setup lang="ts">
import router from './router';


const jump = () => {
  router.push('/test')
}
</script>

<template>
  <a-button type="primary" @click="jump">Primary Button</a-button>


  123
  <RouterView />
</template>

<style scoped>
</style>
