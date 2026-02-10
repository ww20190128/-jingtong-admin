<template>
  <!-- 分享码 -->
  <div class="order-list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 分享码 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-collapse class="base-search-wrapper" value="1">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="8">
            <el-col :span="4">
              <el-tooltip effect="dark" content="分享的账号" placement="top">
                <lazy-load-select
                  v-model="searchShareUserId"
                  @change="doSearch()"
                  placeholder="分享的账号"
                  filterable
                  :options="shareUserOptions"
                  :props="{
                    label: 'userName',
                    value: 'userId'
                  }"
                />
              </el-tooltip>
            </el-col>
            <el-col :span="4">
              <el-tooltip effect="dark" content="分享的测评" placement="top">
                <lazy-load-select
                  v-model="searchTestPaperId"
                  placeholder="分享的测评"
                  @change="doSearch()"
                  clearable
                  filterable
                  :options="selectItems.option_testPaperList"
                  :props="{
                    label: 'name',
                    value: 'id'
                  }"
                />
              </el-tooltip>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
      <div class="base-left-right-wrapper border-bottom">
        <div class="left">
          <el-button :type="isLoading ? 'info' : 'primary'" class="search-btn" @click="doSearch()"
            >{{ isLoading ? loadingText : '查询' }}
          </el-button>
        </div>
      </div>
      <!-- 列表 -->
      <el-table
        id="tableList"
        :data="dataList"
        :border="true"
        class="common-table-wrapper"
        @header-dragend="setTableWidth"
      >
        <el-table-column type="expand" width="40" :resizable="false" key="expand" align="left">
          <template slot-scope="props">
            <div class="expand-wrap">
              <div class="code-wrap">
                <p class="name">推广测评二维码</p>
                <p class="desc">
                  1. 将二维码（图片）下载下来放入您的公众号文章中、
                  或发送到朋友圈、微信群、QQ群、小红书等，引导扫描二维码（用户扫描后会跳转到测评页进行测试）。
                </p>
                <p class="desc">
                  2. 有用户通过该二维码测试并付费后，您可获得<span style="font-weight: 600; color: cornflowerblue"
                    >{{ props.row.shareInfo.amount }}人民币</span
                  >的收益（自动转账您的【<span style="font-weight: 600; color: cornflowerblue">{{ currentShareUser.userName }}</span
                  ></span>】角色账户中,可通过功能实时提现）
                </p>
                <VueQr
                  :ref="'qrCodeContainer' + props.row.id"
                  class="code-img"
                  :text="props.row.shareInfo.shareUrl"
                  :size="800"
                  :logoSrc="currentShareUser.headImgUrl"
                  :logoSize="200"
                />
                <div class="button-list-wrap">
                  <div class="button-wrap">
                    <el-button class="op-btn" type="success" plain size="mini" @click="downloadQRCode(props.row)"
                      >下载二维码
                    </el-button>
                    <span class="desc"></span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="id" sortable align="center" label="测评ID" :resizable="false"></el-table-column>
        <el-table-column align="center" label="测评名称" sortable prop="name"> </el-table-column>
        <el-table-column align="center" label="副标题" sortable prop="subhead"> </el-table-column>
        <el-table-column
          :resizable="false"
          align="center"
          label="题目数量"
          sortable
          prop="questionNum"
        ></el-table-column>
        <el-table-column :resizable="false" align="center" label="售价" sortable prop="price"> </el-table-column>
        <el-table-column :resizable="false" align="center" label="分享收益" sortable prop="amount">
          <template slot-scope="scope">
            <p v-text="scope.row.shareInfo.amount"></p>
          </template>
        </el-table-column>
       
        <el-table-column :resizable="false" align="center" label="分享账号" prop="userName">
          <template slot-scope="scope">
            <p v-text="scope.row.shareInfo.userName"></p>
          </template>
        </el-table-column>
        <!-- 操作 -->
        <!-- <el-table-column label="操作" width="180" align="center">
          <template slot-scope="scope">
            <el-button class="op-btn" type="success" plain size="mini" @click="downloadQRCode(scope.row)"
              >下载维码
            </el-button>
          </template>
        </el-table-column> -->
      </el-table>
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
  name: 'distribute-shareCode-list',
  components: { LazyLoadSelect, VueQr },
  data() {
    return {
      limitNum: 100,
      pageSizes: [500, 300, 200, 100],
      totalNum: 0, // 总数
      sortType: 0, // 排序类型
      sortOrder: 0, // 排序顺序
      searchTestPaperId: '',
      searchShareUserId: '',
      editForm: {},
      dataList: [], // 列表
      // 加载信息
      tableColWidthConfig: {
        测评ID: 100,
        测评名称: 200,
        副标题: 120,
        题目数量: 80,
        售价: 100,
        分享收益: 100,
        分享账号: 120
      }
    }
  },
  created() {
    if (this.shareUserOptions.length > 0) {
      this.searchShareUserId = this.shareUserOptions[0].userId
    }
  },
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
    ...mapGetters(['currentUser', 'selectItems']),
    shareUserOptions() {
      // 所有的分享账号
      const list = this.selectItems.option_userList || []
      if (this.currentUser.user.shareUsers && this.currentUser.user.shareUsers.length) {
        return this.currentUser.user.shareUsers
      } else {
        return list
      }
    },

    //  获取当前选中的分享账号
    currentShareUser() {
      return this.shareUserOptions.find(user => user.userId === this.searchShareUserId) || null
    }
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
    // 将时间Y-m-d 格式显示
    timeStr(row, column, timestamp) {
      const formatTime = this.$root.$options.filters['formatTime']
      return formatTime(timestamp * 1000)
    },
    // 改变每页数量
    handleSizeChange(value) {
      this.limitNum = value
    },
    // 改变当前页码
    handleCurrentChange(value) {
      this.currentPage = value
    },

    // 搜索
    doSearch() {
      if (this.isLoading) {
        this.$notify({
          message: '网络请求中...请稍后',
          type: 'success'
        })
      }
      this.pageNum = 1
      this.currentPage = 1
      this.getDatas()
    },
    // 清空搜索条件
    clearSearch() {
      this.searchTestPaperId = ''
      this.searchShareUserId = ''
      this.doSearch()
      this.$notify({
        message: '清空搜索条件',
        type: 'success'
      })
    },

    // 获取列表
    getDatas() {
      var self = this

      this.isLoading = true
      this.loadingText = '网络请求中'
      common.request({
        op: 'Backstage.getShareCodeList',
        param: {
          userId: self.currentUser.userId,
          sortType: self.sortType, // 排序类型
          sortOrder: self.sortOrder, // 次序 1 由大到小 2 由小到大
          loginKey: self.currentUser.loginKey,
          pageNum: self.currentPage, // 页码
          pageLimit: self.limitNum, // 每页数量限制
          searchTestPaperId: self.searchTestPaperId ? self.searchTestPaperId : '',
          searchShareUserId: self.searchShareUserId ? self.searchShareUserId : ''
        },
        success(data) {
          self.isLoading = false
          self.dataList = data.list // 列表
          self.totalNum = data.totalNum // 总数量
          self.searchShareUserId = data.shareUserId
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
        link.download = '测评_' + item.name + '_' + item.shareInfo.userName + '.png'
        // 模拟点击 a 标签来触发下载
        link.click()
        // 移除临时的 a 标签
        document.body.removeChild(link)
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
.expand-wrap {
  padding-top: 0px;
  text-align: left;
  .code-wrap {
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
.operate-wrapper {
  width: 100%;
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
  .right {
    display: flex;
    justify-content: flex-start;
  }
}
.appointBtn {
  height: 30px;
  margin-left: 20px;
}
.big-input-wrapper {
  width: 400px;
}
</style>
