// 题库
import common from '../../utils/common'
import Vue from 'vue'

let v = new Vue()
const state = {
  selectItems: {}, //题目管理下拉选项
  repeatData: {} //排重结果
}
const mutations = {
  setSelectItems: (state, data) => {
    state.selectItems = data
  },
  setRepeatData: (state, data) => {
    state.repeatData = data
  }
}
const actions = {
  // 获取下拉选项
  getSelectItem(context) {
    let info = common.store.get('loginUser')
    return
    common.request(
      {
        op: 'Backstage.getSelectItems',
        param: {
          loginKey: info.loginKey
        },
        success(data) {
          const selectItems = {
            option_userList: data.userList,
            option_testPaperList: data.testPaperList,
            option_brokerageStatusList: data.brokerageStatusList
          }
          // 合并已有值
          context.commit('setSelectItems', Object.assign({}, context.getters.selectItems, selectItems))
        },
        error(errorCode) {
          v.$message({
            message: '' + errorCode,
            type: 'warning'
          })
        }
      },
      false
    )
  }
}

const getters = {
  selectItems: state => state.selectItems,
  repeatData: state => state.repeatData
}

export default {
  state,
  mutations,
  actions,
  getters
}
