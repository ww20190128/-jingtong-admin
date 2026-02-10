export default {
  /**
   * 通过 url 获取文件的 blob
   * @param url 文件地址, 允许跨域
   * @returns {Promise<any>}
   */
  getBlobByUrl(url) {
    return new Promise((resolve, reject) => {
      var xhr = new XMLHttpRequest()
      xhr.open("GET", url, true)
      xhr.responseType = "blob"
      xhr.onload = function() {
        if (xhr.status === 200) {
          resolve(xhr.response)
        } else {
          reject()
        }
      }
      xhr.send()
    })
  },

  /**
   * 通过 base 信息获取文件的 blob
   * @param base64
   * @returns {Blob}
   */
  getBlobByBase64(base64) {
    const array = base64.split(',')
    const type = array[0].match(/:(.*?);/)[1]
    const bytes = window.atob(array[1])  // 去掉url的头，并转换为byte
    const ab = new ArrayBuffer(bytes.length)
    const ia = new Uint8Array(ab)
    for (var i = 0; i < bytes.length; i++) {
      ia[i] = bytes.charCodeAt(i)
    }
    return new Blob([ab], { type: type })
  },

  /**
   * 通过 blob 读取文件
   * @param blob
   * @returns {Promise<any>}
   */
  readFileByBlob(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = function () {
        resolve(reader)
      }
      reader.readAsDataURL(blob)
    })
  },

  /**
   * 通过 url 加载图片
   * @param url 可以通过src加载出来的图片地址
   * @param config
   * @returns {Promise<any>}
   */
  loadImageByUrl(url, config = {}) {
    // todo 增加错误处理机制
    return new Promise((resolve, reject) => {
      const { crossOrigin } = config
      const image = new Image()
      crossOrigin && (image.crossOrigin = crossOrigin)
      image.onload = function () {
        resolve(image)
      }
      image.src = url
    })
  },

  /**
   * 获取图片的 base64
   * @param image
   * @param config
   * @returns {string}
   */
  getImageBase64(image, config = {}) {
    const { type = 'image/png', width, height } = config
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    canvas.getContext("2d").drawImage(image, 0, 0, width, height)  // 将图片绘制到canvas中
    return canvas.toDataURL(type, 1)  // 转换图片为dataURL
  },

  /**
   * 通过 blob 获取图片
   * @param blob
   * @returns {Promise<any>}
   */
  getImageByBlob(blob) {
    return new Promise((resolve, reject) => {
      this.readFileByBlob(blob).then(reader => {
        this.loadImageByUrl(reader.result).then(image => {
          resolve(image)
        })
      })
    })
  },

  /**
   * 下载后端返回的数据流
   * @param stream 文件流
   * @param fileName
   */
  downloadStream(stream, fileName) {
    console.log(stream)
    if (!stream) { return }
    const blob = new Blob([stream], { type: 'application/octet-stream' }) // 将文件流放到blob对象里面
    const url = window.URL.createObjectURL(blob) // 创建url 地址为blob对象
    const a = document.createElement("a")
    document.body.appendChild(a)
    a.style.display = 'none'
    a.href = url
    if (fileName) {
      a.download = fileName //文件名
    }
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  },

  /**
   * 下载后端返回的数据流
   * @param Base64字符串
   * @param fileName
   */
  downloadFileByBase64(base64, fileName) {
    if (!base64) { return }
    const a = document.createElement("a")
    document.body.appendChild(a)
    a.style.display = 'none'
    a.href = base64
    if (fileName) {
      a.download = fileName //文件名
    }
    a.click()
    document.body.removeChild(a)
  },
}
