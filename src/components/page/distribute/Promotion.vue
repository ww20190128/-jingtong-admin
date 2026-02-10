<template>
  <!-- 推广测评 -->
  <div class="promotion-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 推广测评列表 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <!-- 列表 -->
      <el-table id="tableList" :data="dataList" :border="true" class="common-table-wrapper">
        <el-table-column type="expand" width="40" :resizable="false" key="expand" align="left">
          <template slot-scope="props">
            <div class="expand-wrap">
              <div class="code-wrap" v-if="props.row.url">
                <p class="name">推广测评二维码</p>
                <p class="desc"></p>
                <VueQr
                  :ref="'qrCodeContainer' + props.row.id"
                  class="code-img"
                  :text="props.row.url"
                  :size="800"
                  :logoSrc="props.row.testPaper.mainImg"
                  :logoSize="200"
                />
                <div class="button-list-wrap">
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="downloadQRCode(props.row)"
                      >下载二维码
                    </el-button>
                    <span class="desc"
                      >将二维码（图片）下载下来放入您的公众号文章中、
                      或发送到朋友圈、微信群、QQ群、小红书等，引导用户扫描二维码（用户扫描后会跳转到测评页进行测试）。</span
                    >
                  </div>
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="onUrlCopy(props.row.url)"
                      >复制链接
                    </el-button>
                    <span class="desc">复制链接发送给好友、朋友圈、微信群、QQ群、小红书等，引导用户扫描二维码（用户点击链接跳转到测评页进行测试）。</span>
                  </div>
                </div>
              </div>
              <div class="code-wrap" v-if="props.row.url1">
                <p class="name">推广测评二维码（多版本）</p>

                <VueQr
                  :ref="'qrCodeContainer1' + props.row.id"
                  class="code-img"
                  :text="props.row.url1"
                  :size="800"
                  :logoSrc="props.row.testPaper.mainImg"
                  :logoSize="200"
                />
                <div class="button-list-wrap">
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="downloadQRCode(props.row, 1)"
                      >下载二维码
                    </el-button>
                    <span class="desc"
                      >将二维码（图片）下载下来放入您的公众号文章中、
                      或发送到朋友圈、微信群、QQ群、小红书等，引导用户扫描二维码（用户扫描后会跳转到测评页进行测试）。</span
                    >
                  </div>
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="onUrlCopy(props.row.url1)"
                      >复制链接
                    </el-button>
                    <span class="desc">复制链接发送给好友、朋友圈、微信群、QQ群、小红书等，引导用户扫描二维码（用户点击链接跳转到测评页进行测试）。</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="id" sortable align="center" label="测评ID" :resizable="false"></el-table-column> -->
        <el-table-column width="250" align="center" label="测评名称" sortable prop="name"></el-table-column>
        <el-table-column width="350" align="center" label="副标题" sortable prop="subhead"
          ><template slot-scope="scope"> {{ scope.row.testPaper.subhead }}</template></el-table-column
        >
        <el-table-column width="150" align="center" label="版本数" sortable prop="ageSet"
          ><template slot-scope="scope">
            <el-tag
              v-if="
                scope.row.versionConfig && scope.row.versionConfig.options && scope.row.versionConfig.options.length > 0
              "
              type="primary"
              disable-transitions
              >{{ scope.row.versionConfig.options.length }}个版本</el-tag
            >
            <el-tag v-else type="success" disable-transitions>1个版本</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" width="120" label="题目数量" sortable prop="questionNum"
          ><template slot-scope="scope"> {{ scope.row.testPaper.questionNum }}</template></el-table-column
        >
        <el-table-column
          :resizable="false"
          width="120"
          align="center"
          label="现价(元)"
          sortable
          prop="price"
        ></el-table-column>
        <el-table-column
          :resizable="false"
          width="120"
          align="center"
          label="原价(元)"
          sortable
          prop="originalPrice"
        ></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import { mapState, mapGetters } from 'vuex'
  import VueQr from 'vue-qr/src/packages/vue-qr'
  export default {
    name: 'promotion',
    components: { VueQr },
    data() {
      return {
        dataList: [], // 列表
        totalNum: 0,
        currentPage: 1,
        limitNum: 10
      }
    },
    created() {},
    watch: {
      limitNum: function () {
        this.getDatas()
      },
      currentPage: function () {
        this.getDatas()
      }
    },
    computed: {
      data() {
        // 数据过滤
        return this.dataList.filter(d => {
          return d
        })
      },
      ...mapState({}),
      ...mapGetters(['currentUser', 'selectItems'])
    },
    mounted() {
      this.getDatas()
    },
    activated() {
      if (this.$route.query.refresh) {
        // 初始化列表数据
        this.getDatas()
      } else {
        this.getDatas()
      }
    },
    deactivated() {},
    methods: {
      // 改变每页数量
      handleSizeChange(value) {
        this.limitNum = value
      },
      // 改变当前页码
      handleCurrentChange(value) {
        this.currentPage = value
      },
      // 复制
      onUrlCopy(url) {
        this.$copyText(url).then(
          res => {
            this.$message.success('链接复制成功')
          },
          err => {
            this.$message.error('复制失败，请重新复制')
          }
        )
      },
      // 新窗口打开链接
      gotoUrl(url) {
        window.open(url, '_blank')
      },
      downloadQRCode(item, type = 0) {
        const qrCodeContainerRef = (type == 1 ? 'qrCodeContainer1' : 'qrCodeContainer') + item.id
        const qrcodeCanvas = this.$refs[qrCodeContainerRef].$el
        if (qrcodeCanvas) {
          // 将 canvas 转换为图片的 data URL
          const dataURL = qrcodeCanvas.src
          // 创建一个临时的 a 标签
          const link = document.createElement('a')
          link.href = dataURL
          // 设置下载的文件名
          link.download = '推广测评_' + item.name + (type == 1 ? '-多版本' : '') + '.png'
          // 模拟点击 a 标签来触发下载
          link.click()
        }
      },
      // 获取列表
      getDatas() {
        var self = this
        this.isLoading = true
        this.loadingText = '网络请求中'
        common.request({
          op: 'Backstage.promotionList',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey
          },
          success(data) {
            self.isLoading = false
            self.dataList = data.list // 列表
            self.totalNum = data.totalNum // 总数量
          },
          error(errorCode) {
            self.isLoading = false
            self.$message({
              message: '' + errorCode,
              type: 'warning'
            })
          }
        })
      }
    }
  }
</script>
<style lang="scss" scoped>
  .el-table {
    img {
      width: 200px !important;
      height: 200px !important;
      max-width: none !important;
      max-height: none !important;
      margin: 20px auto !important;
    }
  }
  .expand-wrap {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding: 10px;

    .code-wrap {
      margin-right: 30px;
      &:last-child {
        margin-right: 0 !important;
      }
      .name {
        font-weight: 600;
        line-height: 30px;
      }
      .desc {
        color: rgb(228, 50, 50);
        line-height: 30px;
      }

      .button-list-wrap {
        .button-wrap {
          margin-top: 10px;
          &:first-child {
            margin-top: 0 !important  ;
          }
          .op-btn {
            display: inline-block;
            margin-right: 10px;
          }
        }
      }
    }
  }
</style>
