<template>
  <div
    class="desktop"
    v-if="purview && !((typeId == 105 || typeId == 205) && activeIndex==0)"
  >
    <span
      class="unfold"
      v-show="!foldFlag"
      @click="collapse"
    >展开</span>
    <div
      class="submit"
      v-show="foldFlag"
    >
      <div class="s-left">
        <span
          class="tag"
          :class="activeIndex==0?'active':''"
          v-if="accept!=3&&!(typeId == 105 || typeId == 205)"
        >提交任务
        </span>
        <div class="contain">
          {{titleObj[getLastTypeId] || ''}}ID：{{idStr}}
        </div>
        <el-button
          class="btn"
          @click="submit"
        >提交</el-button>
      </div>
      <div class="s-right" @click="collapse">
        收起<i class="el-icon-arrow-right"></i>
      </div>
    </div>
  </div>
</template>
<script>
  import { mapGetters } from "vuex"
  export default {
    data() {
      return {
        foldFlag: false,//展开收起状态
        jumpAddress: {
          'public-admin.17kjs.com': 'http://workstation.tsingzone.com/',
          '112.125.26.210': 'http://workstation.tsingzone.com/',
          'public-admin.17kgk.com': 'http://workstation.tsingzone.com/',
          '112.126.102.18': 'http://workstation.tsingzone.com/'
        },
        activeIndex: 0,
        idStr: '',//id字符串
        titleObj: {
          1: '题目',  // 题目
          2: '题组',  // 题组
          3: '真题试卷', //真题试卷
          4: '模拟试卷',//自建试卷
          6: '素材',//素材
          //7: 'id',//素材组
          8: '短视频',//短视频
          20: '图书',//图书
        },
      }
    },
    props: ['multipleSelection', 'taskId', 'typeId', 'accept', 'ids', 'group', 'purview', "onlySubmit", "deliverId", "num"],

   computed: {
      getLastTypeId() {
        let type = this.typeId.substr(1)
        return Number(type)
      },
      ...mapGetters(["currentUser", "selectItems"]),
    },

    watch: {
      multipleSelection(val) {
        let arr = val.map(ele => ele.id)
        this.idStr = arr.join(',')
      }
    },

    methods: {
      //提交
      submit() {
        if (!this.multipleSelection.length) {
          this.$message.error('最少选择一道提交')
          return
        }

        this.onCopy()
        let origin = this.jumpAddress[window.location.host] ? this.jumpAddress[window.location.host] : 'http://47.104.195.241:1716/'
        let url = origin + '#/project/myTask?token=' + this.currentUser.loginKey + '&taskId=' + this.taskId + '&typeId=' + this.typeId
        window.open(url, '_blank')
        this.$emit('emptySelection')
      },

      //展开折叠
      collapse(flag) {
        this.foldFlag = !this.foldFlag
      },

      //复制
      onCopy() {
        this.$copyText(this.idStr).then(
          res => {
            this.$message.success(`${this.titleObj[this.getLastTypeId] || ''}ID复制成功`)
          },
          err => {
            this.$message.error('复制失败，请重新复制')
          }
        )
      }
    }
  }
</script>
<style lang="scss" scoped>
  .desktop {
    .unfold {
      width: 50px;
      padding-left: 5px;
      height: 26px;
      background: #02cdbf;
      position: fixed;
      right: 0;
      bottom: 80px;
      z-index: 1002;
      color: #fff;
      border-radius: 26px 0 0 26px;
      cursor: pointer;
      text-align: center;
      line-height: 26px;
    }
    .submit {
      width: 100%;
      background: rgba(129, 129, 129, 0.9);
      height: 80px;
      position: absolute;
      z-index: 1002;
      bottom: 0;
      left: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 10px 0 0;
      color: #ffffff;
      overflow: hidden;
      .s-left {
        display: flex;
        flex: 1;
        align-items: center;
        .tag {
          flex: 0 0 auto;
          padding: 5px 10px;
          &.active {
            background: #02cdbf;
          }
        }
        .btn {
          flex: 0 0 auto;
          background: #02cdbf;
          border: none;
          color: #fff;
          margin-left: 10px;
        }
        .contain {
          flex: 0 0 calc(100% - 180px);
          margin-left: 10px;
          word-break: break-all;
          max-height: 80px;
          overflow: auto;
        }
      }
      .s-right {
        flex: 0 0 auto;
        cursor: pointer;
        font-weight: 500;
      }
      /deep/ .el-input-group__append {
        padding: 0 5px;
      }
    }
  }
</style>
