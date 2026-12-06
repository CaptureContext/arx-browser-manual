<script setup lang="ts">
// A system checkbox with its label, as a Toggle draws on the approval and sign-in cards.
defineProps<{ label: string, on: boolean }>()
</script>

<template>
  <span class="check"><ArxControlCheckbox :on="on" />{{ label }}</span>
</template>

<style scoped>
.check {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 13px;
  line-height: 16px;
}
</style>
