export default {

  /**
   * 防抖：短时间内大量触发同一事件，只会执行一次函数
   * @param fn 需要防抖的函数
   * @param delay 毫秒，防抖期限值
   * @returns {Function}
   */
  debounce(fn, delay) {
    let timer = null
    return function (...args) {
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        fn.apply(this, args)
      }, delay)
    }
  },

  /**
   * 节流：短时间内大量触发同一事件，那么在函数执行一次之后，指定的时间期限内不再工作
   * @param fn 需要节流的函数
   * @param delay 毫秒，节流期限值
   * @returns {function(...[*]=)}
   */
  throttle(fn, delay) {
    let last = 0 // 上次触发时间
    return (...args) => {
      const now = Date.now()
      if (now - last > delay) {
        last = now
        fn.apply(this, args)
      }
    }
  }
}
