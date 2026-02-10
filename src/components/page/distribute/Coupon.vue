<template>
  <!-- 优惠券 -->
  <div class="coupon-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 优惠券 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <!-- 列表 -->
      <el-table id="tableList" :data="dataList" :border="true" class="common-table-wrapper">
        <el-table-column type="expand" width="40" :resizable="false" key="expand" align="left">
          <template slot-scope="props">
            <div class="expand-wrap">
              <div class="code-wrap">
                <p class="name">{{ props.row.name }}二维码</p>
                <p class="desc">
                  将二维码（图片）发送给指定用户、或放入您的公众号文章中、
                  或发送到朋友圈、微信群、QQ群、小红书等，引导扫描二维码（用户扫描后会自动领取获得优惠券）。
                </p>
                <!--  :logoSrc="currentShareUser.headImgUrl" -->
                <VueQr
                  :ref="'qrCodeContainer' + props.row.id"
                  class="code-img"
                  :text="props.row.url"
                  :size="800"
                  :logoSrc="getCouponVipLogo(props.row)"
                  :logoSize="200"
                />
                <div class="button-list-wrap">
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="downloadQRCode(props.row)"
                      >下载优惠券二维码
                    </el-button>
                    <span class="desc"></span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center" width="300" label="名称" sortable prop="name"></el-table-column>
        <el-table-column align="center" width="500" label="描述" sortable prop="desc"></el-table-column>
        <el-table-column align="center" width="180" label="有效天数" sortable prop="effectiveDay"
          ><template slot-scope="scope">
            <el-tag type="success" disable-transitions>{{
              scope.row.effectiveDay > 0 ? scope.row.effectiveDay + '天' : '不限制'
            }}</el-tag>
          </template></el-table-column
        >
        <el-table-column align="center" width="180" label="限制领取数量" sortable prop="limitNum"
          ><template slot-scope="scope">
            <el-tag type="success" disable-transitions>{{
              scope.row.limitNum > 0 ? scope.row.limitNum + '个' : '不限制'
            }}</el-tag>
          </template></el-table-column
        >
      </el-table>
    </div>
  </div>
</template>

<script>
import common from '../../../utils/common.js'
import { mapState, mapGetters } from 'vuex'
import VueQr from 'vue-qr/src/packages/vue-qr'

import couponVipLogo from '../../../assets/images/coupon-vip.png'
// import couponTestLogo from '../../assets/images/coupon-test.png'
// import couponMoneyLogo from '../../assets/images/coupon-money.png'
export default {
  name: 'coupon',
  components: { VueQr },
  data() {
    return {
      dataList: [], // 列表
      totalNum: 0,
      currentPage: 1,
      limitNum: 10,
      couponVipLogo: require('@/assets/images/coupon-vip.png'),
      couponTestLogo: require('@/assets/images/coupon-test.png'),
      couponMoneyLogo: require('@/assets/images/coupon-money.png')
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
    // 获取二维码logo
    getCouponVipLogo(item) {
      if (item.type == 1) {
        return this.couponVipLogo
      } else if (item.type == 2) {
        return this.couponMoneyLogo
      } else if (item.type == 3) {
        return this.couponTestLogo
      } else {
        return this.couponMoneyLogo
      }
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
    // 获取列表
    getDatas() {
      var self = this
      this.isLoading = true
      this.loadingText = '网络请求中'
      common.request({
        op: 'Backstage.couponList',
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
        link.download = '优惠券_' + item.name + '.png'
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
</style>
