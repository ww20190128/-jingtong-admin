<template>
  <div class="login">
    <div class="contain">
      <div class="contain-left">
        <div class="contain-title">弱视训练-管理系统</div>
        <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="0px" class="content">
          <template>
            <el-tabs v-model="activeName">
              <el-tab-pane label="验证码" name="second" class="pane" v-if="false">
                <el-form-item size="medium">
                  <el-input placeholder="请输入手机号码" v-model="phone"></el-input>
                </el-form-item>
                <el-form-item size="medium">
                  <el-input placeholder="短信验证码" v-model="phoneCode">
                    <el-button
                      slot="prepend"
                      v-cloak
                      :disabled="isSend == false ? false : true"
                      :type="isSend == false ? 'success' : 'info'"
                      plain
                      @click="sendCode()"
                      v-text="sendContent"
                    ></el-button>
                  </el-input>
                </el-form-item>
              </el-tab-pane>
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
    <!-- 登录弹框 -->
    <el-dialog title="登录提醒" :visible.sync="loginVisible" width="400px" custom-class="login-limit" center>
      <div>
        当前<em v-if="loginInfo.data">IP:{{ loginInfo.data.userAgentInfo.ip }}</em
        >在禁止列表中
      </div>
      <div>{{ loginInfo.errorCode }}</div>
      <div>
        <span><i>*</i>接收人:</span>
        <el-select v-model="receiver" placeholder="请选择" clearable filterable> </el-select>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="loginVisible = false">取 消</el-button>
        <el-button :type="receiver ? 'primary' : 'info'" @click="confirmLogin">申请</el-button>
      </span>
    </el-dialog>
    <!-- 申请弹框 -->
    <el-dialog
      title="申请提醒"
      :visible.sync="applyVisible"
      width="400px"
      custom-class="login-limit apply-limit"
      center
    >
      <div class="item">
        <span><i>*</i>接收人:</span>
      </div>
      <div class="item">
        <span><i>*</i>账号有效期:</span>
        <el-date-picker
          v-model="endTime"
          type="date"
          placeholder="选择日期"
          :picker-options="pickerOptions"
          value-format="timestamp"
        >
        </el-date-picker>
      </div>
      <div class="item">
        <span>备注:</span>
        <el-input
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          placeholder="请输入备注"
          v-model="remark"
          class="textarea"
        >
        </el-input>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="applyVisible = false">取 消</el-button>
        <el-button :type="receiver && endTime ? 'primary' : 'info'" @click="applyLogin">申请</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
  import bus from '../../utils/bus'
  import * as dd from 'dingtalk-jsapi'
  import common from '../../utils/common.js'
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
      ...mapState({}),
      ...mapGetters(['courseItems', 'forbidInfo']),

      options() {
        //1.出现二维码
        let tmpUrl = window.location.href
        tmpUrl = tmpUrl.split('/').slice(0, 3).join('/')
        let url = tmpUrl + '/index.html'
        let urlCode = url
        var ding_url = `https://oapi.dingtalk.com/connect/oauth2/sns_authorize?appid=${this.appid}&response_type=code&scope=snsapi_login&redirect_uri=${urlCode}`
        return {
          id: 'login_container', //这里需要你在自己的页面定义一个HTML标签并设置id，例如<div id="login_container"></div>或<span id="login_container"></span>
          goto: encodeURI(ding_url), //请参考注释里的方式
          style: 'border:none;background-color:none;',
          width: '300',
          height: '300',
          flag: this.activeName == 'first' ? true : false
        }
      }
    },
    created() {
      bus.$on('forbidLimit', msg => {
        this.setLoginInfo(msg)
      })
      bus.$on('applyLimit', msg => {
        console.log(msg)
        this.setApplyInfo(msg)
      })
    },
    mounted() {
      common.store.clear('loginUser')
      const env = dd.env ? dd.env.platform : 'notInDingTalk'
      if (env != 'notInDingTalk') {
        // 从钉钉内部进入
        this.isding = '1'
        this.freeLogin()
        return
      }
      // this.showQrcode();
      this.getParams()
      if (this.forbidInfo && this.forbidInfo.status == 4) {
        //弹框
        this.setLoginInfo(this.forbidInfo)
      }
    },
    watch: {
      sendContent(newVal, oldVal) {
        let reg = /^\d$/
        if (reg.test(newVal) && newVal == 0) {
          this.isSend = false
          this.sendContent = '发送验证码'
          window.clearInterval(this.interval)
        }
      }
    },
    methods: {
      userLogin: function (formName) {
        if (this.activeName == 'third') {
          this.submitLogin(formName)
        } else {
          this.phoneLogin()
        }
      },
      phoneLogin: function () {
        let self = this
        let phone = self.phone.trim()
        let phoneCode = self.phoneCode.trim()
        if (phone.length == 0) {
          self.$message({
            message: '手机号码不能为空！',
            type: 'warning'
          })
          return
        }
        if (phoneCode.length == 0) {
          self.$message({
            message: '短信验证码不能为空！',
            type: 'warning'
          })
          return
        }
        common.request(
          {
            op: 'User.phoneLogin',
            param: {
              phone: phone,
              phoneCode: phoneCode
            },
            success(data) {
              // 登录成功
              data.expiresTime = new Date().getTime() + 12 * 60 * 60 * 1000
              self.$store.dispatch('setCurrentUser', data)
              // 进行登录成功后的下一步跳转
              setTimeout(() => {
                if (self.ref) {
                  // 跳转
                  window.location.href = decodeURIComponent(self.ref)
                } else {
                  self.$router.push({
                    path: '/user/info',
                    query: { userId: data.user.userId, refresh: true }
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
          false
        )
      },
      sendCode: function () {
        let phone = this.phone.trim()
        let self = this
        if (phone.length == 0) {
          self.$message({
            message: '手机号码不能为空！',
            type: 'warning'
          })
          return
        }
        common.request(
          {
            op: 'User.sendMessage',
            param: {
              phone: phone
            },
            success(data) {
              self.$message({
                message: '手机验证码发送成功！',
                type: 'success'
              })
              self.sendContent = 60
              self.interval = window.setInterval(function () {
                self.sendContent--
              }, 1000)
              self.isSend = true
            },
            error(errorCode) {
              self.$message({
                message: '' + errorCode,
                type: 'warning'
              })
            }
          },
          false
        )
      },
      dingdingLogin: function () {
        let self = this
        common.request(
          {
            op: 'User.dingdingLogin',
            param: {
              tmp_auth_code: self.tmp_auth_code.trim(),
              isding: self.isding
            },
            success(data) {
              // 登录成功
              data.expiresTime = new Date().getTime() + 12 * 60 * 60 * 1000
              self.$store.dispatch('setCurrentUser', data)
              let url = self.ref ? decodeURIComponent(self.ref) : '#/'
              location.replace(location.protocol + '//' + location.host + '/' + url)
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
          false
        )
      },
      urlParams: function () {
        var url = decodeURIComponent(location.search) //获取url中"?"符后的字串
        var theRequest = new Object()
        var str, strs
        if (url.indexOf('?') != -1) {
          str = url.substr(1)
          strs = str.split('&')
          for (var i = 0; i < strs.length; i++) {
            theRequest[strs[i].split('=')[0]] = unescape(strs[i].split('=')[1])
          }
        }
        return theRequest
      },
      showQrcode: function () {
        let loginUrl = encodeURIComponent(window.location.href)
        let self = this
        common.request(
          {
            op: 'User.loginParams',
            param: {
              loginUrl: loginUrl
            },
            success(data) {
              if (typeof data.appid != 'undefined') {
                self.showImage = true
                self.appid = data.appid
              }
            },
            error(errorCode) {
              self.$message({
                message: '' + errorCode,
                type: 'warning'
              })
            }
          },
          false
        )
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
      getLogin() {
        let self = this
        common.JTApi(
          {
            api: 'login',
            type: 'POST',
            param: {
              useruame: self.ruleForm.userName.trim(),
              password: self.ruleForm.password.trim()
            },
            success(data) {
              // 登录成功
              data.expiresTime = new Date().getTime() + 12 * 60 * 60 * 1000
              self.$store.dispatch('setCurrentUser', data)
              // 进行登录成功后的下一步跳转
              setTimeout(() => {
                if (self.ref) {
                  // 跳转
                  window.location.href = decodeURIComponent(self.ref)
                } else {
                  self.$router.push({
                    path: '/user/info',
                    query: { userId: data.user.userId, refresh: true }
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
      },
      // 跳转获取code
      dingLoginInit() {
        const { origin, pathname } = window.location
        let REDIRECT_URI = origin + pathname
        this.$nextTick(() => {
          // 2.扫描二维码
          var hanndleMessage = event => {
            var origin = event.origin
            if (origin == 'https://login.dingtalk.com') {
              //判断是否来自ddLogin扫码事件。
              var redirect_uri = `${REDIRECT_URI}&loginTmpCode=${event.data}`
              let ref = this.ref ? decodeURIComponent(this.ref) : ''
              ref = ref.slice(2)
              var redirect_uri_check = `https://oapi.dingtalk.com/connect/oauth2/sns_authorize?appid=${this.appid}&response_type=code&scope=snsapi_login&state=${ref}&redirect_uri=${redirect_uri}`
              console.log(redirect_uri_check)
              window.location.href = redirect_uri_check
              // 扫描二维码之后地址栏会出现唯一的code 然后处理code
            }
          }
          if (typeof window.addEventListener != 'undefined') {
            window.addEventListener('message', hanndleMessage, false)
          } else if (typeof window.attachEvent != 'undefined') {
            window.attachEvent('onmessage', hanndleMessage)
          }
        })
      },
      //获取urlParams
      getParams() {
        let urlParams = this.urlParams()
        if (typeof urlParams.code != 'undefined') {
          this.tmp_auth_code = urlParams.code
          this.ref = urlParams.state
          this.dingdingLogin()
        } else {
          this.dingLoginInit()
        }
      },
      //免登陆
      freeLogin() {
        let that = this
        dd.ready(function () {
          dd.runtime.permission.requestAuthCode({
            corpId: 'ding7795288cdef3fb1f35c2f4657eb6378f', // 企业id
            onSuccess: function (info) {
              //code = info.code // 通过该免登授权码可以获取用户身份
              that.tmp_auth_code = info.code
              that.dingdingLogin()
            },
            onFail: function (err) {}
          })
        })
      },
      //申请
      confirmLogin() {
        //校验
        if (!this.receiver) {
          this.$message.warning('请选择接收人')
          return
        }
        let self = this
        let info = this.loginInfo.data
        common.request({
          op: 'Message.loginApply',
          type: 'POST',
          param: {
            receiveUserId: this.receiver,
            userId: info.userId,
            typeId: 14,
            info: JSON.stringify(info.userAgentInfo)
          },
          success(data) {
            self.loginVisible = false
            self.$message.success('申请成功，请等待主管审批')
          },
          error(errorCode) {
            self.$message({
              message: '' + errorCode,
              type: 'warning'
            })
          }
        })
      },
      //设置信息
      setLoginInfo(msg) {
        this.loginInfo = msg
        this.loginVisible = true
        setTimeout(() => {
          this.$store.commit('setForbidInfo', {})
        }, 1000)
      },
      //设置申请
      setApplyInfo(msg) {
        let data = msg.data
        this.remark = ''
        this.endTime = ''
        this.applyUserId = data.userId
        this.applyVisible = true
      },
      //申请
      applyLogin() {
        let self = this
        common.request({
          op: 'Message.validityApply',
          type: 'POST',
          param: {
            receiveUserId: this.receiver,
            userId: this.applyUserId,
            endTime: this.endTime / 1000,
            remark: this.remark
          },
          success(data) {
            self.applyVisible = false
            self.$message.success('申请成功，请等待主管审批')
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
  .apply-limit {
    .item {
      margin-bottom: 10px;
      span {
        width: 84px;
        text-align: right;
        margin-right: 4px;
      }
      div {
        flex: 1;
      }
    }
  }
</style>
