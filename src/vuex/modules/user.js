// 用户信息相关
import common from '../../utils/common'
const state = {
  currentUser: '', // 当前的用户信息
  privilegeConfig: {
    // 权限对应关系
    exportObj: {},
    menuObj: {
      分销管理: 'distribute'
    }
  },
  unread: '', // 未读消息
  forbidInfo: {}, // 登录信息
  loginToken: {}, // 用户token
}

const mutations = {
  setUnread(state, data) {
    state.unread = data
  },

  //登录信息
  setForbidInfo(state, data) {
    state.forbidInfo = data
  },
  //用户token
  setUserToken(state, data) {
    state.loginToken = data
  }
}
const actions = {
  // 重置登录信息
  initLoginUser(context, payload) {
    common.request({
      op: 'User.initLoginUser',
      param: {
        loginKey: payload.loginKey
      },
      success(data) {
        // 赋值前端过期时间
        data.expiresTime = new Date().getTime() + 12 * 60 * 60 * 1000
        // 用户的权限
        const userPrivileges = data.userPrivileges || {}
        const staticPrivileges = data.staticPrivileges || []
        // 用户已有的权限
        const havePrivilege = {
          showControl: {}, // 控制显示
          opControl: {} // 控制操作
        }

        if (staticPrivileges.length > 0) {
          staticPrivileges.forEach(item => {
            if (item.type == 1) {
              // 控制显示
              havePrivilege.showControl[item.name] = item.open
            } else if (item.type == 2) {
              // 控制操作
              havePrivilege.opControl[item.name] = item.open
            }
          })
        }
        const menuObj = state.privilegeConfig.menuObj
        // 禁止显示的菜单
        const forbiddenMenu = []
        for (let i in havePrivilege.showControl) {
          if (!havePrivilege.showControl[i]) {
            forbiddenMenu.push(menuObj[i])
          }
        }
        context.getters.currentUser.privilegeTree = data.privilegeTree || []
        context.getters.currentUser.userId = data.user.userId
        context.getters.currentUser.loginKey = payload.loginKey
        context.getters.currentUser.loginRefreshKey = payload.loginRefreshKey
        context.getters.currentUser.user = data.user
        context.getters.currentUser.userPrivileges = userPrivileges
        context.getters.currentUser.staticPrivileges = staticPrivileges
        context.getters.currentUser.havePrivilege = havePrivilege
        context.getters.currentUser.forbiddenMenu = forbiddenMenu
        data.loginKey = payload.loginKey
        data.loginRefreshKey = payload.loginRefreshKey
        common.store.set('loginUser', data)
      },
      error(errorCode) {}
    })
  },

  // 重新设置用户信息
  setCurrentUser(context, loginUser) {
    common.store.set('loginUser', loginUser) // 保存用户信息
    const currentUser = context.getters.currentUser
    if (loginUser.loginKey != currentUser.loginKey || loginUser.loginRefreshKey != currentUser.loginRefreshKey) {
      context.getters.currentUser.loginKey = loginUser.loginKey
      context.getters.currentUser.loginRefreshKey = loginUser.loginRefreshKey
      context.getters.currentUser.user = loginUser.user
      context.getters.currentUser.staticPrivileges = loginUser.staticPrivileges
      context.getters.currentUser.userPrivileges = loginUser.userPrivileges
    }
  },

  // 重新设置用户的登录信息
  setUserToken(context, token) {
    common.store.set('token', token)
  },

  // 重新设置用户登录key
  setLoginKey(context, data) {
    const loginUser = common.store.get('loginUser')
    if (!loginUser) {
      return
    }
    context.getters.currentUser.loginKey = data.loginKey
    context.getters.currentUser.loginRefreshKey = data.loginRefreshKey
    loginUser.loginKey = data.loginKey
    loginUser.loginRefreshKey = data.loginRefreshKey
    common.store.set('loginUser', loginUser) // 保存用户信息
  },

  getPrivileges(context) {
    const loginUser = common.store.get('loginUser')
    const currentUser = context.getters.currentUser
    if (loginUser) {
      common.request({
        op: 'BackstageUser.userInfo',
        param: {
          loginKey: loginUser.loginKey,
          userId: loginUser.user.userId
        },
        success(data) {
          // 重新获取缓存，勿删
          const loginUser = common.store.get('loginUser')
          loginUser.staticPrivileges = data.staticPrivileges
          loginUser.user = data.user
          loginUser.userPrivileges = data.userPrivileges
          common.store.set('loginUser', loginUser)
          if (loginUser.user.userId != currentUser.userId) {
            location.reload()
          }
        },
        error(errorCode) {}
      })
    }
  },

  // 获取消息
  getUnreadList(context) {
    const loginUser = common.store.get('loginUser')
    if (loginUser) {
      common.request(
        {
          op: 'BackstageUser.getMessageList',
          param: {
            userId: loginUser.user.userId,
            loginKey: loginUser.loginKey,
            isRead: 0,
            pageLimit: 3
          },
          success(data) {
            context.commit('setUnread', data)
          },
          error(errorCode) {}
        },
        false
      )
    }
  }
}

const getters = {
  // 获取当前的用户
  currentUser: state => {
    const loginUser = common.store.get('loginUser') || {}
    // 用户的权限
    const userPrivileges = loginUser.userPrivileges || {}
    const staticPrivileges = loginUser.staticPrivileges || []
    // 用户已有的权限
    const havePrivilege = {
      showControl: {}, // 控制显示
      opControl: {} // 控制操作
    }
    if (staticPrivileges.length > 0) {
      staticPrivileges.forEach(item => {
        if (item.type == 1) {
          // 控制显示
          havePrivilege.showControl[item.name] = item.open
        } else if (item.type == 2) {
          // 控制操作
          havePrivilege.opControl[item.name] = item.open
        }
      })
    }
    const menuObj = state.privilegeConfig.menuObj
    // 禁止显示的菜单
    const forbiddenMenu = []
    for (let i in havePrivilege.showControl) {
      if (!havePrivilege.showControl[i]) {
        forbiddenMenu.push(menuObj[i])
      }
    }
    return {
      privilegeTree: loginUser.privilegeTree || [],
      userId: (loginUser.user && loginUser.user.userId) || 0,
      loginKey: loginUser.loginKey || '',
      loginRefreshKey: loginUser.loginRefreshKey || '',
      user: loginUser.user || {},
      userPrivileges: userPrivileges, // 用户已有的权限
      staticPrivileges: staticPrivileges,
      havePrivilege: havePrivilege,
      forbiddenMenu: forbiddenMenu // 目录禁用列表，用于路由判断
    }
  },
  unread: state => state.unread,
  forbidInfo: state => state.forbidInfo
}

export default {
  state,
  mutations,
  getters,
  actions
}
