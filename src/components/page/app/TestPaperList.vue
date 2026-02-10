<template>
  <!-- 测评 -->
  <div class="testpaper-list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 测评列表 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <!-- 列表 -->
      <el-table
        id="tableList"
        @header-dragend="setTableWidth"
        :data="dataList"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
      >
        <el-table-column type="expand" width="40" :resizable="false" key="expand" align="left">
          <template slot-scope="props">
            <div class="expand-wrap">
              <div class="code-wrap">
                <p class="name">测评二维码</p>
                <p class="desc">
                  可将二维码（图片）下载下来放入公众号文章中,引导用户扫码。用户扫描二维码会跳转到测评详情页。
                </p>
                <VueQr
                  :ref="'qrCodeContainer' + props.row.id"
                  class="code-img"
                  :text="props.row.url"
                  :size="800"
                  :logoSrc="props.row.mainImg"
                  :logoSize="200"
                />
                <div class="button-list-wrap">
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="downloadQRCode(props.row, 0)"
                      >下载二维码
                    </el-button>
                    <span class="desc">（该二维码可用来做产品推广，引流）</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center" label="测评名称" sortable prop="name"></el-table-column>
        <el-table-column align="center" label="副标题" sortable prop="subhead"></el-table-column>
        <el-table-column align="center" label="版本数" sortable prop="ageSet"
          ><template slot-scope="scope">
            <el-tag v-if="scope.row.ageSet.length == 0" type="primary" disable-transitions>1个版本</el-tag>
            <el-tag v-else type="success" disable-transitions>2个版本</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="题目数量" sortable prop="questionNum"></el-table-column>
        <el-table-column width="120" align="center" label="现价(元)" sortable prop="price"></el-table-column>
        <el-table-column width="120" align="center" label="原价(元)" sortable prop="originalPrice"></el-table-column>
      </el-table>
      <!-- 底部导航 -->
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        background
        :page-sizes="pageSizes"
        :page-size="limitNum"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalNum"
      ></el-pagination>
    </div>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import { mapState, mapGetters } from 'vuex'
  import { tableWidth, scrollTop } from '../../../mixins/base'
  import LazyLoadSelect from '../../common/LazyLoadSelect'

  import VueQr from 'vue-qr/src/packages/vue-qr'
  export default {
    mixins: [tableWidth, scrollTop],
    name: 'testpaper-list',
    components: { LazyLoadSelect, VueQr },
    data() {
      return {
        dataList: [], // 列表
        // 加载信息
        tableColWidthConfig: {
          测评ID: 100,
          测评名称: 150,
          副标题: 200,
          题目数量: 100
        },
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

      // 获取列表
      getDatas() {
        var self = this
        this.isLoading = true
        this.loadingText = '网络请求中'
        common.request({
          op: 'App.getListByClassify',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey,
            classifyId: 0,
            pageNum: 1, // 页码
            pageLimit: 100 // 每页数量限制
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
      },

      downloadQRCode(item) {
        const qrCodeContainerRef = 'qrCodeContainer' + item.id
        const qrcodeCanvas = this.$refs[qrCodeContainerRef].$el
        if (qrcodeCanvas) {
          // 将 canvas 转换为图片的 data URL
          const dataURL = qrcodeCanvas.src
          // 创建一个临时的 a 标签
          const link = document.createElement('a')
          link.href = dataURL
          // 设置下载的文件名
          link.download = item.name + '.png'
          // 模拟点击 a 标签来触发下载
          link.click()
        }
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
  .code-wrap {
    .name {
      font-weight: 600;
      line-height: 30px;
    }
    .desc {
      color: rgb(228, 50, 50);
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
</style>
