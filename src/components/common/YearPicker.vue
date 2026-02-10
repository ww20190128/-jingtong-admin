<template>
  <el-popover
    ref="popover"
    placement="bottom"
    v-model="showPanel"
    popper-class="custom_year_range"
    trigger="manual"
    v-clickoutside="() => { showPanel = false }"
  >
    <div class="_inner floatPanel">
      <div class="_inner leftPanel">
        <div class="_inner panelHead">
          <i
            class="_inner el-icon-d-arrow-left"
            @click="onClickLeft"
          ></i>
          <span>
            {{ leftYearList[0] + ' 年' + ' - ' + leftYearList[9] + ' 年' }}
          </span>
        </div>
        <div class="_inner panelContent">
          <div
            :class="{
              oneSelected: item === startYear && oneSelected,
              startSelected: item === startYear,
              endSelected: item === endYear,
              betweenSelected: item > startYear && item < endYear,
            }"
            v-for="item in leftYearList"
            :key="item"
          >
            <a
              :class="{
                cell: true,
                _inner: true,
                selected: item === startYear || item === endYear,
              }"
              @click="onClickItem(item)"
              @mouseover="onHoverItem(item)"
            >
              {{ item }}
            </a>
          </div>
        </div>
      </div>
      <div class="_inner rightPanel">
        <div class="_inner panelHead">
          <i
            class="_inner el-icon-d-arrow-right"
            @click="onClickRight"
          ></i>
          <span>{{ rightYearList[0] + ' 年' + ' - ' + rightYearList[9] + ' 年' }}</span>
        </div>
        <div class="_inner panelContent">
          <div
            :class="{
              startSelected: item === startYear,
              endSelected: item === endYear,
              betweenSelected: item > startYear && item < endYear,
            }"
            v-for="item in rightYearList"
            :key="item"
          >
            <a
              :class="{
                cell: true,
                _inner: true,
                selected: item === endYear || item === startYear,
              }"
              @click="onClickItem(item)"
              @mouseover="onHoverItem(item)"
            >
              {{ item }}
            </a>
          </div>
        </div>
      </div>
    </div>
    <div slot="reference">
      <div
        ref="yearPicker"
        style="width: 100%"
        class="el-date-editor el-range-editor el-input__inner el-date-editor--daterange el-range-editor--small"
        @mouseenter="handleMouseEnter"
        @mouseleave="showClose = false"
      >
        <i class="el-input__icon el-range__icon el-icon-date"></i>
        <input
          class="_inner range_input"
          autocomplete="off"
          ref="inputLeft"
          type="text"
          name="yearInput"
          :placeholder="startPlaceholder"
          maxlength="4"
          v-model="startShowYear"
          @focus="onFocus"
          @change="handleInput('start')"
        />
        <span class="el-range-separator">{{ separator }}</span>
        <input
          class="_inner range_input"
          autocomplete="off"
          ref="inputRight"
          type="text"
          name="yearInput"
          :placeholder="endPlaceholder"
          maxlength="4"
          v-model="endShowYear"
          @focus="onFocus"
          @change="handleInput('end')"
        />
        <i
          @click="handleClickIcon"
          :class="[showClose ? '' + clearIcon : '']"
          class="el-input__icon el-range__close-icon">
        </i>
      </div>
    </div>
  </el-popover>
</template>

<script>
  import moment from 'moment'
  import { clickoutside } from '../../utils/directives'

  const SELECT_STATE = {
    unselect: 0,
    selecting: 1,
    selected: 2
  }

  export default {
    name: 'year-picker',
    directives: { clickoutside },
    computed: {
      oneSelected() {
        return this.curState === SELECT_STATE.selecting && (this.startYear === this.endYear || this.endYear == null)
      },
      leftYearList() {
        return this.yearList.slice(0, 10)
      },
      rightYearList() {
        return this.yearList.slice(10, 20)
      },
      valueIsEmpty() {
        const val = this.value
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; i++) {
            if (val[i]) {
              return false
            }
          }
        } else {
          if (val) {
            return false
          }
        }
        return true
      },
    },
    props: {
      startPlaceholder: {
        default: '开始年份'
      },
      endPlaceholder: {
        default: '结束年份'
      },
      separator: {
        default: '-'
      },
      value: {
        default: null
      },
      readonly: Boolean,
      disabled: Boolean,
      clearable: {
        type: Boolean,
        default: true
      },
      clearIcon: {
        type: String,
        default: 'el-icon-circle-close'
      },
    },
    data() {
      return {
        itemBg: {},
        startShowYear: null,
        endShowYear: null,
        yearList: [],
        showPanel: false,
        startYear: null,
        endYear: null,
        curYear: 0,
        curSelectedYear: 0,
        curState: SELECT_STATE.unselect,
        showClose: false
      }
    },
    methods: {
      handleInput(type) {
        switch (type) {
          case 'start':
            if (isNaN(this.startShowYear)) {
              this.startShowYear = this.startYear
            }
            this.startYear = this.startShowYear * 1
            this.endYear = this.endYear || this.startYear
            break
          case 'end':
            if (isNaN(this.endShowYear)) {
              this.endShowYear = this.endYear
            }
            this.endYear = this.endShowYear * 1
            this.startYear = this.startYear || this.endYear
            break
        }
        if (this.startYear > this.endYear) {
          [this.startYear, this.endYear] = [this.endYear, this.startYear]
        }
        this.startShowYear = this.startYear
        this.endShowYear = this.endYear
      },

      handleMouseEnter() {
        if (this.readonly || this.disabled) return
        if (!this.valueIsEmpty && this.clearable) {
          this.showClose = true
        }
      },

      handleClickIcon() {
        if (this.readonly || this.disabled) return
        if (this.showClose) {
          this.$emit('input', null)
          this.startYear = null
          this.endYear = null
          this.startShowYear = null
          this.endShowYear = null
          this.showPanel = false
        }
      },

      onHoverItem(iYear) {
        if (this.curState === SELECT_STATE.selecting) {
          const tmpStart = this.curSelectedYear
          this.endYear = Math.max(tmpStart, iYear)
          this.startYear = Math.min(tmpStart, iYear)
        }
      },

      async onClickItem(selectYear) {
        if (
          this.curState === SELECT_STATE.unselect ||
          this.curState === SELECT_STATE.selected
        ) {
          this.startYear = selectYear
          this.curSelectedYear = selectYear
          this.endYear = null
          this.curState = SELECT_STATE.selecting
        } else if (this.curState === SELECT_STATE.selecting) {
          this.endShowYear = this.endYear || this.startYear
          this.startShowYear = this.startYear
          this.curState = SELECT_STATE.selected
          await this.$nextTick()
          this.showPanel = false
          try {
            this.$parent.$parent.$parent.$parent.$parent.clearValidate()
          } catch (e) {}
        }
      },

      async onFocus() {
        await this.$nextTick()
        this.showPanel = true
      },

      updateYearList() {
        const startYear = ~~(this.curYear / 10) * 10
        this.yearList = []
        for (let index = 0; index < 20; index++) {
          this.yearList.push(startYear + index)
        }
      },

      onClickLeft() {
        this.curYear = this.curYear * 1 - 10
        this.updateYearList()
      },

      onClickRight() {
        this.curYear = this.curYear * 1 + 10
        this.updateYearList()
      }
    },
    watch: {
      value: {
        handler(val) {
          if (!val || !val.length) {
            this.startYear = null
            this.endYear = null
            this.startShowYear = null
            this.endShowYear = null
            return
          }
          const [first, end] = val || []
          this.startShowYear = first
          this.endShowYear = end
        },
        immediate: true,
        deep: true
      },

      startShowYear: {
        handler(val) {
          this.$emit('input', [val, this.endShowYear || ''])
        },
        immediate: true,
        deep: true
      },

      endShowYear: {
        handler(val) {
          this.$emit('input', [this.startShowYear || '', val])
        },
        immediate: true,
        deep: true
      }
    },
    created() {
      const [startYear, endYear] = this.value || []
      if (startYear) {
        this.startYear = Number(startYear)
        this.endYear = Number(endYear)
        this.curState = SELECT_STATE.selected
        this.curYear = startYear
      } else {
        this.curYear = moment().format('yyyy')
      }
      this.updateYearList()
    },

    mounted() {

    }
  }
</script>
<style lang="scss">
  .custom_year_range {
    .floatPanel {
      > div {
        width: 50%;
      }
      padding: 0 16px 20px 16px;
      display: flex;
      background-color: #fff;
      z-index: 2000;
      border-radius: 4px;
      width: 650px;
      top: 40px;
      left: -50px;
      .panelContent {
        display: flex;
        flex-wrap: wrap;
        width: 100%;
        height: calc(100% - 50px);
        font-size: 13px;
        .oneSelected {
          border-top-right-radius: 20px;
          border-bottom-right-radius: 20px;
        }
        .startSelected {
          background-color: #f2f6fc;
          border-top-left-radius: 20px;
          border-bottom-left-radius: 20px;
        }
        .endSelected {
          background-color: #f2f6fc;
          border-top-right-radius: 20px;
          border-bottom-right-radius: 20px;
        }
        .betweenSelected {
          background-color: #f2f6fc;
        }
        > div {
          flex: 0 0 25%;
          height: 40px;
          line-height: 40px;
          margin: 5px 0;
          text-align: center;
          a {
            display: inline-block;
            width: 60px;
            height: 30px;
            cursor: pointer;
            line-height: 30px;
            border-radius: 18px;
            &:hover {
              color: #409eff;
            }
          }
          .selected {
            background-color: #409eff;
            color: #fff;
            &:hover {
              color: #fff !important;
            }
          }
        }
      }
      .panelHead {
        position: relative;
        height: 46px;
        line-height: 46px;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        span {
          font-size: 14px;
          font-weight: 500;
          padding: 0 5px;
          line-height: 22px;
          text-align: center;
          cursor: pointer;
          color: #606266;
          &:hover {
            color: #409eff;
          }
        }
        i {
          position: absolute;
          cursor: pointer;
          &:hover {
            color: #3e77fc;
          }
        }
      }
      .leftPanel {
        padding-right: 28px;
      }
      .rightPanel {
        padding-left: 28px;
      }
      .leftPanel .panelHead i {
        left: 20px;
      }
      .rightPanel .panelHead i {
        right: 20px;
      }
    }
    .floatPanel::before {
      content: "";
      height: 100%;
      top: 0;
      position: absolute;
      left: 50%;
      width: 1px;
      border-left: 1px solid #e4e4e4;
    }
  }
</style>
<style lang="scss" scoped>
  .range_input {
    appearance: none;
    border: none;
    outline: 0;
    padding: 0;
    width: 39%;
    color: #606266;
    line-height: 1;
    height: 100%;
    margin: 0;
    text-align: center;
    display: inline-block;
  }

  .yearPicker {
    input:first-child {
      text-align: right;
    }
    .labelText {
      position: absolute;
      left: 8px;
    }
    background-color: #fff;
    span {
      padding: 0 8px;
      height: 32px;
      line-height: 32px;
    }
    border: 1px solid #eff1f3;
    height: 34px;
    line-height: 34px;
    border-radius: 4px;
    padding: 0 28px 0 8px;
    box-sizing: border-box;
  }

  input {
    width: 60px;
    border: none;
    height: 32px;
    line-height: 32px;
    box-sizing: border-box;
    background-color: transparent;
  }

  input:focus {
    outline: none;
    background-color: transparent;
  }

  .yearPicker:hover {
    border-color: #3e77fc;
  }

  .dateIcon {
    position: absolute;
    right: 16px;
    top: 9px;
    color: #adb2bc;
  }
</style>
