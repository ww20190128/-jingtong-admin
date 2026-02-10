<template>
  <!-- 权限管理 -->
  <div class="privilege">
    <div class="container-inner-wrapper">
      <div class="left-wrapper">
        <div class="tree-wrapper" v-if="tree && tree.length > 0">
          <el-tree
            node-key="id"
            class="tree"
            :data="tree"
            :props="defaultProps"
            default-expand-all
            :filter-node-method="filterNode"
            ref="tree"
          >
            <span class="custom-tree-node" slot-scope="{ node, data }">
              <span class="label" v-if="node.data.type == 2">
                <span>
                  <span :class="{ unActive: !node.data.open, active: node.data.open }">{{ node.label }}</span>
                  <i v-if="node.data.open" class="el-icon-star-on"></i>
                  <i v-else class="el-icon-star-off"></i>
                  <el-checkbox
                    :disabled="!editVisible"
                    @change="changeOpCheckbox(node)"
                    v-if="editVisible"
                    :label="node.data.open ? '可操作' : '无权操作'"
                    v-model="node.data.open"
                  ></el-checkbox>
                </span>
                <span v-if="node.data.open && userInfo && userInfo.userId && editVisible && inType(node.data.name)">
                </span>
              </span>
              <span
                class="label"
                v-else
                :class="{
                  unActive: !node.data.open && !['系统账号', '帮助中心'].includes(node.label),
                  active: node.data.open
                }"
              >
                {{ node.label }}
                <el-checkbox
                  :disabled="!editVisible"
                  @change="changeShowCheckbox(node)"
                  :label="node.data.open ? '显示' : '隐藏'"
                  v-model="node.data.open"
                ></el-checkbox>
              </span>
            </span>
          </el-tree>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import common from '../../../utils/common.js'
import { mapState, mapGetters, mapActions } from 'vuex'
import otherConstants from '../../../constants/other'
export default {
  components: {},
  data() {
    return {
      contentExamPaperIds: '',
      checkAll: false,
      isIndeterminate: true,
      questionExcel: false,
      questionWord: false,
      questionPpt: false,
      examPaperExcel: false,
      examPaperWord: false,
      examPaperPpt: false,
      examPaperPdf: false,
      groupExcel: false,
      groupWord: false,
      groupPpt: false,
      groupPdf: false,
      showPhone: false, // 能否显示手机号
      courseExcel: false,
      coursePpt: false,
      bookWord: false,
      filterText: '',
      defaultProps: {
        children: 'sublevels',
        label: 'name',
        id: 'id'
      },
      showCheckList: [], // 显示控制
      opCheckList: [], // 操作控制
      exportCheckList: [], // 导出控制选项,
      receiver: '', //接收人
      defaultPurviewProps: {
        children: 'sublevels',
        label: 'name',
        id: 'id',
        disabled: function (data, node) {
          return data.open
        }
      },

      exportArr: [], //导出数组
      purviewArr: [] //权限数组
    }
  },
  props: ['tree', 'editVisible', 'userInfo', 'userExportPrivileges'],
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val)
    }
  },
  computed: {
    selfFlag() {
      return this.userInfo.userId == this.currentUser.userId ? true : false
    },
    ...mapState({}),
    ...mapGetters(['currentUser', 'selectItems'])
  },
  mounted() {
    if (this.userInfo && this.userInfo.userId && this.userExportPrivileges && this.userExportPrivileges.length > 0) {
      this.userExportPrivileges.forEach(element => {
        if (element == 'showPhone') {
          this.showPhone = true
        } else {
          this[element] = true
        }
      })
    }
  },
  filters: {
    toStr(array) {
      return array.join(',')
    }
  },
  methods: {
    // 将时间Y-m-d 格式显示
    timeStr(row, column, timestamp) {
      const formatTime = this.$root.$options.filters['formatTime']
      return formatTime(timestamp * 1000)
    },

    inType(name) {
      if (name == '采集数据维护') {
        return true
      } else if (name == '题目维护') {
        return true
      } else if (name == '试卷维护') {
        return true
      } else {
        return false
      }
    },

    changeOpCheckbox(node) {
      let _inCheckList = false
      for (let index = 0; index < this.opCheckList.length; index++) {
        if (this.opCheckList[index].id == node.data.id) {
          this.opCheckList[index].open = node.data.open ? 1 : 0
          _inCheckList = true
        }
      }
      if (!_inCheckList) {
        this.opCheckList.push({
          id: node.data.id,
          open: node.data.open ? 1 : 0
        })
      }
      // 开启
      if (node.data.open) {
        // 开启上级
        if (node.parent && node.parent.key) {
          this.$refs.tree.getNode(node.parent.key).data.open = true
          this.changeShowCheckbox(this.$refs.tree.getNode(node.parent.key))
          // 开启上级的上级模块
          if (node.parent.parent && node.parent.parent.key) {
            this.$refs.tree.getNode(node.parent.parent.key).data.open = true
          }
        }
      }
      this.$emit('checkList', {
        show: this.showCheckList,
        op: this.opCheckList,
        export: this.exportCheckList
      })
    },
    changeShowCheckbox(node) {
      let _inCheckList = false
      for (let index = 0; index < this.showCheckList.length; index++) {
        if (this.showCheckList[index].id == node.data.id) {
          this.showCheckList[index].open = node.data.open ? 1 : 0
          _inCheckList = true
        }
      }
      if (!_inCheckList) {
        this.showCheckList.push({
          id: node.data.id,
          open: node.data.open ? 1 : 0
        })
      }
      if (node.data.open && node.parent && node.parent.key) {
        this.$refs.tree.getNode(node.parent.key).data.open = true
        this.showCheckList.push({
          id: this.$refs.tree.getNode(node.parent.key).data.id,
          open: 1
        })
      }
      this.$emit('checkList', {
        show: this.showCheckList,
        op: this.opCheckList,
        export: this.exportCheckList
      })
    },

    //权限
    changePurviewCheckbox(node, data) {
      this.getPurviewArr(node.data, node.data.purview)
      this.openPurview(node)
      this.closePurview(node)
    },
    //开启
    openPurview(node) {
      if (node.data.purview) {
        // 开启上级
        let parentNode = node.parent
        if (parentNode && parentNode.key && !parentNode.data.purview) {
          let parentNodeInfo = this.$refs.tree.getNode(parentNode.key).data
          this.$set(parentNodeInfo, 'purview', true)
          this.getPurviewArr(parentNodeInfo, true)
          this.openPurview(parentNode)
        }
      }
    },
    //关闭
    closePurview(node) {
      //关闭
      if (!node.data.purview) {
        let childNodes = node.childNodes
        if (childNodes.length) {
          childNodes.map((item, index) => {
            if (item.data.purview) {
              let childNode = this.$refs.tree.getNode(item.key).data
              this.$set(childNode, 'purview', false)
              this.getPurviewArr(childNode, false)
              this.closePurview(item)
            }
          })
        }
      }
    },
    //设置权限数组
    getPurviewArr(data, purview) {
      let index = this.purviewArr.findIndex(value => value.id == data.id)
      if (purview) {
        //添加
        if (index == -1) {
          this.purviewArr.push(data)
        } else {
          this.$set(this.purviewArr, index, data)
        }
      } else if (index != -1) {
        //取消
        this.purviewArr.splice(index, 1)
      }
    },
    ...mapActions([])
  }
}
</script>
<style lang="scss" scoped>
.container-inner-wrapper {
  margin-top: 10px;
  margin-left: 10px;
  margin-right: 10px;
  margin-bottom: 10px;
  display: flex;
  justify-content: flex-start;
  height: auto;
  width: 100%;
  .left-wrapper {
    position: relative;
    margin-right: 80px;
    height: auto;
    max-width: 450px;
    flex: 1;
    .tree-wrapper {
      .filter-input {
        width: 50%;
      }
      .tree {
        position: relative;
        font-size: 15px;
        overflow: auto;
        padding: 20px 0;
        /deep/ .el-tree-node {
          display: block;
          .el-button {
            padding: 5px 10px;
          }
        }
        .custom-tree-node {
          position: relative;
          flex: 1;
          //   display: flex;
          //   align-items: center;
          //   justify-content: space-between;
          padding-right: 8px;
          .unActive {
            color: rgba(0, 0, 0, 0.4);
            text-decoration: line-through;
          }
          .purview-color {
            margin-left: 20px;
            /deep/ .el-checkbox__input.is-checked .el-checkbox__inner {
              background-color: #df3c2f;
              border-color: #df3c2f;
            }
            /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
              color: #df3c2f;
            }
          }
        }
      }
    }
  }
  .right-wrapper {
    flex: 1;
    max-width: 600px;
    .content-wrapper {
      .title {
        line-height: 40px;
        font-size: 15px;
      }
    }
  }
  .active {
    color: rgb(236, 127, 255);
  }
  .apply-purview {
    .title {
      display: flex;
      justify-content: space-between;
      padding-right: 10px;
      margin-bottom: 10px;
    }
  }
  .self-color {
    /deep/ .el-checkbox__input.is-checked .el-checkbox__inner {
      background-color: #df3c2f;
      border-color: #df3c2f;
    }
    /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
      color: #df3c2f;
    }
    /deep/ .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner {
      background-color: #f2f6fc;
      border-color: #dcdfe6;
    }
    /deep/ .el-checkbox__input.is-disabled + span.el-checkbox__label {
      color: #c0c4cc;
    }
  }
}
</style>
