<template>
  <!--基于el-select实现懒加载-->
  <el-select
    v-model="selectedIds"
    class="loadmore-select"
    :disabled="disabled"
    :clearable="clearable"
    :filterable="filterable"
    :multiple="multiple"
    :filter-method="filterMethod"
    :placeholder="placeholder"
    :remote="remote"
    :remote-method="remoteMethod"
    :reserve-keyword="reserveKeyword"
    @focus="handleFocus"
    @blur="handleBlur"
    @change="handleValueChange"
    @visible-change="val => filterText = '' "
    v-el-select-loadmore="() => extraCount += config.step"
  >
    <el-option
      v-for="item in filterOptions"
      :key="item[config.value]"
      :label="item[config.label]"
      :value="item[config.value]"
    ></el-option>
  </el-select>
</template>

<script>
import performanceUtils from '../../utils/performance'
  export default {
    name: "lazy-load-select",
    model: {
      prop: 'value',
      event: 'change'
    },
    props: {
      clearable: {
        type: Boolean,
        default: false
      },
      disabled: {
        type: Boolean,
        default: false
      },
      filterable: {
        type: Boolean,
        default: false
      },
      multiple: {
        type: Boolean,
        default: false
      },
      remote: {
        type: Boolean,
        default: false
      },
      remoteMethod: {
        type: Function
      },
      reserveKeyword: {
        type: Boolean,
        default: false
      },
      placeholder: {
        type: String,
        default: ''
      },
      options: {
        type: Array,
        default() {
          return []
        }
      },
      value: {
        required: true,
        default: ''
      },
      props: {
        type: Object,
        default() {
          return {}
        }
      },
    },
    data() {
      return {
        filterText: '',
        extraCount: 10,  // 除已选中外，额外显示条数
        selectedIds: '',
        config: {}
      }
    },

    methods: {
      handleFocus(e) {
        this.$emit('focus', e)
      },

      handleBlur(e) {
        this.$emit('blur', e)
      },

      handleValueChange(value) {
        this.$emit('change', value)
        this.$emit('update:value', value)  // 仅使用v-model
      },

      filterMethod:  performanceUtils.debounce(function(text) {
        this.filterText = text
      }, 300),

      // 初始化
      init() {
        const defaultProps = {
          step: 5,
          initCount: 10,
          label: 'name',  // 指定选项名称为选项对象的某个属性值
          value: 'id',  // 指定选项的值为选项对象的某个属性值
        }
        this.config = Object.assign({}, defaultProps, this.props, this.config)
        this.selectedIds = Array.isArray(this.value) ? JSON.parse(JSON.stringify(this.value)) : this.value
      }
    },

    directives: {
      "el-select-loadmore": (el, binding) => {
        const SELECTWRAP_DOM = el.querySelector(".loadmore-select .el-select-dropdown .el-select-dropdown__wrap")
        if (SELECTWRAP_DOM) {
          SELECTWRAP_DOM.addEventListener("scroll", function() {
            const condition = this.scrollHeight - this.scrollTop - 2 <= this.clientHeight
            if (condition) binding.value()
          })
        }
      },
    },

    computed: {
      // 过滤下拉选择项
      filterOptions() {
        const { label, value } = this.config
        const filterText = this.filterText.toLowerCase()
        const allOptions = this.options
        const selectedIds = this.multiple ? this.selectedIds : [this.selectedIds]
        const filterOptions = filterText ? allOptions.filter(it => it[label].toLowerCase().includes(filterText)) : allOptions
        const selectedOptions = filterOptions.filter((item) => selectedIds.includes(item[value]))
        const loadOptions = filterOptions.slice(0, this.extraCount)
        const loadOptionIds = loadOptions.map(it => it[value])
        const extraOptions = selectedOptions.filter(it => !loadOptionIds.includes(it[value]))
        return extraOptions.concat(loadOptions)
      },
    },

    watch: {
      value() {
        this.init()
      }
    },

    mounted() {
      this.init()
    }
  }
</script>

<style lang="scss" scoped>

</style>
