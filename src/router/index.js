import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      redirect: '/user/info'
    },
    {
      path: '/',
      component: resolve => require(['../components/base/Home.vue'], resolve),
      meta: {
        title: '自述文件'
      },
      children: [
        // 账号管理
        {
          name: 'user-list',
          path: '/user/list',
          component: resolve => require(['../components/page/user/List.vue'], resolve),
          meta: {
            title: '账号列表'
          }
        },
        // 账号信息
        {
          name: 'user-info',
          path: '/user/info',
          component: resolve => require(['../components/page/user/Info.vue'], resolve),
          meta: {
            title: '账号信息'
          }
        },
        // 测评列表
        {
          name: 'app-testPaperList',
          path: '/app/testPaperList',
          component: resolve => require(['../components/page/app/TestPaperList.vue'], resolve),
          meta: {
            title: '测评列表'
          }
        },
        {
          name: 'app-classify',
          path: '/app/classify',
          component: resolve => require(['../components/page/app/Classify.vue'], resolve),
          meta: {
            title: '维护分类'
          }
        },

        // 创建账号
        {
          name: 'user-create',
          path: '/user/Create',
          component: resolve => require(['../components/page/user/Create.vue'], resolve),
          meta: {
            title: '创建账号'
          }
        },
        //消息
        {
          name: 'news-list',
          path: '/news/list',
          component: resolve => require(['../components/page/news/List.vue'], resolve),
          meta: {
            title: '消息列表'
          }
        },
        // 轮播图列表
        {
          name: 'banner-list',
          path: '/banner/list',
          component: resolve => require(['../components/page/banner/List.vue'], resolve),
          meta: {
            title: '轮播图列表'
          }
        },
        {
          name: 'banner-create',
          path: '/banner/create',
          component: resolve => require(['../components/page/banner/Create.vue'], resolve),
          meta: {
            title: '轮播图创建'
          }
        },
        // 新闻列表
        {
          name: 'news-list',
          path: '/news/list',
          component: resolve => require(['../components/page/news/List.vue'], resolve),
          meta: {
            title: '资讯列表'
          }
        },
        {
          name: 'news-create',
          path: '/news/create',
          component: resolve => require(['../components/page/news/Create.vue'], resolve),
          meta: {
            title: '资讯创建'
          }
        },
        // 任务列表
        {
          name: 'task-list',
          path: '/task/list',
          component: resolve => require(['../components/page/task/List.vue'], resolve),
          meta: {
            title: '任务列表'
          }
        },
        {
          name: 'task-create',
          path: '/task/create',
          component: resolve => require(['../components/page/task/Create.vue'], resolve),
          meta: {
            title: '任务创建'
          }
        },

        // 订单列表
        {
          name: 'order-list',
          path: '/order/list',
          component: resolve => require(['../components/page/order/List.vue'], resolve),
          meta: {
            title: '订单列表'
          }
        },

        // APP用户
        {
          name: 'appUser-list',
          path: '/appUser/list',
          component: resolve => require(['../components/page/appUser/List.vue'], resolve),
          meta: {
            title: '用户列表'
          }
        },
        {
          name: 'appUser-projectList',
          path: '/appUser/projectList',
          component: resolve => require(['../components/page/appUser/ProjectList.vue'], resolve),
          meta: {
            title: '用户剪辑工程列表'
          }
        },
        {
          name: 'appUser-templateList',
          path: '/appUser/templateList',
          component: resolve => require(['../components/page/appUser/TemplateList.vue'], resolve),
          meta: {
            title: '用户剪辑模板列表'
          }
        },
        {
          name: 'appUser-projectClipList',
          path: '/appUser/projectClipList',
          component: resolve => require(['../components/page/appUser/ProjectClipList.vue'], resolve),
          meta: {
            title: '用户剪辑成品列表'
          }
        },
        {
          path: '/404',
          component: resolve => require(['../components/base/404.vue'], resolve),
          meta: {
            title: '404'
          }
        },
        {
          path: '/403',
          component: resolve => require(['../components/base/403.vue'], resolve),
          meta: {
            title: '403'
          }
        }
      ]
    },
    {
      path: '/login',
      component: resolve => require(['../components/base/Login.vue'], resolve)
    },
    {
      path: '*',
      redirect: '/404'
    }
  ]
})
