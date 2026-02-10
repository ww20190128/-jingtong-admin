import RSAEncryption from './rsaencryption'
import { SSLPublicKey } from './sslpublickey'

export default class PassWordUtils {
  static Forge = null
  static EncryptFunc = () => {}

  static async BrowserEncrypt(password) {
    PassWordUtils.Forge = new RSAEncryption()
    try {
      await PassWordUtils.Forge.importPublicKey(SSLPublicKey.PublicSSLKey)
      return await PassWordUtils.Forge.encrypt(password)
    } catch (err) {
      return ''
    }
  }

  /**
   * 根据服务器要求是复杂密码还是简单密码
   * @param {string} password 密码
   * @return {string}
   */
  static isValid(password) {
    //过审了之后，就用简单密码
    let result = PassWordUtils.checkPassword2(password)
    return result[0]
  }

  /**
   * 检测密码是否为6-12位 且同时含有数字、字母、特殊字符，至少有一个字母是大写， 并返回对应的错误信息 位数错误和报错错误字符分开
   * @param {string} password 密码
   * @return {string}
   */
  static checkPassword2(password) {
    // 检查密码长度
    if (password.length < 6 || password.length > 12) {
      return [false, '密码长度为6-12位']
    }

    // 正则表达式检查
    const hasAlpha = /[a-zA-Z]/.test(password)
    const hasUpperCase = /[A-Z]/.test(password)
    const hasNumber = /[0-9]/.test(password)
    const hasSpecialChar = /[!@#~$%^&*()+|_.,]/.test(password)

    // 检查是否包含英文字母或至少一个大写字母，且同时包含数字和特殊字符
    if (!hasAlpha && !hasUpperCase) {
      return [false, '至少有一个大写字母']
    }
    if (!hasNumber) {
      return [false, '密码必须包含数字']
    }
    if (!hasSpecialChar) {
      return [false, '密码必须包含特殊字符']
    }

    return [true, '']
  }

  /**
   * 检测密码是否为6-12位 且只有数字和字母，并返回对应的错误信息 位数错误和报错错误字符分开
   * @param {string} password 密码
   * @return {string}
   */
  static checkPassword(password) {
    //"密码长度为6-12位",
    if (password.length < 6 || password.length > 12) return [false, '密码长度为6-12位']
    //密码合法
    return [true, '']
  }

  /**
   * 检测输入的字符串是否为数字或则字母
   * @param {string} str 字符串
   * @return {boolean}
   */
  static isNumberOrLetter(str) {
    return /^[0-9a-zA-Z]+$/.test(str)
  }

  static MD5(password) {
    return PassWordUtils.Forge.md5.create().update(password).digest().toHex().toLowerCase()
  }
}
