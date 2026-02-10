export default {
  /**
   * 是否手机号
   * @param value
   * @returns {boolean}
   */
  isPhone(value) {
    const reg = /^13[0-9]{9}$|14[0-9]{9}$|15[0-9]{9}$|166[0-9]{8}$|17[0-9]{9}$|18[0-9]{9}$|19[89][0-9]{8}$/
    return reg.test(value)
  },

  /**
   * 是否是url
   * @param value
   * @returns {boolean}
   */
  isUrl(value) {
    const reg = /^((ht|f)tps?:)\/\/[-A-Za-z0-9+&@#/%?=~_|!:,.;]+[-A-Za-z0-9+&@#/%=~_|]$/
    return reg.test(value)
  },

  /**
   * 是否是邮件
   * @param value
   * @returns {boolean}
   */
  isEmail(value) {
    const reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/
    return reg.test(value)
  }
}

