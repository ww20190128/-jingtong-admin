<template>
  <!--文本省略-->
  <div class="text-ellipsis">
    <span class="text" ref="text" v-html="text" :style="textStyle"></span>
    <el-button
      v-if="isEllipsis"
      class="expand-button"
      :style="buttonStyle"
      type="text"
      @click="expandText"
    >展开</el-button>
  </div>
</template>

<script>
  export default {
    name: "text-ellipsis",
    props: {
      line: {
        type: Number,
        default: 2
      },
      text: {
        type: String,
        default: ''
      },
      backgroundColor: {
        type: String,
        default: '#fff'
      }
    },
    data() {
      return {
        isEllipsis: true
      }
    },

    methods: {
      // 计算文本内容是否溢出
      calcEllipsisStatus() {
        const wrapper = this.$refs.text
        return wrapper && wrapper.offsetHeight < wrapper.scrollHeight
      },

      // 展开全部文本
      expandText() {
        this.isEllipsis = false
      },

      // 初始化
      init() {
        this.isEllipsis = true
        this.$nextTick(() => {
          this.isEllipsis = this.calcEllipsisStatus()
        })
      }
    },

    computed: {
      textStyle() {
        return {
          '-webkit-line-clamp': this.isEllipsis ? this.line : ''
        }
      },

      buttonStyle() {
        return {
          'background-color': this.backgroundColor
        }
      },
    },

    watch: {
      text() {
        this.init()
      }
    },

    mounted() {
      this.init()
    }
  }
</script>

<style lang="scss" scoped>
  .text-ellipsis {
    position: relative;
    .text {
      overflow: hidden;
      text-overflow: clip;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      line-height: 1.6;
      font-size: 14px;
    }
    .expand-button {
      position: absolute;
      right: 0;
      bottom: 0;
      padding: 4px 0px;
    }
  }
</style>
