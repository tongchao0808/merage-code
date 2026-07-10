<template>
  <div style="padding: 0 15px;" @click="toggleClick">


    <!-- <svg  
      class="hamburger"  width="64"
      height="64" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3.83333 0.5V11.1667M7.83333 4.5L6.5 5.83333L7.83333 7.16667M0.5 1.83333C0.5 1.47971 0.640476 1.14057 0.890524 0.890524C1.14057 0.640476 1.47971 0.5 1.83333 0.5H9.83333C10.187 0.5 10.5261 0.640476 10.7761 0.890524C11.0262 1.14057 11.1667 1.47971 11.1667 1.83333V9.83333C11.1667 10.187 11.0262 10.5261 10.7761 10.7761C10.5261 11.0262 10.187 11.1667 9.83333 11.1667H1.83333C1.47971 11.1667 1.14057 11.0262 0.890524 10.7761C0.640476 10.5261 0.5 10.187 0.5 9.83333V1.83333Z" stroke="white" stroke-opacity="0.9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg> -->
    <svg class="hamburger"  :class="{'is-active':!isActive}" xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 16 16" fill="none">
    <path d="M6.00008 2.66675V13.3334M10.0001 6.66675L8.66675 8.00008L10.0001 9.33341M2.66675 4.00008C2.66675 3.64646 2.80722 3.30732 3.05727 3.05727C3.30732 2.80722 3.64646 2.66675 4.00008 2.66675H12.0001C12.3537 2.66675 12.6928 2.80722 12.9429 3.05727C13.1929 3.30732 13.3334 3.64646 13.3334 4.00008V12.0001C13.3334 12.3537 13.1929 12.6928 12.9429 12.9429C12.6928 13.1929 12.3537 13.3334 12.0001 13.3334H4.00008C3.64646 13.3334 3.30732 13.1929 3.05727 12.9429C2.80722 12.6928 2.66675 12.3537 2.66675 12.0001V4.00008Z" stroke="black" stroke-opacity="0.65" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </div>
</template>

<script setup>
defineProps({
  isActive: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits()
const toggleClick = () => {
  emit('toggleClick')
}
</script>

<style scoped>
.hamburger {
  display: inline-block;
  vertical-align: middle;
  width: 20px;
  height: 20px;
}

.hamburger.is-active {
  transform: rotate(180deg);
}
</style>
