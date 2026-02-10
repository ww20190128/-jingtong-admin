// 其他常量（与后端约定的值、配置信息）
export default {
  // 各环境配置（用当前host匹配配置）
  envConfig: {
    'admin.zhizhou.vip': {
      env: 'prod', // 正式环境
      project: 'gk',
      api: {
        question: 'https://serve.zhile.ink', // 题库管理、用户管理
        help: 'https://serve.zhile.ink', // 帮助中心
        other: 'http://serve.zhile.ink' // java端
      }
    },
    'admin.xinlice.top': {
      env: 'prod', // 正式环境
      project: 'gk',
      api: {
        question: 'https://xince.zhile.zone', // 题库管理、用户管理
        help: 'https://xince.zhile.zone', // 帮助中心
        other: 'http://xince.zhile.zone' // java端
      }
    },
    default: {
      env: 'dev', // 开发环境
      project: 'gk', // 公考
      api: {
        // question: 'https://xince.zhile.zone', // 题库管理、用户管理
        question: 'https://loc.irisi.top/ugame/api/v1/', // 题库管理、用户管理
        help: 'http://192.168.110.133:8018', // 帮助中心
        other: 'http://39.106.73.19:10001' // java端
      }
    }
  },

  // 导航配置
  sidebar: [
    // {
    //   icon: 'el-icon-user',
    //   index: 'appUser',
    //   title: '用户管理',
    //   subs: [
    //     {
    //       index: '/appUser/list',
    //       title: '用户列表'
    //     }
    //   ]
    // },
    {
      icon: 'el-icon-document',
      index: 'news',
      title: '代理管理',
      subs: [
        {
          index: '/news/list',
          title: '代理列表'
        },
        {
          index: '/news/create',
          title: '充值审核'
        }
      ]
    },
    {
      icon: 'el-icon-s-custom',
      index: 'user',
      title: '用户账号',
      subs: [
        {
          //privilegeName: '账号列表',
          index: '/user/list',
          title: '账号列表'
        },
        {
          index: '/user/info',
          title: '账号信息'
        }
      ]
    }
  ],

  // 日志配置
  logConfig: {
    /**
     * 统一在 commonApi 成功回调中上报日志
     * id 日志类型id
     * name 日志类型常量名, 可在 log 参数中指定
     * desc 日志类型描述
     * api 日志类型对应的接口路径或正则
     * type 接口请求类型
     * needCallbackData 关联id是否需要从回调数据中获取,如需要,则在 log 参数中配置 callbackProp,默认为id
     * needCheckParams 上报日志时需要匹配的参数值
     * system 所属系统
     */
    api: []
  },

  // 导出类型文本
  exportType: {}
}
