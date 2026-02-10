<template>
  <div class="login">
    <div class="contain">
      <div class="contain-left">
        <div class="contain-title">弱视训练-管理后台</div>
        <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="0px" class="content">
          <template>
            <el-tabs v-model="activeName">
              <el-tab-pane label="账号密码" name="third" class="pane">
                <!-- 用户名 -->
                <el-form-item prop="userName">
                  <el-input v-model="ruleForm.userName" placeholder="账号">
                    <el-button slot="prepend" icon="el-icon-lx-people"></el-button>
                  </el-input>
                </el-form-item>
                <!-- 密码 -->
                <el-form-item prop="password">
                  <el-input
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="密码"
                    v-model="ruleForm.password"
                    @keyup.enter.native="submitLogin('ruleForm')"
                  >
                    <el-button
                      @click="showPassword = !showPassword"
                      slot="prepend"
                      :icon="showPassword ? 'el-icon-lx-unlock' : 'el-icon-lx-lock'"
                    ></el-button>
                  </el-input>
                </el-form-item>
              </el-tab-pane>
            </el-tabs>
          </template>
          <div class="login-btn">
            <el-button type="primary" v-show="activeName != 'first'" @click="userLogin('ruleForm')">登录</el-button>
          </div>
          <div class="login-tips" v-if="false">
            <p>如忘记密码请用(手机号+验证码)登录，登录成功后请修改密码</p>
          </div>
        </el-form>
      </div>
      <img class="contain-right" src="../../assets/images/bg2.jpg" />
    </div>
  </div>
</template>
<script>

import common from '../../utils/common.js'
import PassWordUtils from '../../utils/passWordUtils.js'
import DDlogin from '../common/DDlogin'
import { mapState, mapGetters } from 'vuex'
export default {
  data: function () {
    return {
      showPassword: false, // 是否显示密码
      ruleForm: {
        userName: '',
        password: ''
      },
      rules: {
        userName: [{ required: true, message: '请输入账号', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      showImage: false,
      appid: '',
      tmp_auth_code: '',
      loginType: 2,
      phone: '',
      phoneCode: '',
      sendContent: '发送验证码',
      isSend: false,
      interval: null,
      activeName: 'third',
      isding: '', //钉钉内部进入
      loginVisible: false, //登录弹框
      receiver: '', //接收人

      loginInfo: {}, //登录信息
      applyVisible: false, //申请
      remark: '', //备注
      endTime: '', //截止日期

      applyUserId: '', //
      //限制开始时间
      pickerOptions: {
        disabledDate: time => {
          return (
            time.getTime() < Date.now() - 8.64e7 //如果没有后面的-8.64e7就是不可以选择今天的
          )
        },
        shortcuts: [
          {
            text: '明天',
            onClick(picker) {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24)
              picker.$emit('pick', date)
            }
          },
          {
            text: '一周后',
            onClick(picker) {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 7)
              picker.$emit('pick', date)
            }
          },
          {
            text: '一个月后',
            onClick(picker) {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 30)
              picker.$emit('pick', date)
            }
          }
        ]
      }
    }
  },
  components: {
    DDlogin
  },
  computed: {
    ref: {
      get: function () {
        return this.$route.query.ref
      },
      set: function (newValue) {
        this.$route.query.ref = '#/' + newValue
      }
    },
    ...mapState({})
  },
  created() {},
  mounted() {
    common.store.clear('loginUser')
  },
  watch: {},
  methods: {
    userLogin: function (formName) {
      if (this.activeName == 'third') {
        this.submitLogin(formName)
      }
    },

    //  登陆
    submitLogin(formName) {
      var self = this
      if (self.ruleForm.userName.trim() == '') {
        self.$message({
          message: '请输入用户名！',
          type: 'warning'
        })
        return false
      }
      if (self.ruleForm.password.trim() == '') {
        self.$message({
          message: '请输入密码！',
          type: 'warning'
        })
        return false
      }
      self.$refs[formName].validate(valid => {
        self.getLogin()
      })
    },

    // 登录
    async getLogin() {
      let self = this
      self.ruleForm.password = await PassWordUtils.BrowserEncrypt(self.ruleForm.password.trim() || '')
      common.JTApi(
        {
          api: 'login',
          type: 'POST',
          param: {
            username: self.ruleForm.userName.trim(),
            password: self.ruleForm.password.trim()
          },
          success(data) {
            // 登录成功
            data.expiresTime = new Date().getTime() + 12 * 60 * 60 * 1000
            self.$store.commit('setUserToken', data)
            // 进行登录成功后的下一步跳转
            setTimeout(() => {
              if (self.ref) {
                // 跳转
                window.location.href = decodeURIComponent(self.ref)
              } else {
                self.$router.push({
                  path: '/user/info',
                  query: { refresh: true }
                })
              }
            }, 1000)
            self.$message({
              message: '登录成功',
              type: 'success'
            })
          },
          error(errorCode) {
            self.$message({
              message: '' + errorCode,
              type: 'warning'
            })
          }
        },
        true
      )
    }
  }
}
</script>
<style lang="scss" scoped>
#login_container {
  height: 300px;
  text-align: center;
}
.login {
  position: relative;
  width: 100%;
  height: 100%;
  background-image: url(../../assets/images/bg1.jpg);
  background-size: 100%;
  min-width: 850px;
  overflow-x: auto;
}
.contain {
  position: relative;
  width: 850px;
  height: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  &::after {
    display: block;
    clear: both;
    content: '';
    visibility: hidden;
    height: 0;
  }
  .contain-left {
    width: 420px;
    height: 550px;
    padding: 10px 40px;
    background: #ffffff;
    box-shadow: 0px 2px 54px 0px rgba(33, 62, 81, 0.2);
    border-radius: 20px;
    position: absolute;
    left: 4px;
    z-index: 2;
    box-sizing: border-box;
    .contain-title {
      text-align: center;
      color: #222222;
      font-size: 32px;
      padding-top: 20px;
      margin-bottom: 20px;
    }
    .contain-subtitle {
      text-align: center;
      color: #222222;
      font-size: 16px;
    }
    .login-btn {
      button {
        width: 100%;
        margin-bottom: 10px;
      }
    }
    .login-tips {
      font-size: 12px;
      color: #666666;
      line-height: 20px;
    }
  }
  .contain-right {
    width: 440px;
    height: 550px;
    position: absolute;
    right: 4px;
  }
}
@media all and (max-width: 750px) {
  .login {
    min-width: 100%;
  }
  .contain {
    width: 100%;
    .contain-left {
      max-width: 100%;
      padding: 10px;
      left: 0;
    }
  }
}

.code-box {
  text-align: center;
}
.login-limit {
  div {
    line-height: 32px;
    display: flex;
    align-items: center;
    span {
      width: 60px;
      i {
        color: #df3c2f;
      }
    }
    em {
      color: #df3c2f;
      font-style: normal;
    }
  }
}
</style>
