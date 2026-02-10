<template>
  <div class="info">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-people"></i> 账号信息 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container" v-if="user && user.userId">
      <!-- 编辑按钮 -->
      <el-tooltip effect="dark" content="点击进入编辑状态" placement="top">
        <div class="edit-btn" @click="showEdit()">
          <i class="el-icon-edit" :class="{ editVisible: editVisible }"></i
          ><span :class="{ editVisible: editVisible }">{{
            editVisible
              ? '当前处于编辑状态，如确定修改，请点击下方“保存”按钮'
              : '如需修改，请点击右边按钮，进入编辑状态'
          }}</span>
        </div>
      </el-tooltip>

      <el-form
        class="user-info"
        label-position="left"
        label-width="150px"
        ref="editForm"
        :model="editForm"
        :rules="editRules"
      >
        <el-form-item label="账号:">
          <el-input
            v-model="editForm.userName"
            maxlength="20"
            v-if="editVisible && user.appId != 1"
            clearable
          ></el-input>
          <p v-else v-text="user.userName"></p>
        </el-form-item>
        <el-form-item label="有效时间:" v-if="user.appId != 1 && user.startTime">
          <div v-if="editVisible && user.userId != currentUser.userId">
            <el-date-picker
              v-model="effectiveTime"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            ></el-date-picker>
          </div>
          <div v-else>
            <span class="startTime" v-text="timeStr(user.startTime)"></span>至
            <span class="endTime" v-text="timeStr(user.endTime)"></span>
          </div>
        </el-form-item>
        <el-form-item label="手机号:">
          <el-input v-model="editForm.phone" maxlength="20" v-if="editVisible && false" clearable></el-input>
          <p v-else v-text="user.phone"></p>
        </el-form-item>
        <el-form-item label="绑定的分享账号:">
          <div v-if="user.shareUsers && user.shareUsers.length > 0">
            <el-select
              v-if="editVisible"
              filterable
              clearable
              multiple
              v-model="editForm.shareUserIds"
              placeholder="请选择绑定的分享用户"
            >
              <el-option
                v-for="item in selectItems.option_userList"
                :key="item.userId"
                :label="item.userName"
                :value="item.userId"
              ></el-option>
            </el-select>
            <p v-else>
              <el-tag
                v-for="item in user.shareUsers"
                :key="item.id"
                :label="item.userName"
                :value="item.userId"
                type="success"
                disable-transitions
                >{{ item.userName }}
              </el-tag>
            </p>
          </div>
          <div v-else>
            <div v-if="editVisible">
              <el-select
                filterable
                clearable
                multiple
                v-model="editForm.shareUserIds"
                placeholder="请选择绑定的分享用户"
              >
                <el-option
                  v-for="item in selectItems.option_userList"
                  :key="item.userId"
                  :label="item.userName"
                  :value="item.userId"
                ></el-option>
              </el-select>
            </div>
            <div v-else>没有绑定分享用户，请绑定</div>
          </div>
        </el-form-item>

        <el-form-item label="头像:" v-if="false">
          <image-cut
            v-if="editVisible"
            class="imageCut"
            :initImg="currentUser.user.icon"
            v-on:cropImg="cropImg"
          ></image-cut>
          <img v-else :src="currentUser.user.icon" class="avator" alt />
        </el-form-item>
        <el-form-item label="密码:" v-if="editVisible || user.userId == currentUser.userId">
          <el-input v-model="editForm.password" type="password" maxlength="20" v-if="editVisible" clearable></el-input>
          <p v-else-if="user.userId == currentUser.userId">*****</p>
        </el-form-item>

        <el-form-item label="状态:">
          <template>
            <el-switch
              v-if="editVisible && user.userId != currentUser.userId"
              style="display: block"
              v-model="editForm.status"
              active-color="#13ce66"
              inactive-color="#ff4949"
              :active-text="editForm.status == 0 ? '正常' : '禁用'"
              active-value="0"
              inactive-value="1"
            ></el-switch>
            <div v-else>
              <el-tag v-show="user.status == 0" type="success" disable-transitions>正常</el-tag>
              <el-tag v-show="user.status == 1" type="warning" disable-transitions>禁用</el-tag>
            </div>
          </template>
        </el-form-item>
        <el-form-item label="创建时间:" v-if="user.appId != 1 && user.createTime">
          <p v-text="timeStr(user.createTime)"></p>
        </el-form-item>
        <el-form-item label="创建者" v-if="user.appId != 1">
          <p v-if="user.createUserInfo && user.createUserInfo.userName">
            {{ user.createUserInfo.userName }}
          </p>
          <p v-else>系统</p>
        </el-form-item>
      </el-form>
      <div class="user-info" v-if="user.userId == currentUser.userId && false">
        <p>
          最近登录的设备信息(<span class="red">如发现非本人登录请点击限制登录</span>
          )
        </p>
        <el-table
          :data="loginList"
          id="tableList"
          :border="true"
          class="common-table-wrapper login-table"
          ref="multipleTable"
          row-key="id"
          :row-class-name="tableRowClassName"
          max-height="400"
        >
          <el-table-column align="left" prop="os" label="登录设备">
            <template slot-scope="scope">
              <span> {{ scope.row.os }} 的{{ scope.row.browser }} </span>
            </template></el-table-column
          >
          <el-table-column align="center" prop="address" label="登录地点"></el-table-column>
          <el-table-column align="center" prop="loginTime" label="最近登录时间" width="160">
            <template slot-scope="scope"><span v-text="timeStr(scope.row.loginTime)"> </span> </template>
          </el-table-column>
          <el-table-column align="center" label="操作" width="80">
            <template slot-scope="scope">
              <el-button type="danger" plain v-if="scope.row.forbid == 1" @click="operate(scope.row.id)"
                >解禁</el-button
              >
              <el-button type="warning" plain v-else @click="operate(scope.row.id)">限制</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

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
    ...mapGetters(['currentUser', 'selectItems']),
    // 用户id
    userId() {
      return this.$route.query.userId || 0
    }
  },
  mounted() {
    let userId = this.userId != 0 ? this.userId : this.currentUser.userId
    this.getUserInfo(userId)
  },
  created() {},
  activated() {
    let userId = this.userId != 0 ? this.userId : this.currentUser.userId
    this.getUserInfo(userId)
    this.editVisible = false
  },
  methods: {
    // 权限改变
    callBackPrivilegeCheck: function (checkList) {
      this.privilegeCheckList = checkList
    },
    // 获取用户信息
    getUserInfo(userId) {
      var self = this
      common.request({
        op: 'BackstageUser.userInfo',
        param: {
          userId: userId,
          loginKey: self.currentUser.loginKey
        },
        success(data) {
          self.user = data.user
          self.privilegeTree = data.privilegeTree
          let _startTime = new Date(data.user.startTime * 1000)
          let _endTime = new Date(data.user.endTime * 1000)
          self.effectiveTime = [_startTime, _endTime]
          self.loginList = data.loginLogList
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
