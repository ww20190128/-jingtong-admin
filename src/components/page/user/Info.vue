<template>
  <div class="info">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-people"></i> 账号信息 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <div class="common-footer" v-if="editVisible">
        <el-button @click="editVisible = false">取 消</el-button>
        <el-button type="danger" @click="saveEdit('editForm')">保存</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import common from '../../../utils/common.js'
import ImageCut from '../../common/ImageCut' // 裁剪图片
import { mapState, mapGetters, mapActions } from 'vuex'
import Privilege from './Privilege'
export default {
  name: 'user-info',
  components: {
    ImageCut,
    Privilege
  },
  data() {
    // 检查姓名
    var checkName = (rule, userName, callback) => {
      userName = userName.trim()
      if (!userName) {
        return callback(new Error('请输入姓名'))
      }
      if (userName.length >= 15) {
        return callback(new Error('姓名过长'))
      }
      callback()
      return true
    }
    return {
      editRules: {
        userName: [{ validator: checkName, trigger: 'blur' }],
        password: [
          {
            required: true,
            message: '请输入密码',
            trigger: 'blur'
          }
        ]
      },
      editVisible: false, // 详情显示
      // 编辑框
      editForm: {
        userName: '',
        password: '',
        base64Image: '',
        shareUserIds: ''
      },
      privilegeTree: [],
      user: [],
      userExportPrivileges: [],
      privilegeCheckList: {}, // 权限改变
      effectiveTime: [],
      activeName: 'userInfo',
      loginList: [] //登录列表
    }
  },
  computed: {
    ...mapGetters(['currentUser', 'selectItems'])
  },
  mounted() {
    this.getUserInfo()
  },
  created() {},
  activated() {
    this.getUserInfo()
    this.editVisible = false
  },
  methods: {
    // 权限改变
    callBackPrivilegeCheck: function (checkList) {
      this.privilegeCheckList = checkList
    },
    // 获取用户信息
    getUserInfo() {
      var self = this
      common.JTApi({
        api: 'getinfo',
        type: 'GET',
        param: {},
        success(data) {
          self.$store.dispatch('setCurrentUser', data)
        },
        error(errorCode) {
          self.$message({
            message: '' + errorCode,
            type: 'warning'
          })
        }
      })
    },
    // 显示修改弹窗
    showEdit() {
      this.editForm = {
        userName: this.user.userName,
        password: '******',
        phone: this.user.phone,
        base64Image: '',
        status: this.user.status ? '1' : '0',
        shareUserIds: this.user.shareUserIds.map(id => parseInt(id, 10))
      }
      this.editVisible = !this.editVisible
    },

    // 将时间Y-m-d 格式显示
    timeStr(timestamp) {
      const formatTime = this.$root.$options.filters['formatTime']
      return formatTime(timestamp * 1000)
    },

    // 保存编辑
    saveEdit(formName) {
      var self = this
      if (!this.editForm.userName.trim()) {
        this.$message({
          message: '请输入姓名',
          type: 'warning'
        })
        return
      }
      if (!this.editForm.password.trim()) {
        this.$message({
          message: '请输入密码',
          type: 'warning'
        })
        return
      }
      if (this.editForm.shareUserIds.length <= 0) {
        this.$message({
          message: '请选择绑定的分享用户',
          type: 'warning'
        })
        return
      }
      let _startTime = this.effectiveTime[0] ? self.effectiveTime[0].getTime() / 1000 : 0
      let _endTime = this.effectiveTime[1] ? self.effectiveTime[1].getTime() / 1000 : 0
      // 选中的权限id
      let _privilegeCheckList = JSON.stringify(this.privilegeCheckList)
      // 修改
      common.request({
        op: 'BackstageUser.reviseUser',
        type: 'get',
        param: {
          id: self.user.userId,
          loginKey: self.currentUser.loginKey,
          userId: self.currentUser.userId,
          userName: self.editForm.userName.trim(),
          phone: self.editForm.phone,
          password: self.editForm.password.trim(),
          map: _privilegeCheckList || '',
          status: self.editForm.status,
          startTime: _startTime,
          endTime: _endTime,
          shareUserIds: self.editForm.shareUserIds
        },
        success(data) {
          self.$message.success(`修改 ${self.editForm.userName} 成功`)
          self.user = data.user
          self.privilegeTree = data.privilegeTree
          self.editVisible = false
          if (self.user.userId == self.currentUser.userId) {
            // 删除登录信息
            common.store.clear('loginUser') // 保存用户信息
            common.store.clear('loginKey') // 保存本次登录的key
            // 删除缓存信息
            self.$router.push('/login')
          }
        },
        error(errorCode) {
          self.$message({
            message: '' + errorCode,
            type: 'warning'
          })
        }
      })
    },
    //标红table
    tableRowClassName({ row, rowIndex }) {
      if (row.forbid == 1) {
        return 'warning-row'
      }
      return ''
    },
    //确认
    operate(id) {
      this.$confirm('是否确定限制/解禁该条登录设备信息?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.forbid(id)
        })
        .catch(() => {})
    },
    //封禁或解禁
    forbid(id) {
      let self = this
      // 请求参数
      let param = {
        loginKey: this.currentUser.loginKey,
        id: id
      }
      common.request({
        op: 'User.forbidIp',
        param: param,
        success(data) {
          self.loginList = data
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
</script>
<style lang="scss" scoped>
/deep/ .el-collapse-item__content {
  display: flex;
}
.user-info {
  width: 50%;
  .el-input {
    width: 200px;
  }
  .el-select {
    width: 200px;
  }
}
.edit-btn {
  height: 25px;
  margin-bottom: 10px;
  cursor: pointer;
  //background: rgba(0, 0, 0, 0.4);
  font-size: 15px;
  .el-icon-edit {
    line-height: 25px;
    width: 25px;
    height: 25px;
    color: #fff;

    border-radius: 50%;
    text-align: center;
    margin-right: 10px;
    background: #45a8f8;
    &.editVisible {
      background: rgb(250, 113, 125) !important;
    }
  }
  span {
    color: #45a8f8;
    font-size: 15px;
    line-height: 25px;
    &.editVisible {
      color: rgb(250, 113, 125);
    }
  }
}
/deep/ .el-form-item {
  margin-bottom: 12px;
}
.red {
  color: red;
}
/deep/ .login-table .warning-row {
  color: red;
}
</style>
