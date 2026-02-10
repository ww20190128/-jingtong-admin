<template>
  <div class="sidebar">
    <el-menu
      class="sidebar-el-menu"
      :default-active="onRoutes"
      :collapse="collapse"
      background-color="#2c435c"
      text-color="#ffffff"
      active-text-color="#20a0ff"
      unique-opened
      router
    >
      <template
        v-for="item in items"
        v-show="currentUser.havePrivilege.showControl[item.title]"
      >
        <div
          v-show="
            (!item.privilegeName ||
            currentUser.havePrivilege.showControl[item.privilegeName]) &&
            (!item.projectType || item.projectType == currentUser.user.projectType)
          "
        >
          <template v-if="item.subs">
            <el-submenu :index="item.index" :key="item.index">
              <template slot="title">
                <i :class="item.icon"></i>
                <span slot="title">{{ item.title }}</span>
              </template>
              <template v-for="subItem in item.subs">
                <div
                  v-if="
                    (!subItem.privilegeName ||
                      currentUser.havePrivilege.showControl[
                        subItem.privilegeName
                      ]) &&
                    (!subItem.projectType ||
                      subItem.projectType == currentUser.user.projectType)
                  "
                >
                  <el-submenu
                    v-if="subItem.subs"
                    :index="subItem.index"
                    :key="subItem.index"
                  >
                    <template slot="title">
                      <i v-if="subItem.icon" :class="subItem.icon"></i>
                      <span slot="title">{{ subItem.title }}</span>
                    </template>
                    <template v-for="(threeItem, i) in subItem.subs">
                      <div
                        v-if="(!threeItem.privilegeName ||
                          currentUser.havePrivilege.opControl[
                            threeItem.privilegeName
                          ] ||
                          currentUser.havePrivilege.showControl[
                            threeItem.privilegeName
                          ]) &&
                        (!threeItem.projectType ||
                          threeItem.projectType == currentUser.user.projectType)">
                        <el-submenu
                          v-if="threeItem.subs"
                          :index="threeItem.index"
                          :key="threeItem.index"
                        >
                          <template slot="title">
                            <i v-if="threeItem.icon" :class="threeItem.icon"></i>
                            <span slot="title">{{ threeItem.title }}</span>
                          </template>
                          <el-menu-item
                            v-for="(fourItem, i) in threeItem.subs"
                            :key="i"
                            :index="fourItem.index"
                          >{{ fourItem.title }}
                          </el-menu-item>
                        </el-submenu>
                        <el-menu-item
                          v-else
                          :index="threeItem.index"
                          :key="threeItem.index"
                        >{{ threeItem.title }}
                        </el-menu-item>
                      </div>
                    </template>
                  </el-submenu>
                  <el-menu-item
                    v-else
                    :index="subItem.index"
                    :key="subItem.index"
                  >{{ subItem.title }}
                  </el-menu-item>
                </div>
              </template>
            </el-submenu>
          </template>
          <template v-else>
            <el-menu-item :index="item.index" :key="item.index">
              <i :class="item.icon"></i>
              <span slot="title">{{ item.title }}</span>
            </el-menu-item>
          </template>
        </div>
      </template>
    </el-menu>
  </div>
</template>

<script>
  import otherConstants from '../../constants/other'
  import bus from "../../utils/bus"
  import { mapGetters } from "vuex"

  export default {
    mounted() {},
    data() {
      return {
        collapse: false,
        items: otherConstants.sidebar,
      }
    },
    computed: {
      ...mapGetters(["currentUser"]),
      onRoutes() {
        return this.$route.path
      },
    },
    created() {
      // 通过 Event Bus 进行组件间通信，来折叠侧边栏
      bus.$on("collapse", (msg) => {
        this.collapse = msg
      })
    },
    methods: {},
  }
</script>

<style scoped>
  .sidebar {
    display: block;
    position: absolute;
    left: 0;
    top: 50px;
    bottom: 0;
    overflow-y: scroll;
  }

  .sidebar::-webkit-scrollbar {
    width: 0;
  }

  .sidebar-el-menu:not(.el-menu--collapse) {
    width: 200px;
    overflow-x: hidden;
  }

  .sidebar-el-menu::-webkit-scrollbar {
    width: 16px;
    height: 8px;
  }

  .sidebar-el-menu:hover::-webkit-scrollbar-thumb {
    border-radius: 1em;
    border: 4px solid rgba(0, 0, 0, 0);
    box-shadow: 8px 0 0 rgba(255, 255, 255, 0.4) inset;
  }

  .sidebar > ul {
    height: 100%;
  }
</style>
