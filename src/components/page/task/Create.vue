<template>
  <div class="create">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-people"></i> 创建任务 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-form class="task-info" label-position="left" label-width="50px" ref="editForm" :model="editForm">
        <el-form-item label="标题:">
          <el-input v-model="editForm.title" maxlength="50" clearable></el-input>
        </el-form-item>
        <el-form-item label="详情:">
          <el-input type="textarea" :rows="10" v-model="editForm.detail" maxlength="20" clearable></el-input>
        </el-form-item>
        <el-form-item label="奖励:">
          <el-input-number v-model="editForm.award" :min="1" :max="9999" clearable></el-input-number>
        </el-form-item>
        <el-form-item label="来源:">
          <el-input v-model="editForm.from" maxlength="80" clearable></el-input>
        </el-form-item>
        <div class="common-footer">
          <el-button type="primary" @click="saveEdit('editForm')">{{ editForm.id ? '修改' : '创建' }}</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import { mapState, mapGetters } from 'vuex'
  export default {
    name: 'task-create',
    data() {
      return {
        editForm: {
          title: '',
          detail: '',
          award: 1,
          from: ''
        }
      }
    },
    computed: {
      ...mapState({}),
      ...mapGetters(['currentUser', 'selectItems']),
      id() {
        return this.$route.query.id || 0
      }
    },
    mounted() {},
    created() {},
    activated() {
      if (this.$route.query.refresh) {
        if (this.id != 0) {
          this.getTaskInfo(this.id)
          this.$router.replace({
            path: '/task/create',
            query: {
              refresh: false,
              id: this.id
            }
          })
        } else {
          this.editForm = {
            id: 0,
            title: '',
            detail: '',
            award: 1,
            from: ''
          }
        }
      } else {
        if (this.id == 0) {
          this.editForm = {
            id: 0,
            title: '',
            detail: '',
            award: 1,
            from: ''
          }
        }
      }
    },
    methods: {
      // 任务信息
      getTaskInfo(id) {
        var self = this
        common.request({
          op: 'Task.taskInfo',
          param: {
            id: id
          },
          success(data) {
            self.editForm.id = data.id
            self.editForm.detail = data.detail
            self.editForm.title = data.title
            self.editForm.award = data.award
            self.editForm.from = data.from
          },
          error(errorCode) {}
        })
      },
      // 保存编辑
      saveEdit(formName) {
        var self = this

        if (this.editForm.id != 0) {
          common.request({
            op: 'Task.reviseTask',
            type: 'post',
            param: {
              loginKey: self.currentUser.loginKey,
              userId: self.currentUser.userId,
              id: self.editForm.id,
              title: self.editForm.title,
              detail: self.editForm.detail,
              award: self.editForm.award,
              from: self.editForm.from
            },
            success(data) {
              self.$message.success(`修改任务成功`)
              self.$router.push({
                path: '/task/list',
                query: {
                  refresh: true
                }
              })
            },
            error(errorCode) {
              self.$message({
                message: '' + errorCode,
                type: 'warning'
              })
            }
          })
        } else {
          common.request({
            op: 'Task.createTask',
            type: 'post',
            param: {
              loginKey: self.currentUser.loginKey,
              userId: self.currentUser.userId,
              title: self.editForm.title,
              detail: self.editForm.detail,
              award: self.editForm.award,
              from: self.editForm.from
            },
            success(data) {
              self.$message.success(`创建任务成功`)
              self.$router.push({
                path: '/task/list',
                query: {
                  refresh: true
                }
              })
            },
            error(errorCode) {
              self.$message({
                message: '' + errorCode,
                type: 'warning'
              })
            }
          })
        }
      }
    }
  }
</script>
<style lang="scss" scoped>
  .task-info {
    width: 80%;
    .el-input {
      width: 100%;
    }
  }
  .edit-btn {
    text-align: center;
    line-height: 25px;
    position: absolute;
    width: 25px;
    height: 25px;
    z-index: 5;
    top: 5px;
    left: 30px;
    background: #dae1e9;
    border-radius: 50%;
    color: #fff;
    font-size: 15px;
  }
  /deep/ .el-form-item {
    margin-bottom: 12px;
  }
</style>
