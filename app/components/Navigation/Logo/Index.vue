<template>
  <div @click="emitClicked()" class="cursor-pointer select-none">
    <img src="/images/logos/full_logo.svg" alt="Kafinta" class="w-full dark:hidden">
    <NavigationLogoInverted class="hidden w-full dark:block" />
  </div>
</template>

<script>
export default {
  methods: {
    emitClicked(){
      this.$emit('logoClicked')
    }
  }
}
</script>

<style>
</style>