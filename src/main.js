import Vue from 'vue';
import axios from 'axios';
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css'; // 默认主题
// import '../static/css/theme-green/index.css';       // 浅绿色主题
import "./assets/styles/theme/default.scss";
import router from './router';
import './assets/styles/icon.css';
import App from './App';
import "babel-polyfill";
import store from './vuex'; // 引入vuex仓库
import VCharts from "v-charts"
Vue.use(ElementUI, {
  size: 'small'
});
Vue.use(VCharts)
Vue.prototype.$axios = axios;
import VueClipboards from 'vue-clipboard2'
Vue.use(VueClipboards)
import common from "./utils/common";
import filters from './utils/filters'
import mathJax from '../static/js/mathJax'
Vue.prototype.mathJax = mathJax;
// import Mock from '@/mock'

// 懒加载
import lazyLoad from 'vue-lazyload'
Vue.use(lazyLoad)


//使用钩子函数对路由进行权限跳转
router.beforeEach((to, from, next) => {
  // 登陆的账号信息
  const loginUser = common.store.get("loginUser");
  const havePrivilege = store.getters.currentUser.havePrivilege
  const forbiddenMenu = store.getters.currentUser.forbiddenMenu
  const menu = to.path.split('/')[1] || ''

  // 从工作台跳转
  if (to.query.token && to.query.refreshToken) {
    store.dispatch("initLoginUser", {
      loginKey: to.query.token,
      loginRefreshKey: to.query.refreshToken
    });
    setTimeout(() => {
      delete to.query.token;
      delete to.query.refreshToken;
      next(to)
    }, 1500)
  } else if ((!loginUser || loginUser == 'undefined' || !loginUser.expiresTime || loginUser.expiresTime < (new Date()).getTime()) && to.path !== '/login') {
    const href = encodeURIComponent('#' + to.fullPath)
    next('/login?ref=' + href);
  } else if (forbiddenMenu.length > 0 && menu && forbiddenMenu.indexOf(menu) > -1) {
    next('/403')
  } else if (to.meta.privilegeName) { //二级权限需在路由中配置对应的权限名
    havePrivilege.opControl[to.meta.privilegeName] ||
      havePrivilege.showControl[to.meta.privilegeName] ? next() : next('/403');
  } else if(to.fullPath == '/login'){
    if(from.path != '/login'){
      const href = encodeURIComponent('#' + from.fullPath)
      next('/login?ref=' + href);
    }else {
      next(false)
    }
  }else {
    next()
  }
})

//全局过滤器
Object.keys(filters).forEach(key => {
  Vue.filter(key, filters[key])
})

// 题目中自定义标签替换处理
Vue.prototype.decodeTag = function (html, imgUrlBase = '', renderFormulaAsImg = true) {
  if (!html) {
    return ''
  }

  if (typeof html == 'number') {
    html = html + ''
  }

  if (typeof html != 'string' && html.join) {
    html = html.join('<br/><br/>')
  }

  let str = ''
  try {
    // json字符串处理， 目前只有简答填空答案是数组
    const array = JSON.parse(html)
    let result = ''
    array.forEach((item, index) => {
      let trunk = item.trunk.replace(/\</g, "&lt;").replace(/\>/g, "&gt;")
      trunk = trunk.replace(/&lt;red&gt;([\s\S]*?)&lt;\/red&gt;/g,  "<span class='editor-red'>$1</span>")
      result += index + 1 + '.' + trunk + '<br/>'
    })
    str = result
  } catch(e) {
    // 其他标签处理
    str = html.replace(/\</g, "&lt;").replace(/\>/g, "&gt;")
    str = str.replace(/\u00a0/g, ' ')
    str = str.replace(/\n/g, '<br>')
    str = str.replace(/&lt;dot&gt;([\s\S]*?)&lt;\/dot&gt;/g, "<span class='editor-dot'>$1</span>")
    str = str.replace(/&lt;line&gt;([\s\S]*?)&lt;\/line&gt;/g, "<span class='editor-line'>$1</span>")
    str = str.replace(/&lt;red&gt;([\s\S]*?)&lt;\/red&gt;/g,  "<span class='editor-red'>$1</span>")
    str = str.replace(/&lt;tcenter&gt;([\s\S]*?)&lt;\/tcenter&gt;/g, "<p class='editor-tcenter'>$1</p>")
    str = str.replace(/&lt;br\/?&gt;/g, "<br/>")
    str = str.replace(/&lt;img\s(.*?)&gt;/g, "<img $1>").replace(/&lt;\/img&gt;/g, "</img>")
    // 处理公式
    if (renderFormulaAsImg && imgUrlBase) {
      // 转换成img标签
      str = str.replace(/&lt;formula\ssrc=(.*?)&gt;.*?&lt;\/formula&gt;/g, "&lt;!--[img]$1[/img]--&gt;")
    } else {
      // 转换成formula标签
      str = str.replace(/&lt;formula(.*?)&gt;/g, "&lt;formula&gt;")
    }
    // 处理图片
    if (imgUrlBase) {
      str = str.replace(/&lt;\!--\[img\](.*?)\[\/img\]--&gt;/g, function (str, group) {
        let fileName = group.split('.')[0];
        // 图片的存储地址
        let subFolder =
            (fileName.substr(0, 1).charCodeAt() +
                fileName.substr(1, 1).charCodeAt()) %
            8;

        // 获取显示宽高
        const imgInfo = {}
        group = group.replace(/\((.+)\)/g, function(group, info) {
          const infos = info.split(',')
          infos.forEach(item => {
            const attr = item.split(':')
            if (attr[1]) {
              imgInfo[attr[0]] = attr[1]
            }
          })
          return ''
        })

        // 拼接属性
        let attr = ''
        if (imgInfo.t == 'f') {
          attr += imgInfo.w ? (' width=' + imgInfo.w) : ''
          attr += imgInfo.h ? (' height=' + imgInfo.h) : ''
        }

        // 图片的url
        let url = imgUrlBase + subFolder + "/" + group;
        return "<img src='" + url + "' alt=''" + attr + " />"
      });
    }
  }
  return str
};

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app');
