<template>
    <div>
      <h1>Dashboard</h1>
      <RouterLink :to="{ name: '/minimarket/' }">Ir a Minimarket</RouterLink>
      <RouterLink :to="{ name: '/minimarket/[id]', params: { id: 10 } }">Ver Minimarket</RouterLink>
    </div>
  </template>
  
  <script setup lang="ts">
  </script>
  
  <style scoped>
  h1 {
    font-weight: bold;
    color: #333;
  }
  </style>
  