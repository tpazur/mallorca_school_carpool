<script setup>
import { keyFigures } from '../pitchData'
import { session } from '../session'
import { t } from '../i18n'

const moatIcons = ['🏫', '📍', '🔁', '🕸️']
const home = () => (session.user ? '/home' : '/signin')
</script>

<template>
  <section class="hero compact">
    <div class="hero-inner single">
      <span class="eyebrow">{{ t('about.eyebrow') }}</span>
      <h1>{{ t('about.title') }}</h1>
      <p class="lead">{{ t('about.lead') }}</p>
    </div>
  </section>

  <section class="section pitch">
    <div class="pitch-block">
      <span class="kicker">{{ t('about.problem.kicker') }}</span>
      <h2>{{ t('about.problem.title') }}</h2>
      <p>{{ t('about.problem.text') }}</p>
    </div>

    <div v-if="keyFigures.length" class="figures">
      <div v-for="f in keyFigures" :key="f.value" class="figure">
        <strong>{{ f.value }}</strong>
        <span>{{ f.label }}</span>
        <small v-if="f.source">{{ f.source }}</small>
      </div>
    </div>

    <div class="pitch-block">
      <span class="kicker">{{ t('about.solution.kicker') }}</span>
      <h2>{{ t('about.solution.title') }}</h2>
      <p>{{ t('about.solution.text') }}</p>
      <router-link class="btn" :to="home()">{{ t('about.solution.cta') }}</router-link>
    </div>

    <div class="pitch-block">
      <span class="kicker">{{ t('about.moat.kicker') }}</span>
      <h2>{{ t('about.moat.title') }}</h2>
      <div class="tiles two">
        <div v-for="(m, i) in t('about.moat.items')" :key="i" class="tile">
          <div class="tile-icon">{{ moatIcons[i] }}</div>
          <h3>{{ m.title }}</h3>
          <p>{{ m.text }}</p>
        </div>
      </div>
    </div>

    <div class="pitch-block">
      <span class="kicker">{{ t('about.model.kicker') }}</span>
      <h2>{{ t('about.model.title') }}</h2>
      <ul class="model">
        <li v-for="(m, i) in t('about.model.items')" :key="i"><strong>{{ m.who }}</strong><span>{{ m.what }}</span></li>
      </ul>
    </div>

    <div class="pitch-block">
      <span class="kicker">{{ t('about.roadmap.kicker') }}</span>
      <h2>{{ t('about.roadmap.title') }}</h2>
      <ol class="timeline">
        <li v-for="(r, i) in t('about.roadmap.items')" :key="i"><strong>{{ r.when }}</strong><span>{{ r.what }}</span></li>
      </ol>
    </div>

    <div class="pitch-block">
      <span class="kicker">{{ t('about.ask.kicker') }}</span>
      <h2>{{ t('about.ask.title') }}</h2>
      <p>{{ t('about.ask.text') }}</p>
    </div>
  </section>

  <section class="band">
    <h2>{{ t('about.band.title') }}</h2>
    <div class="row cta center">
      <router-link class="btn big" :to="home()">{{ t('about.band.signIn') }}</router-link>
      <router-link class="btn big outline-light" to="/">{{ t('about.band.home') }}</router-link>
    </div>
  </section>

  <footer class="foot">{{ t('common.footer') }}</footer>
</template>
