// 接口请求、环境参数
import Vue from 'vue'
import axios from 'axios'
// axios.defaults.withCredentials = true;
Vue.prototype.axios = axios
import store from './store'
import bus from './bus'
import { Loading, Message } from 'element-ui'
import CryptoJS from 'crypto-js'
import indexVuex from '../vuex/index'
import otherConstants from '../constants/other'

const host = location.host // 本地开发时可通过修改host切换到其他环境
const envInfo = otherConstants.envConfig[host] || otherConstants.envConfig.default

// 资源类型
export default {
  store: store,
  env: envInfo.env, // 当前环境
  project: envInfo.project, // 当前项目
  urls: {
    server: envInfo.api.question,
    help: envInfo.api.help + '/index.php'
  },
  lastTime: 0, // 记录请求refresh的次数
  lastPayload: [], // 上一次失败的函数

  /**
   * 将请求参数添加到url上
   * @param paramObj
   * @param encodeURI 是否encodeURI
   * @returns {string}
   */
  paramToStr(paramObj, encodeURI = false) {
    let result = ''
    Object.keys(paramObj).forEach((item, index) => {
      if (paramObj[item] !== '') {
        if (!encodeURI) {
          result += item + '=' + paramObj[item] + '&'
        } else {
          result += item + '=' + encodeURIComponent(paramObj[item]) + '&'
        }
      }
    })
    result = result.slice(0, -1)
    return result
  },

  /**
   * 网络请求 题目管理
   * type  值为POST时发起post请求，否则发起get请求
   */
  request(payload, isShowLoading = true) {
    const self = this
    const _config = {
      timeout: 900000
    }
    let loading = null

    // 公共加载态，isShowLoading 为 false 时不显示
    if (isShowLoading) {
      loading = Loading.service({
        lock: true,
        spinner: 'el-icon-loading',
        target: '.content-box',
        text: '',
        background: 'rgba(255, 255, 255, 0.0)'
      })
    }

    // 请求成功时的执行方法
    function successBack(response) {
      if (isShowLoading) {
        loading.close()
      }

      const status = response.data.status
      if (status === 0 || payload.export) {
        // 请求成功
        payload.success && payload.success(payload.export ? response.data : response.data.data) // 执行请求成功的回调
      } else if (status === 2) {
        // token 过期重新登录
        if (!payload.refreshToken) {
          console.log('------准备刷新 Token')
          self.lastPayload.push(payload) // push上一次的函数
          setTimeout(() => {
            self.refreshToken()
          }, 1000)
        } else {
          console.log('------Refresh Token 过期--------')
          setTimeout(() => {
            window.location.href = '/#/login'
            self.store.clear('loginUser')
          }, 2000)
        }
      } else if (status === 3) {
        // 重新登录
        if (document.getElementsByClassName('el-message').length < 1) {
          Message.warning(response.data.errorCode)
        }
        if (response.data.errorCode.match('该帐号不在有效期内')) {
          bus.$emit('applyLimit', response.data)
          return
        }
        setTimeout(() => {
          window.location.href = '/#/login'
          self.store.clear('loginUser')
        }, 2000)
      } else if (status === 4) {
        // 禁止登录
        bus.$emit('forbidLimit', response.data)
        indexVuex.commit('setForbidInfo', response.data)
        window.location.href = '/#/login'
        self.store.clear('loginUser')
      } else if (status === 101) {
        //导出限制
        bus.$emit('exportLimit', response.data)
      } else {
        payload.error && payload.error(response.data.errorCode) // 执行请求成功的回调
      }
    }

    // 请求失败时的执行方法
    function errorBack(response) {
      if (isShowLoading) {
        loading.close()
      }
      if (axios.isCancel(response)) {
        return false // 手动终止请求不提示错误
      } else {
        Message.warning('网络异常')
      }
    }

    // 服务器url
    const server = payload.server || 'server'
    const serverUrl = self.urls[server]
    const cacheKey = payload.op + '&' + this.paramToStr(payload.param)
    let _getUrl = serverUrl + '?op=' + cacheKey // get请求的url

    // 是否是文件流
    if (payload.export) {
      _config.responseType = 'blob'
    }

    // 根据请求类型处理参数
    if (payload.type && payload.type.toUpperCase() == 'POST') {
      // POST 请求
      const params = payload.param
      const isJson = payload.json
      const formData = new FormData()
      const query = payload.query || {}
      let requestUrl = serverUrl + '?op=' + payload.op

      // 遍历需要添加到地址栏的字段
      for (let i in query) {
        requestUrl += '&' + i + '=' + query[i]
      }

      // 请求配置
      if (isJson) {
        _config.headers = {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
        _config['Content-Type'] = 'application/json'
      } else {
        // 将 param 放入formDate
        Object.keys(payload.param).forEach(item => {
          formData.append(item, payload.param[item])
        })
        _config['Content-Type'] = 'multipart/form-data'
      }

      axios.post(requestUrl, isJson ? params : formData, _config).then(
        response => {
          successBack(response)
        },
        response => {
          errorBack(response)
        }
      )
    } else {
      axios.get(_getUrl, _config).then(
        response => {
          successBack(response)
        },
        response => {
          errorBack(response)
        }
      )
    }
  },

  // 刷新 token
  refreshToken() {
    if (this.lastTime == 1) {
      return
    }
    const self = this
    const _loginUser = self.store.get('loginUser') || {}
    self.lastTime = 1
    if (_loginUser.loginRefreshKey) {
      self.request({
        op: 'BackstageUser.refreshToken',
        refreshToken: true,
        param: {
          loginKey: _loginUser.loginKey,
          loginRefreshKey: _loginUser.loginRefreshKey
        },
        success(data) {
          console.log('------刷新 Token 成功------')
          // 设置登录key
          indexVuex.dispatch('setLoginKey', { loginKey: data.loginKey, loginRefreshKey: data.loginRefreshKey })
          self.lastPayload.map((item, index) => {
            console.log('------重新请求token未更新前的请求------')
            console.log(item)
            item.param.loginKey = data.loginKey
            self.request(item)
          })
          self.lastPayload = [] //清空上次的函数
          self.lastTime = 0
        },
        error(errorCode) {
          Message.warning('登录过期,请重新登录')
          window.location.href = '/#/login'
          self.store.clear('loginUser')
        }
      })
    } else {
      Message.warning('登录过期, 请重新登录')
      window.location.href = '/#/login'
      self.store.clear('loginUser')
    }
  },

  /**
   * 睛瞳 网络请求
   * @param payload 请求配置, 详细参数见 commonApi
   * @param isShowLoading 是否显示加载样式
   */
  JTApi(payload, isShowLoading = true) {
    const config = {
      isShowLoading: isShowLoading,
      baseUrl: 'https://loc.irisi.top/ugame/api/v1/'
    }
    this.commonApi(payload, config)
  },

  /**
   * 网络请求-17 公共
   * @param payload 请求配置
   * @param payload.api 接口地址
   * @param payload.type 请求类型 GET POST PUT DELETE
   * @param payload.export 是否为导出 文件流接口需特殊处理
   * @param payload.redirect 是否为重定向
   * @param payload.param 接口的数据
   * @param payload.query 查询数据 POST,PUT请求类型
   * @param payload.success 成功回调
   * @param payload.error 失败回调
   * @param payload.timeout 超时时间
   * @param payload.paramType 数据类型 DELETE
   * @param payload.log 日志关联 id
   * @param config.baseUrl 是否显示加载样式
   * @param config.isShowLoading 是否显示加载样式
   * @param config.timeout 超时时间
   */
  commonApi(payload, config) {
    const self = this
    const _config = {
      timeout: payload.timeout || config.timeout || 20000
    }
    // 获取登录信息
    const loginToken = self.store.get('loginToken') || {}

    console.log("xxxx", loginToken);
    
    if (loginToken && loginToken.token) {
      _config['headers'] = {
        Authorization: loginToken.token.includes('Bearer') ? loginToken.token : 'Bearer ' + loginToken.token
      }
    }

    if (payload.contentType) {
      _config['headers']['Content-Type'] = payload.contentType
    }

    let isShowLoading = config.isShowLoading
    let loading = null
    if (isShowLoading) {
      loading = Loading.service({
        lock: true,
        spinner: 'el-icon-loading',
        target: '.content-box',
        text: '数据加载中',
        background: 'rgba(255, 255, 255, 0.7)'
      })
    }

    // 服务器url
    let serverUrl = config.baseUrl + payload.api
    if (
      payload.type &&
      (payload.type.toUpperCase() == 'GET' || (payload.type.toUpperCase() == 'DELETE' && !Array.isArray(payload.param)))
    ) {
      const cacheKey = this.paramToStr(payload.param, true)
      serverUrl = serverUrl + '?' + cacheKey // get请求的url
    }
    if (
      payload.type &&
      (payload.type.toUpperCase() == 'POST' || payload.type.toUpperCase() == 'PUT') &&
      payload.query
    ) {
      const cacheKey = this.paramToStr(payload.query, true)
      serverUrl = serverUrl + '?' + cacheKey // get请求的url
    }

    // 是否是文件流
    if (payload.export) {
      _config.responseType = 'blob'
    }
    console.log(serverUrl)

    if (payload.type && payload.type.toUpperCase() == 'GET') {
      axios.get(serverUrl, _config).then(
        response => {
          successBack(response)
        },
        response => {
          errorBack(response)
        }
      )
    } else if (payload.type && payload.type.toUpperCase() == 'POST') {
      axios.post(serverUrl, payload.param, _config).then(
        response => {
          successBack(response)
        },
        response => {
          errorBack(response)
        }
      )
    } else if (payload.type && payload.type.toUpperCase() == 'PUT') {
      axios.put(serverUrl, payload.param, _config).then(
        response => {
          successBack(response)
        },
        response => {
          errorBack(response)
        }
      )
    } else if (payload.type && payload.type.toUpperCase() == 'DELETE') {
      if (Array.isArray(payload.param) || payload.paramType == 'body') {
        _config.data = payload.param
      }
      axios.delete(serverUrl, _config).then(
        response => {
          successBack(response)
        },
        response => {
          errorBack(response)
        }
      )
    }

    // 请求成功时的执行方法
    function successBack(response) {
      if (isShowLoading) {
        loading.close()
      }
      let status = response.data.success || payload.export || payload.redirect
      let _result = {}
      if (status) {
        // 请求成功
        _result = response.data
        payload.success && payload.success(_result) // 执行请求成功的回调
        if (_result.data && _result.data.existsError) {
          return
        }
        self.getApiLogConfig(payload, config, _result.data) // 获取日志配置，推送日志
      } else {
        payload.error && payload.error(response.data.message, response.data.code) // 执行请求成功的回调
      }
    }

    // 请求失败时的执行方法
    function errorBack(error) {
      if (isShowLoading) {
        loading.close()
      }
      if (axios.isCancel(error)) {
        return false // 手动终止请求不提示错误
      } else if (error.response && error.response.data && error.response.data.message) {
        Message.warning({
          message: error.response.data.message
        })
      } else {
        Message.warning({
          message: '网络异常'
        })
      }
    }
  },

  getApiLogConfig(payload, config, data = {}) {
    const apiConfigs = otherConstants.logConfig.api || []
    const log = payload.log || {}
    const params = payload.param || payload.query

    // 所属系统、请求方式、接口路径均匹配成功后，推送日志
    apiConfigs.forEach(item => {
      const isMatchName = log.assign && log.assign == item.name // 是否是指定的name
      const isMatchApi = item.api == payload.api || (item.api instanceof RegExp && item.api.test(payload.api)) // 是否匹配上了Api
      const isMatchConfig = !log.assign && item.system == config.system && item.type == payload.type && isMatchApi // 是否匹配到了配置
      let isMatchParam = true

      // 是否需要匹配参数
      if (item.needCheckParams && isMatchConfig) {
        for (let i in item.needCheckParams) {
          const checkParam = item.needCheckParams[i]
          if (!(params[i] == checkParam || (checkParam instanceof RegExp && params[i] && checkParam.test(params[i])))) {
            isMatchParam = false
            return
          }
        }
      }

      if (isMatchName || (isMatchConfig && isMatchParam)) {
        if (item.needCallbackData) {
          // 关联id为回调数据
          log.ids = log.callbackProp ? data[log.callbackProp] : data.id
          log.subIds = log.callbackProp && log.subIds ? log.subIds : '' // callbackProp 和 subIds 同时设置，则保留 subIds
        }
        this.postSystemLog(item, log, 'api')
      }
    })
  },

  /**
   * 推送日志
   * @param config 手动调用时传 name， 通过 api 自动调用时传 config
   * @param params 日志参数
   */
  postSystemLog(config = '', params = {}, type = 'other') {
    let logConfig = config.id ? config : ''

    // 手动调用时根据配置文件找到日志 id
    if (!logConfig) {
      const apiConfigs = otherConstants.logConfig[type] || []
      apiConfigs.forEach(item => {
        if (item.name == config) {
          logConfig = item
        }
      })
    }

    if (!logConfig || !logConfig.id) {
      console.log('缺少参数：日志id，请检查配置文件')
      return
    }

    const loginUser = this.store.get('loginUser') || {}
    const refer = (params.ids || '') + (params.subIds ? ';' + params.subIds : '')
    let param = {
      type: logConfig.id,
      refer: refer,
      loginKey: loginUser.loginKey,
      userId: loginUser.user.userId
    }
    if (params.num) {
      param.num = params.num
    }
    return new Promise((resolve, reject) => {
      this.request(
        {
          op: 'Log.createLog',
          type: 'POST',
          param: param,
          success() {
            console.log('记录日志成功：' + logConfig.desc + ', 关联id：' + (refer || '无'))
            resolve()
          },
          error(msg) {
            console.log('记录日志失败: ' + logConfig.desc)
            reject(msg)
          }
        },
        false
      )
    })
  },

  // 加密
  encodeByDES(message, key) {
    const keyHex = CryptoJS.enc.Utf8.parse(key)
    const encrypted = CryptoJS.DES.encrypt(message, keyHex, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7
    })
    return encrypted.toString()
  },

  /**
   * 缓动动画
   * @param o 缓动对象, 必须;
   * @param a 缓动属性, 字符串, 必须, 只对能通过obj[attr]或者obj.style[attr]访问的属性有效,如需分离,可在组件外部设置后再调用;
   * @param t 目标数值, 可选, 默认值为0;
   * @param r 缓动速率, 可选, 默认值为5;
   * @param callback 回调函数, 参数为isEnding, 表示动画是否结束, 可选.
   */
  animate(o, a, t, r, callback) {
    if (!(o && a)) {
      return
    }
    if (typeof callback != 'function') {
      callback = function () {}
    }

    t = t || 0
    r = r || 5
    o = o[a] != undefined ? o : o.style
    var unit = typeof o[a] == 'string' && o[a].indexOf('px') > -1 ? 'px' : ''
    var last = 0
    ;(function step() {
      var c = parseFloat(o[a])
      if (Math.abs((t - c) / r) <= 1) {
        callback(true)
        o[a] = t
        return
      }

      // 避免卡死
      if (c + (t - c) / r == last) {
        callback(true)
        return
      }

      o[a] = c + (t - c) / r + unit
      last = c + (t - c) / r
      callback(false)
      requestAnimationFrame(step)
    })()
  },

  // 过滤请求字段，即值为null、''、undefined、空数组的属性
  filterEmptyParam(param) {
    for (let i in param) {
      if (param[i] === null || param[i] === undefined || param[i] === '' || param[i].length === 0) {
        delete param[i]
      }
    }
    return param
  }
}
