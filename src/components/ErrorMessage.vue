<template>
  <div v-if="message" class="notification is-danger mt-4">
    <button class="delete" @click="$emit('clear')"></button>
    {{ message }}
  </div>
</template>

<script setup lang="ts">
defineProps<{ message: string | null }>();
defineEmits(['clear']);
</script>
