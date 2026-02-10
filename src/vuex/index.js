import Vue from 'vue'
import Vuex from 'vuex'
import common from './modules/common' // 公用仓库
import user from './modules/user' // 用户相关
import question from './modules/question' // 题库系统

Vue.use(Vuex)
export default new Vuex.Store({
  modules: {
    common,
    user,
    question
  }
})
