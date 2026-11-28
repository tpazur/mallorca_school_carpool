<script setup>
import { LOCALES, locale, t } from '../i18n'
</script>

<template>
  <div class="lang-switch" role="group" :aria-label="t('nav.language')">
    <button
      v-for="l in LOCALES"
      :key="l.code"
      type="button"
      :class="{ active: locale === l.code }"
      :aria-pressed="locale === l.code"
      :title="l.name"
      @click="locale = l.code"
    >{{ l.label }}</button>
  </div>
</template>
