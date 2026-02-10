<template>
  <div class="wrapper" @click="hideMessage">
    <!-- 头部 -->
    <v-head ref="message" />
    <!-- 左边菜单栏 -->
    <v-sidebar />
    <div class="content-box" :class="{ 'content-collapse': collapse }">
      <v-tags />
      <div class="content">
        <transition name="move" mode="out-in">
          <keep-alive :include="tagsList">
            <router-view/>
          </keep-alive>
        </transition>
      </div>
    </div>
  </div>
</template>

<script>
  import vHead from "./Header.vue"
  import vSidebar from "./Sidebar.vue"
  import vTags from "./Tags.vue"
  import bus from "../../utils/bus"
  import { mapActions } from "vuex"

  export default {
    data() {
      return {
        tagsList: [],
        collapse: false,
      }
    },

    components: {
      vHead,
      vSidebar,
      vTags
    },

    methods: {
      hideMessage() {
        this.$refs.message.hideMessage()
      },

      init() {
        // 获取各类下拉选项，用于题库
        this.getSelectItem()
        
        // 获取用户权限信息
        this.getPrivileges()

        // 获取未读消息，并定时刷新
        this.getUnreadList()
        this.syncUnreadList()

        // 获取对应业务后台的老师信息，用于课件系统
        // this.getTeacherInfo()

        // 获取题目图片基础地址，用于素材库
        // ww 注释
        // this.getImageBaseUrl()

        // 处理移动端
        this.handleMobile()
      },

      // 更新未读消息列表，每分钟调用一次
      syncUnreadList() {
        let timer = setInterval(() => {
          this.getUnreadList()
        }, 60000)
        this.$once('hook:beforeDestroy', () => {
          clearInterval(timer)
          timer = null
        })
      },

      // 处理移动端，自动跳转到信息列表页
      handleMobile() {
        const deviceWidth = document.body.clientWidth
        if (deviceWidth <= 750) {
          this.$router.replace({
            path: '/news/list',
            query: {
              tabType: 'unread'
            }
          })
        }
      },

      // 引用 vuex 中的公共 actions，方便调用
      ...mapActions([
        "getSelectItem",
        "getPrivileges",
        "getUnreadList",
      ])
    },

    created() {
      this.init()

      // 监听是否收起侧边导航
      bus.$on("collapse", msg => {
        this.collapse = msg
      })

      // 更新标签列表，tagList对应keep-alive生效的页面
      bus.$on("tags", msg => {
        let arr = []
        for (let i = 0, len = msg.length; i < len; i++) {
          msg[i].name && arr.push(msg[i].name)
        }
        this.tagsList = arr
      })

      // 监听界面是否调整尺寸（resize）
      window.addEventListener('resize', () => {
        bus.$emit('resize')
      })
    },
  }
</script>
<style lang="scss" scoped>
</style>
