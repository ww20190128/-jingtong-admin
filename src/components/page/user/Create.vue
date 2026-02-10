<template>
  <div class="create">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-people"></i> 创建账号 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-form
        class="user-info"
        label-position="left"
        label-width="100px"
        ref="editForm"
        :model="editForm"
        :rules="editRules"
      >
        <el-form-item label="账号:">
          <el-input v-model="editForm.userName" maxlength="20" clearable></el-input>
        </el-form-item>
        <el-form-item label="有效时间:">
          <div>
            <el-date-picker
              v-model="effectiveTime"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :picker-options="pickerOptions"
            ></el-date-picker>
          </div>
        </el-form-item>
        <el-form-item label="手机号:">
          <el-input v-model="editForm.phone" maxlength="20" clearable></el-input>
        </el-form-item>

        <el-form-item label="头像:" v-if="false">
          <image-cut class="imageCut" :initImg="currentUser.user.icon" v-on:cropImg="cropImg"></image-cut>
        </el-form-item>
        <el-form-item label="密码:">
          <el-input v-model="editForm.password" maxlength="20" clearable></el-input>
        </el-form-item>
        <el-form-item label="账号类型:">
          <el-select v-model="editForm.type" placeholder="账号类型">
            <el-option key="0" label="特邀推广" value="0"></el-option>
            <el-option key="1" label="管理员" value="1"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="绑定分享用户:">
          <el-select filterable clearable multiple v-model="editForm.shareUserIds" placeholder="请选择绑定的分享用户">
            <el-option
              v-for="item in selectItems.option_userList"
              :key="item.userId"
              :label="item.userName"
              :value="item.userId"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>

      <div class="common-footer">
        <el-button type="primary" @click="saveEdit('editForm')">创建</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import common from '../../../utils/common.js'
import ImageCut from '../../common/ImageCut' // 裁剪图片
import { mapState, mapGetters } from 'vuex'
import Privilege from './Privilege'
export default {
  name: 'user-create',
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
      // 编辑框
      editForm: {
        userName: '',
        type: '0',
        password: '',
        base64Image: '',
        shareUserIds: ''
      },

      privilegeTree: [],

      user: [],
      privilegeCheckList: {}, // 权限改变
      effectiveTime: [],
      activeName: 'userInfo',
      pickerOptions: {
        shortcuts: [
          {
            text: '有效期一周',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              end.setTime(start.getTime() + 3600 * 1000 * 24 * 7)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '有效期一个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              end.setTime(start.getTime() + 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '有效期三个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              end.setTime(start.getTime() + 3600 * 1000 * 24 * 90)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '有效期六个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              end.setTime(start.getTime() + 3600 * 1000 * 24 * 180)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '有效期一年',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              end.setTime(start.getTime() + 3600 * 1000 * 24 * 360)
              picker.$emit('pick', [start, end])
            }
          }
        ]
      }
    }
  },
  computed: {
    ...mapState({}),
    ...mapGetters(['currentUser', 'selectItems'])
  },
  mounted() {
    this.getStaticInfo()
  },
  created() {},
  activated() {},
  methods: {
    // 权限改变
    callBackPrivilegeCheck: function (checkList) {
      this.privilegeCheckList = checkList
    },
    // 获取配置信息
    getStaticInfo() {
      var self = this
      // 请求参数
      var param = {
        loginKey: this.currentUser.loginKey,
        userId: this.currentUser.userId
      }
      common.request({
        op: 'Backstage.staticInfo',
        param: param,
        success(data) {
          self.privilegeTree = data.privilegeTree
        },
        error(errorCode) {
          self.$message({
            message: '' + errorCode,
            type: 'warning'
          })
        }
      })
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

      let _startTime = this.effectiveTime[0] ? self.effectiveTime[0].getTime() / 1000 : 0
      let _endTime = this.effectiveTime[1] ? self.effectiveTime[1].getTime() / 1000 : 0
      // 选中的权限id
      let _privilegeCheckList = JSON.stringify(this.privilegeCheckList)
      common.request({
        op: 'BackstageUser.createUser',
        type: 'get',
        param: {
          loginKey: self.currentUser.loginKey,
          userId: self.currentUser.userId,
          base64Image: self.editForm.base64Image,
          userName: self.editForm.userName.trim(),
          password: self.editForm.password.trim(),
          type: self.editForm.type.trim(),
          phone: self.editForm.phone ? self.editForm.phone.trim() : '',
          map: _privilegeCheckList || '',
          status: self.editForm.status ? 1 : 0,
          startTime: _startTime,
          endTime: _endTime,
          shareUserIds: self.editForm.shareUserIds
        },
        success(data) {
          self.$message.success(`创建 ${self.editForm.userName} 成功`)
          self.user = data.user
          self.privilegeTree = data.privilegeTree
          self.$router.push({
            path: '/user/info',
            query: {
              userId: data.user.userId,
              refresh: true,
              openEdit: 1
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
</script>
<style lang="scss" scoped>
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
