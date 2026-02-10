// 基础 mixins, 在多个系统通用
import { mapGetters } from "vuex"
import common from "../utils/common.js"
import bus from '../utils/bus'

//keep-alive中的页面滚动条记忆功能，容器类名为container
export const scrollTop = {
  data() {
    return {
      scrollY: 0,
      container: null
    }
  },
  methods: {
    //设置滚动条的高度，默认为0
    setScrollTop(top = 0) {
      if (this.container) {
        this.container.scrollTo(0, top)
        this.scrollY = top
      }
    }
  },
  mounted() {
    this.container = document.querySelectorAll('.container')[0]
  },
  activated() {
    if (this.scrollY > 0 && this.container) {
      setTimeout(() => {
        this.container.scrollTo(0, this.scrollY)
      }, 0)
    }
  },
  deactivated() {
    if (this.container) {
      this.scrollY = this.container.scrollTop
    }
  }
}

//表格列宽缓存与读取
export const tableWidth = {
  mounted() {
    if (this.tableColWidthConfig) {
      this.initTableColWidthConfig = JSON.parse(JSON.stringify(this.tableColWidthConfig))
    } else {
      this.tableColWidthConfig = {}
      this.initTableColWidthConfig = {}
    }
    this.getTableColWidth()
    this.handleResize()
  },

  activated() {
    if (!this.enableActivated) { return }
    this.setTableColWidth()
  },

  deactivated() {
    this.enableActivated = true
  },

  computed: {
    ...mapGetters(["currentUser"])
  },

  data() {
    return {
      showOverflowTooltip: false,
      initTableColWidthConfig: {},
      limitNum: 20, // 每页限制数量
      pageSizes: [300, 200, 100, 80, 50, 20],
      totalNum: 0, // 总数
      sortType: 0, // 排序类型
      sortOrder: 0, // 排序顺序
      currentPage: 1, // 当前页码
      // 加载信息
      isLoading: false,
      loadingText: "网络请求中",
      showPicture: true,
      pickerOptions: {
        shortcuts: [{
          text: "最近一周",
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
            picker.$emit("pick", [start, end])
          }
        },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
              picker.$emit("pick", [start, end])
            }
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
              picker.$emit("pick", [start, end])
            }
          },
          {
            text: "最近1年",
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
              picker.$emit("pick", [start, end])
            }
          },
          {
            text: "最近2年",
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 365 * 2)
              picker.$emit("pick", [start, end])
            }
          }
        ]
      },
      enableActivated: false
    }
  },

  methods: {
    hideColumn() {
      this.showOverflowTooltip = !this.showOverflowTooltip
    },

    copyTable() {
      const table = document.getElementById("tableList")
      const thead = table.getElementsByTagName("thead")[0]
      const tbody = table.getElementsByTagName("tbody")[0]
      const newTable = document.createElement("table")
      newTable.innerHTML = thead.innerHTML + tbody.innerHTML
      document.body.appendChild(newTable)
      newTable.style.display = 'none'
      this.$copyText(newTable.outerHTML).then((e) => {
        this.$message.success('表格内容已复制至粘贴板')
      }, (e) => {
        this.$message.success('复制失败，请手动复制')
      })
      document.body.removeChild(newTable)
    },

    // 清空表头缓存
    clearCache() {
      localStorage.removeItem(this.$options.name)
      this.tableColWidthConfig = JSON.parse(JSON.stringify(this.initTableColWidthConfig))
      this.setTableColWidth()
      this.$notify({
        message: "已清除表头宽度缓存，刷新浏览器后将恢复初始宽度",
        type: "success",
        position: 'top-left'
      })
    },

    // 获取缓存中的列宽
    getTableColWidth() {
      const self = this
      const storageWidths = localStorage.getItem(this.$options.name)
      if (storageWidths) {
        const colWidths = JSON.parse(storageWidths)
        for (let i in colWidths) {
          self.tableColWidthConfig[i] = colWidths[i]
        }
      }
      self.setTableColWidth()
    },

    // 设置表格列宽
    setTableColWidth() {
      const tableDom = document.getElementById('tableList')
      if (!tableDom) { return false }
      const tableRef = tableDom.__vue__
      const columnRefs = tableRef.$children
      const tableColWidthConfig = this.tableColWidthConfig

      const needMinWidth = this.getNeedMinWidth()
      const extraWidth = this.getExtraWidth()
      const scale = Math.max(1, extraWidth / needMinWidth)

      // 按比例分配表格剩余宽度（比例大于或等于1）
      columnRefs.forEach(ref => {
        if (!ref.columnConfig) { return }
        const { columnConfig } = ref
        const { label } = columnConfig
        if (label && label !== 'null' && tableColWidthConfig[label]) {
          columnConfig.width = parseInt(tableColWidthConfig[label]) * scale
        } else if (ref.width){
          columnConfig.width = parseInt(ref.width)
        } else {
          delete columnConfig.width
        }
        // 更新DOM
        ref.owner.store.scheduleLayout(true)
      })
    },

    // 计算配置列所需最小宽度的总和
    getNeedMinWidth() {
      const tableDom = document.getElementById('tableList')
      if (!tableDom) { return 1 }
      const tableRef = tableDom.__vue__
      const columnLabels = tableRef.$children.reduce((result, ref) => {
        ref.label && result.push(ref.label)
        return result
      }, [])

      const tableColWidthConfig = this.tableColWidthConfig
      return Object.keys(tableColWidthConfig).reduce((result, key) => {
        if (key === 'null' || !columnLabels.includes(key)) { return result }
        return result + parseInt(tableColWidthConfig[key])
      }, 0)
    },

    // 计算配置列的可用宽度
    getExtraWidth() {
      const tableDom = document.getElementById('tableList')
      if (!tableDom) { return 0 }
      const tableRef = tableDom.__vue__
      const columnRefs = tableRef.$children
      const tableColWidthConfig = this.tableColWidthConfig
      return columnRefs.reduce((result, ref) => {
        if (!ref.columnConfig) { return result }
        const { columnConfig } = ref
        const { label } = columnConfig
        if (!label || label === 'null' || !tableColWidthConfig[label]) {
          result -= parseInt(columnConfig.realWidth || columnConfig.width)
        }
        return result
      }, tableDom.offsetWidth)
    },

    // 拖动表头时缓存列宽
    setTableWidth(newWidth, oldWidth, column, event) {
      const tableColWidthConfig = this.tableColWidthConfig
      const origin = tableColWidthConfig[column.label]
      const needMinWidth = this.getNeedMinWidth() - (origin || 0)
      const extraWidth = this.getExtraWidth() - (origin ? newWidth : 0)
      const scale = Math.max(1, extraWidth / needMinWidth)
      tableColWidthConfig[column.label] = newWidth / scale

      this.setTableColWidth()
      localStorage.setItem(this.$options.name, JSON.stringify(tableColWidthConfig))
    },
    // 改变每页数量
    handleSizeChange(value) {
      this.limitNum = value
    },
    // 改变当前页码
    handleCurrentChange(value) {
      this.currentPage = value
    },

    // 监听窗口尺寸变化
    handleResize() {
      bus.$on("resize", () => {
        try {
          this.setTableColWidth()
        } catch (e) { }
      })
      bus.$on("collapse", () => {
        try {
          setTimeout(() => {
            this.setTableColWidth()
          }, 350)
        } catch (e) { }
      })
    },
  }
}

// 获取服务器签名并上传文件至OSS
export const fileToOss = {
  methods: {

    // 获取上传凭证
    getUploadAuth(file, callback, progress) {
      const self = this
      const params = {
        fileName: file.name,
        fileSize: file.size
      }
      common.fileApi({
        api: '/file/uploadAuth',
        type: 'GET',
        param: params,
        success(res) {
          const data = res.data || {}
          const fileInfo = {
            file: file,
            fileName: data.fileName,
            fileId: data.fileId,
            fileUrl: data.fileUrl,
            policy: data.policy,
            signature: data.signature,
            accessId: data.accessId,
            dir: data.dir,
            host: data.host,
          }
          self.uploadToOss(fileInfo, callback, progress)
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning"
          })
        }
      })
    },

    // 生成随机文件名
    getRandomFileName() {
      const len = 6
      const chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678'
      const maxPos = chars.length
      const timestamp = new Date().getTime()
      let result = ''
      for (let i = 0; i < len; i++) {
        result += chars.charAt(Math.floor(Math.random() * maxPos))
      }
      result += timestamp
      return result
    },

    // 上传至OSS
    uploadToOss(fileInfo, callback, progress) {
      const host = fileInfo.host
      const formData = new FormData()
      const config = {}

      formData.append('key', fileInfo.dir + '/' + fileInfo.fileName) //存储在oss的文件路径
      formData.append('OSSAccessKeyId', fileInfo.accessId) //accessKeyId
      formData.append('policy', fileInfo.policy) //policy
      formData.append('Signature', fileInfo.signature) //签名
      formData.append("file", fileInfo.file)
      formData.append('success_action_status', 200) //成功后返回的操作码

      const loading = this.$loading({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        target: '.content-box',
        background: 'rgba(255, 255, 255, 0.7)'
      })

      // 判断是否需要监听上传进度
      if (progress) {
        config.onUploadProgress = progressEvent => {
          progress(progressEvent)
          if (loading) { loading.close() }
        }
      }

      this.$axios.post(host, formData, config).then(res => {
        callback(fileInfo)
        loading.close()
      }).catch(error => {
        console.log(error)
        loading.close()
      })
    },
  }
}

// 预览大图
export const viewImg = {
  data() {
    return {
      previewImages: [], // 预览图片列表
      previewOptions: {
        initImageIndex: 0
      },  // 预览原图选项
    }
  },
  methods: {
    //预览图片
    viewImg(e) {
      let src = e.target.getAttribute('src')
      if (src) {
        this.previewImages = [src]
        this.showPreviewImg = true
      }
    },
    //退出
    exitPreview() {
      this.previewImages = []
    }
  }
}
