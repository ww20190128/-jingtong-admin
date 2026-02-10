// 全局过滤器
// Template 中使用 {{ value | formatDate }}
// script 中使用 this.$root.$options.filters['formatTime']

/**
 * 时间过滤器
 * @param timestamp 时间戳
 * @returns {string} 格式示例：2020-09-17
 */
const formatDate = function (timestamp, split = '-') {
    if (timestamp == '' || timestamp == 'undefined' || timestamp == null || timestamp == 'null' || isNaN(timestamp)) {
        return ''
    }
    let date = new Date(timestamp)
    let year = date.getFullYear()
    let month = date.getMonth() + 1 > 9 ? date.getMonth() + 1 : '0' + (date.getMonth() + 1)
    let day = date.getDate() > 9 ? date.getDate() : '0' + date.getDate()
    return year + split + month + split + day
}

/**
 * 时间过滤器
 * @param timestamp 时间戳
 * @returns {string} 格式示例：2020-09-17 18:00:00
 */
const formatTime = function (timestamp, util = 'second') {
    if (timestamp == '' || timestamp == 'undefined' || timestamp == null || timestamp == 'null' || isNaN(timestamp)) {
        return ''
    }
    let date = new Date(timestamp)
    let year = date.getFullYear()
    let month = date.getMonth() + 1 > 9 ? date.getMonth() + 1 : '0' + (date.getMonth() + 1)
    let day = date.getDate() > 9 ? date.getDate() : '0' + date.getDate()
    let hour = date.getHours() > 9 ? date.getHours() : '0' + date.getHours()
    let minute = date.getMinutes() > 9 ? date.getMinutes() : '0' + date.getMinutes()
    let second = date.getSeconds() > 9 ? date.getSeconds() : '0' + date.getSeconds()
    return year + '-' + month + '-' + day + ' ' + hour + ':' + minute + (util == 'second' ? ':' + second : '')
}

/**
 * 时间过滤器
 * @param timestamp 时间戳
 * @returns {string} 格式示例：18:00:00
 */
const formatClock = function (timestamp, util = 'second') {
  if (timestamp == '' || timestamp == 'undefined' || timestamp == null || timestamp == 'null' || isNaN(timestamp)) {
    return ''
  }
  let date = new Date(timestamp)
  let hour = date.getHours() > 9 ? date.getHours() : '0' + date.getHours()
  let minute = date.getMinutes() > 9 ? date.getMinutes() : '0' + date.getMinutes()
  let second = date.getSeconds() > 9 ? date.getSeconds() : '0' + date.getSeconds()
  return hour + ':' + minute + (util == 'second' ? ':' + second : '')
}

/**
 * 时间过滤器
 * @param length 时长（秒）
 * @returns {string} 格式示例：66:55:44
 */
const formatLength = function (length) {
    if (length == '' || length == 'undefined' || length == null || length == 'null' || isNaN(length)) {
        return ''
    }
    let second = parseInt(length)
    let minute = 0
    let hour = 0
    let temp = second
    if (second >= 60) {
        second = second % 60
        minute = (temp - second) / 60
        if (minute >= 60) {
            temp = minute
            minute = minute % 60
            hour = (temp - minute) / 60
        }
    }
    second = second < 10 ? ('0' + second) : second
    minute = minute < 10 ? ('0' + minute) : minute
    hour = hour < 10 ? ('0' + hour) : hour
    return hour + ':' + minute + ':' + second
}

/**
 * 时间过滤器
 * @param second
 * @returns {string} 格式示例：22时33分44秒
 */
const formatSecond = function (second) {
    if (second == '' || second == 'undefined' || second == null || second == 'null' || isNaN(second)) {
        return ''
    }
    let result = parseInt(second)
    let h = Math.floor(result / 3600);
    let m = Math.floor((result / 60 % 60));
    let s = Math.floor((result % 60));

    let res = '';
    if (h != 0) res += `${h}小时`;
    if (m != 0) res += `${m}分`;
    res += `${s}秒`;
    return res;
}

/**
 * 百分比过滤器
 * @param number 数字
 * @returns {string} 格式示例：88.88%
 */
const percent = function (number) {
  if (!number) { number = 0 }
  number = Number(number * 100).toFixed(2);
  number += "%";
  return number;
}

/**
 * 数字过滤器
 * @param number 数字
 * @param fixed 保留几位小数
 * @returns {*}
 */
const formatNumber = function (number, fixed = 2) {
  if (!number || !number.toFixed) { return number }
  return parseFloat(number.toFixed(fixed));
}

export default {
    formatDate,
    formatTime,
    formatClock,
    percent,
    formatNumber,
    formatLength,
    formatSecond
}
