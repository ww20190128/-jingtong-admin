<template>
  <div class="data-time-picker">
    <el-date-picker
      v-model="start[0]"
      type="date"
      value-format="timestamp"
      :picker-options="datePickerOptions"
      :placeholder="placeholders[0] || ''"
      :clearable="false"
      @change="handleStartDateChange"
      class="date"
    />
    <el-time-select
      v-model="start[1]"
      :picker-options="timePickerOptions"
      :placeholder="placeholders[1] || ''"
      :clearable="false"
      @change="handleStartTimeChange"
      class="time"
    />
    <span>{{ rangeSeparator }}</span>
    <el-date-picker
      v-model="end[0]"
      type="date"
      value-format="timestamp"
      :picker-options="datePickerOptions"
      :placeholder="placeholders[2] || ''"
      :clearable="false"
      @change="handleEndDateChange"
      class="date"
    />
    <el-time-select
      v-model="end[1]"
      :picker-options="timePickerOptions"
      :placeholder="placeholders[3] || ''"
      :clearable="false"
      @change="handleEndTimeChange"
      class="time"
    />
    <el-button v-if="value && (value[0] || value[1])" type="text" @click="handleClear">清空</el-button>
  </div>
</template>

<script>
  const DEFAULTS = {
    date: {

    },
    time: {
      start: '00:00',
      end: '23:45',
      step: '00:15',
    }
  }
  export default {
    name: "date-time-picker",
    model: {
      prop: 'value',
      event: 'change'
    },
    props: {
      value: {
        required: true,
        validator(val) {
          return !val || val && Array.isArray(val)
        }
      },
      rangeSeparator: {
        type: String,
        default: '-'
      },
      pickerOptions: {
        type: Object,
        default() {
          return {

          }
        }
      },
      placeholders: {
        type: Array,
        default() {
          return []
        }
      }
    },
    data() {
      return {
        start: [],
        end: [],
        datePickerOptions: Object.assign({}, DEFAULTS.date, this.pickerOptions.date || {}),
        timePickerOptions: Object.assign({}, DEFAULTS.time, this.pickerOptions.time || {}),
      }
    },

    methods: {
      handleStartDateChange(val) {
        const date = new Date(val)
        const hours = this.start[1] ? this.start[1].split(':') : [0, 0]
        date.setHours(...hours)
        const start = new Date(date).getTime()
        const end = Math.max(this.value[1], start)
        this.$emit('change', [start, end])
      },

      handleStartTimeChange(val) {
        if (!this.start[0]) { return }
        const date = new Date(this.start[0])
        const hours = val ? val.split(':') : [0, 0]
        date.setHours(...hours)
        const start = new Date(date).getTime()
        const end = Math.max(this.value[1], start)
        this.$emit('change', [start, end])
      },

      handleEndDateChange(val) {
        const date = new Date(val)
        const hours = this.end[1] ? this.end[1].split(':') : [0, 0]
        date.setHours(...hours)
        const end = new Date(date).getTime()
        const start = Math.min(this.value[0], end)
        this.$emit('change', [start, end])
      },

      handleEndTimeChange(val) {
        if (!this.end[0]) { return }
        const date = new Date(this.end[0])
        const hours = val ? val.split(':') : [0, 0]
        date.setHours(...hours)
        const end = new Date(date).getTime()
        const start = Math.min(this.value[0], end)
        this.$emit('change', [start, end])
      },

      handleClear() {
        this.$emit('change', [])
      },

      updateDateAndTime() {
        const [start, end] = this.value || []
        const formatClock = this.$root.$options.filters['formatClock']
        this.start = start ? [start, formatClock(start, 'minute')] : []
        this.end = end ? [end, formatClock(end, 'minute')] : []
      }
    },

    watch: {
      value: {
        handler() {
          this.updateDateAndTime()
        },
        deep: true,
      }
    },

    mounted() {
      this.updateDateAndTime()
    }
  }
</script>

<style lang="scss" scoped>
  .data-time-picker {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    > * {
      margin-right: 8px;
      &:last-child {
        margin-right: 0;
      }
    }
  }
  .date {
    width: 100px;
  }
  .time {
    width: 60px;
  }
  /deep/ {
    .el-input__prefix {
      display: none;
    }
    .el-input__inner {
      padding-left: 10px;
      padding-right: 10px;
    }
  }
</style>
