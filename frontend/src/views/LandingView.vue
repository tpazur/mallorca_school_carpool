<script setup>
import { session } from '../session'
import { t } from '../i18n'

const stepIcons = ['🏫', '🚗', '🤝']
const benefitIcons = ['🌴', '⏱️', '🛡️', '🌍']
const home = () => (session.user ? '/home' : '/signin')
</script>

<template>
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-text">
        <span class="eyebrow">{{ t('landing.eyebrow') }}</span>
        <h1>{{ t('landing.title') }}</h1>
        <!-- static, trusted translation string containing <strong> -->
        <p class="lead" v-html="t('landing.lead')"></p>
        <div class="row cta">
          <router-link class="btn big" :to="home()">
            {{ session.user ? t('landing.ctaDashboard') : t('landing.ctaSignIn') }}
          </router-link>
          <router-link class="btn big outline-light" to="/about">{{ t('landing.ctaAbout') }}</router-link>
        </div>
      </div>

      <div class="compare">
        <div class="compare-box today">
          <div class="label">{{ t('landing.today') }}</div>
          <div class="cars">🚗 🚗 🚗 🚗</div>
          <div class="caption">{{ t('landing.todayCaption') }}</div>
        </div>
        <div class="arrow">➜</div>
        <div class="compare-box better">
          <div class="label">{{ t('landing.withUs') }}</div>
          <div class="cars">🚙</div>
          <div class="caption">{{ t('landing.withUsCaption') }}</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <h2 class="section-title">{{ t('landing.howTitle') }}</h2>
    <div class="tiles three">
      <div v-for="(s, i) in t('landing.steps')" :key="i" class="tile">
        <div class="tile-icon">{{ stepIcons[i] }}</div>
        <div class="step-no">{{ t('landing.step', { n: i + 1 }) }}</div>
        <h3>{{ s.title }}</h3>
        <p>{{ s.text }}</p>
      </div>
    </div>
  </section>

  <section class="section alt">
    <h2 class="section-title">{{ t('landing.benefitsTitle') }}</h2>
    <div class="tiles four">
      <div v-for="(b, i) in t('landing.benefits')" :key="i" class="tile">
        <div class="tile-icon">{{ benefitIcons[i] }}</div>
        <h3>{{ b.title }}</h3>
        <p>{{ b.text }}</p>
      </div>
    </div>
  </section>

  <section class="band">
    <h2>{{ t('landing.bandTitle') }}</h2>
    <div class="row cta center">
      <router-link class="btn big" :to="home()">{{ t('landing.ctaSignIn') }}</router-link>
      <router-link class="btn big outline-light" to="/about">{{ t('landing.bandRead') }}</router-link>
    </div>
  </section>

  <footer class="foot">{{ t('common.footer') }}</footer>
</template>
