<template>
  <!-- 头部导航栏 -->
  <div class="header">
    <!-- 折叠按钮 -->
    <div class="collapse-btn" @click="handleCollapse">
      <i class="el-icon-menu"></i>
    </div>
    <div class="title-wrapper">
      睛瞳科技
      <span class="project">
        / 管理系统
      </span>
      <el-tag effect="plain" type="info" size="mini">{{ envName }}</el-tag>
    </div>
    <div class="header-right">
      <div class="user-icon">
        <!-- 全屏显示 -->
        <div class="btn-fullscreen" @click="handleFullScreen">
          <el-tooltip effect="dark" :content="fullscreen ? `取消全屏` : `全屏`" placement="bottom">
            <i class="el-icon-rank"></i>
          </el-tooltip>
        </div>
        <!-- 消息中心 -->
        <div class="btn-bell" @click.stop="messageVisible = !messageVisible">
          <el-tooltip
            effect="dark"
            :content="unread.totalNum>0?`您有${unread.totalNum}条未读消息`:`新的消息`"
            placement="bottom"
          >
            <i class="el-icon-bell"></i>
          </el-tooltip>
          <span class="btn-bell-num" v-if="unread.totalNum>0">{{ unread.totalNum }}</span>
        </div>
        <div class="notifications-box" v-show="messageVisible" @click.stop="">
          <div class="title">
            <div>消息</div>
            <div v-if="unread.totalNum>0" class="read" @click="markAllAsRead">
              <i class="el-icon-check"></i>
              全部标记为已读
            </div>
          </div>
          <div class="detail">
            <div class="detail-list" v-if="unread.totalNum > 0">
              <div class="detail-sigle" v-for="(item,index) in unread.list" :key="index" @click="goToNews('unread')">
                <div class="detail-sigle-left">
                  <div>{{ item.title }}</div>
                  <div :title="item.content">{{ item.content }}</div>
                  <div>{{ item.createTime*1000 | formatTime }}</div>
                </div>
                <div class="detail-sigle-right">
                  <div title="标记为已读" @click.stop="markAsRead(item.id)">
                    <i class="el-icon-check"></i>
                  </div>
                </div>
              </div>
              <div class="detail-more" v-if="unread.totalNum>3" @click="goToNews('unread')">查看更多未读消息</div>
            </div>
            <div class="no-detail" v-else>-没有新消息-</div>
          </div>
          <div class="bottom" @click="goToNews('all')">查看全部消息</div>
        </div>
        <!-- 用户头像 -->
        <div class="user-avator" v-if="currentUser.user.icon">
          <img :src="currentUser.user.icon"/>
        </div>
        <!-- 用户名下拉菜单 -->
        <el-dropdown class="userName" trigger="click" @command="handleCommand">
          <span class="el-dropdown-link">
            {{ loginUserInfo && loginUserInfo.user.userName ? loginUserInfo.user.userName : '未登陆'}}
            <i class="el-icon-caret-bottom"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="userInfo">账号信息</el-dropdown-item>
            <el-dropdown-item divided command="loginOut">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
   
  </div>
</template>
<script>
  import bus from "../../utils/bus"
  import common from "../../utils/common.js"
  import { mapGetters, mapActions } from "vuex"

  export default {
    data() {
      return {
        collapse: false,  // 菜单是否折叠
        fullscreen: false, // 是否全屏显示
        loginUserInfo: common.store.get("loginUser"), // 当前登陆账号信息
        messageVisible: false,  // 是否显示消息
        exportVisible: false,  // 是否显示导出提醒
        receiver: '',  // 接收人
        remark: '',  // 备注
        exemption: 0,  // 导出申请限制
        exportInfo: {},  // 导出信息
      }
    },

    methods: {
      // 监听用户名处下拉菜单各选项触发
      handleCommand(command) {
        switch (command) {
          case 'loginOut':
            common.store.clear("loginUser")
            common.store.clear("loginKey")
            this.$router.push("/login")
            break
          case 'userInfo':
            this.$router.push("/user/Info")
            break
        }
      },

      // 监听侧边栏折叠状态
      handleCollapse() {
        this.collapse = !this.collapse
        bus.$emit("collapse", this.collapse)
      },

      // 监听全屏事件
      handleFullScreen() {
        const self = this
        let element = document.documentElement
        //   如果在全屏中, 退出全屏
        if (self.fullscreen) {
          if (document.exitFullscreen) {
            document.exitFullscreen()
          } else if (document.webkitCancelFullScreen) {
            document.webkitCancelFullScreen()
          } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen()
          } else if (document.msExitFullscreen) {
            document.msExitFullscreen()
          }
        } else {
          // 打开全屏
          if (element.requestFullscreen) {
            element.requestFullscreen()
          } else if (element.webkitRequestFullScreen) {
            element.webkitRequestFullScreen()
          } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen()
          } else if (element.msRequestFullscreen) {
            // IE11
            element.msRequestFullscreen()
          }
        }
      },

      handleScreenStatus() {
        const self = this
        document.addEventListener("fullscreenchange", () => {
          self.fullscreen = !self.fullscreen
        })
        document.addEventListener("mozfullscreenchange", () => {
          self.fullscreen = !self.fullscreen
        })
        document.addEventListener("webkitfullscreenchange", () => {
          self.fullscreen = !self.fullscreen
        })
        document.addEventListener("msfullscreenchange", () => {
          self.fullscreen = !self.fullscreen
        })
      },

      // 隐藏消息框
      hideMessage() {
        this.messageVisible = false
      },

      // 查看消息
      goToNews(type) {
        this.$router.push({
          path: "/news/list",
          query: {
            tabType: type
          }
        })
        this.messageVisible = false
      },

      // 全部标记为已读
      markAllAsRead() {
        
      },
      // 标记为已读
      markAsRead(id) {
       
      },
    },

    computed: {
      envName() {
        return common.env === 'prod' ? '正式版' : common.env === 'test' ? '测试版' : '开发版'
      },

      ...mapGetters([
        "currentUser",
        "unread",
        "selectItems",
      ])
    },

    mounted() {
      this.loginUserInfo = common.store.get("loginUser")
      setTimeout(() => {
        this.handleScreenStatus()
      })
    },

    created() {
      // 登录失效, 重新登录
      if (!this.currentUser.user) {
        this.$router.push("/login")
      }
      
    },
  }
</script>
<style lang="scss" scoped>
  .header {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    height: 50px;
    font-size: 22px;
    color: #fff;
    .el-dropdown-link {
      color: #fff;
      cursor: pointer;
    }
    .el-dropdown-menu__item {
      text-align: center;
    }
    // 收缩按钮
    .collapse-btn {
      position: relative;
      top: 50%;
      left: 0%;
      transform: translate(0%, -50%);
      text-align: center;
      float: left;
      height: 40px;
      width: 40px;
      margin: 0 15px;
      cursor: pointer;
      line-height: 40px;
    }
    .title-wrapper {
      float: left;
      font-size: 16px;
      font-weight: 500;
      margin-right: 30px;
      line-height: 50px;
      .project {
        font-size: 14px;
        margin-right: 5px;
      }
    }
    .header-right {
      height: inherit;
      float: right;
      padding-right: 25px;
      .user-icon {
        display: flex;
        height: inherit;
        align-items: center;
        .user-avator {
          margin: 0 10px;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          img {
            display: block;
            width: 100%;
            height: 100%;
            border-radius: 50%;
          }
        }
      }
    }
    .btn-fullscreen {
      transform: rotate(45deg);
      margin-right: 5px;
      margin-top: 2px;
    }
    .btn-bell,
    .btn-fullscreen {
      position: relative;
      font-size: 20px;
      text-align: center;
      border-radius: 15px;
      cursor: pointer;
    }
    .btn-bell-badge {
      position: absolute;
      right: 0;
      top: -2px;
      width: 8px;
      height: 8px;
      border-radius: 4px;
      background: #f56c6c;
      color: #fff;
    }
    .btn-bell .el-icon-bell {
      color: #fff;
    }
    .btn-bell, .btn-fullscreen {
      position: relative;
      font-size: 20px;
      text-align: center;
      border-radius: 15px;
      cursor: pointer;
      margin-right: 10px;
      .btn-bell-num {
        position: absolute;
        text-align: center;
        font-size: 10px;
        min-width: 14px;
        line-height: 14px;
        background-color: #df3c2f;
        border-radius: 10px;
        color: #fff;
        right: -7px;
        top: -3px;
        padding: 0 4px;
      }
    }
    .btn-bell-badge {
      position: absolute;
      right: 0;
      top: -2px;
      width: 8px;
      height: 8px;
      border-radius: 4px;
      background: #f56c6c;
      color: #fff;
    }
    .btn-bell .el-icon-bell {
      color: #fff;
    }
    .notifications-box {
      position: absolute;
      width: 400px;
      border: 1px solid #e3e3e3;
      background: #fff;
      border-radius: 4px;
      box-shadow: 0 8px 12px 0 rgba(0, 0, 0, 0.12);
      z-index: 12;
      top: 50px;
      right: 40px;
      font-size: 12px;
      .title {
        padding: 10px 16px;
        font-size: 14px;
        color: #000;
        border-bottom: 1px solid #e3e3e3;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 500;
        .read {
          cursor: pointer;
          color: #409EFF;
          font-size: 12px;
          font-weight: 400;
          i {
            font-weight: 600;
            font-size: 18px;
          }
        }
      }
      .detail {
        .no-detail {
          color: #777;
          text-align: center;
          padding: 40px 0;
          font-size: 14px;
        }
        .detail-list {
          .detail-sigle {
            color: #666;
            display: flex;
            justify-content: space-between;
            border-bottom: 1px solid #e3e3e3;
            padding: 10px 16px;
            cursor: pointer;
            &:last-child {
              border-bottom: 0;
            }
            .detail-sigle-left {
              width: calc(100% - 40px);
              div:first-child {
                color: #333;
                font-size: 14px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                margin-bottom: 6px;
              }
              div:nth-child(2) {
                color: #666;
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                overflow: hidden;
                margin-bottom: 6px;
              }

            }
            .detail-sigle-right {
              div:first-child {
                color: #409EFF;
                cursor: pointer;
                i {
                  font-weight: 600;
                  font-size: 18px;
                }
              }
            }
          }
          .detail-more {
            text-align: center;
            cursor: pointer;
            color: #409EFF;
            padding: 10px 0;
          }
        }
      }
      .bottom {
        border-top: 1px solid #e3e3e3;
        text-align: center;
        padding: 10px 16px;
        color: #409EFF;
        cursor: pointer;
      }
    }
    .export {
      div {
        line-height: 32px;
        display: flex;
        span {
          width: 60px;
          i {
            color: #df3c2f;
          }
        }
        margin-bottom: 4px;
        &:last-child {
          .textarea {
            flex: 1;
          }
        }
      }
      .export-apply {
        align-items: center;
        p {
          margin-right: 10px;
        }
      }
    }
  }
</style>
