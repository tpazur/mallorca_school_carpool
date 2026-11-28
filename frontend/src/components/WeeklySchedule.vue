<script setup>
/**
 * Weekly schedule editor: Mon–Fri × (to school, from school), each with a checkbox and a time.
 * v-model is a list of slots: [{ weekday: 0-4, direction, time: "HH:MM" }]
 */
import { reactive, watch } from 'vue'
import { DIRECTIONS, WEEKDAYS, dayName, dirLabel } from '../format'
import { t } from '../i18n'

const props = defineProps({ modelValue: { type: Array, default: () => [] } })
const emit = defineEmits(['update:modelValue'])

const grid = reactive(Object.fromEntries(
  DIRECTIONS.map((d) => [d.key, WEEKDAYS.map(() => ({ on: false, time: d.defaultTime }))]),
))

let lastEmitted = null

function load(slots) {
  for (const d of DIRECTIONS) grid[d.key].forEach((c) => { c.on = false; c.time = d.defaultTime })
  for (const s of slots || []) grid[s.direction][s.weekday] = { on: true, time: s.time }
}

function toSlots() {
  const out = []
  for (const d of DIRECTIONS) {
    grid[d.key].forEach((c, weekday) => { if (c.on) out.push({ weekday, direction: d.key, time: c.time }) })
  }
  return out
}

load(props.modelValue)
watch(() => props.modelValue, (v) => { if (v !== lastEmitted) load(v) })
watch(grid, () => { lastEmitted = toSlots(); emit('update:modelValue', lastEmitted) }, { deep: true })

function copyMonday(dir) {
  const mon = grid[dir][0]
  grid[dir].forEach((c) => { c.on = mon.on; c.time = mon.time })
}
</script>

<template>
  <table class="schedule">
    <thead>
      <tr>
        <th></th>
        <th v-for="i in WEEKDAYS" :key="i">{{ dayName(i) }}</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="d in DIRECTIONS" :key="d.key">
        <th style="text-align: left">{{ d.icon }} {{ dirLabel(d.key) }}</th>
        <td v-for="(cell, i) in grid[d.key]" :key="i" :class="{ off: !cell.on }">
          <input type="checkbox" v-model="cell.on" :aria-label="`${dayName(i)} ${dirLabel(d.key)}`" />
          <br />
          <input type="time" v-model="cell.time" :disabled="!cell.on" step="300" />
        </td>
        <td>
          <button type="button" class="secondary" @click="copyMonday(d.key)" :title="t('schedule.copyTitle')">
            {{ t('schedule.copy') }}
          </button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
