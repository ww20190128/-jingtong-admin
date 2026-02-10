<template>
  <!-- 分销订单 -->
  <div class="order-list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 分销订单列表 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-collapse class="base-search-wrapper" value="1">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="12">
            <el-col :span="4">
              <el-tooltip effect="dark" content="分享的测评" placement="top">
                <lazy-load-select
                  v-model="searchTestPaperId"
                  placeholder="分享的测评"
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
            <el-col :span="4">
              <el-tooltip effect="dark" content="分享的账号" placement="top">
                <lazy-load-select
                  v-model="searchShareUserId"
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
          </el-row>
          <el-row :gutter="12">
            <el-col :span="8">
              <el-tooltip effect="dark" content="开始时间" placement="top">
                <el-date-picker
                  v-model="searchTime"
                  type="daterange"
                  value-format="timestamp"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  :picker-options="pickerOptions"
                  :default-time="['00:00:00', '23:59:59']"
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
          <el-tooltip effect="dark" content="清空搜索条件" placement="right">
            <el-button type="danger" plain icon="el-icon-close" round size="mini" @click="clearSearch" />
          </el-tooltip>
        </div>
        <div class="right">
          <!-- <el-button type="success" @click="doExport()">导出 </el-button> -->
        </div>
      </div>
      <!-- 列表 -->
      <el-table
        id="tableList"
        @header-dragend="setTableWidth"
        :data="dataList"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
      >
    
        <el-table-column
          :resizable="false"
          align="center"
          label="测试用户"
          sortable
          prop="testUserName"
        ></el-table-column>
        <el-table-column
          :resizable="false"
          align="center"
          label="测评名称"
          sortable
          prop="testPaperName"
        ></el-table-column>
        <el-table-column
          :resizable="false"
          align="center"
          label="测评副标题"
          sortable
          prop="testPaperSubhead"
        ></el-table-column>
        <el-table-column :resizable="false" align="center" label="支付金额" sortable prop="payPrice"></el-table-column>
        <el-table-column :resizable="false" align="center" label="收益金额" sortable prop="amount"> </el-table-column>
        <el-table-column
          :resizable="false"
          align="center"
          label="分享账号"
          sortable
          prop="shareUserName"
        ></el-table-column>
        <el-table-column
          :resizable="false"
          align="center"
          label="支付渠道"
          sortable
          prop="payChannel"
        ></el-table-column>
    
        <el-table-column
          :resizable="false"
          align="center"
          label="测试时间"
          sortable
          prop="createTime"
          :formatter="timeStr"
        >
        </el-table-column>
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

  const endTime = new Date(new Date().toDateString()).getTime()
  const startTime = endTime - 7 * 24 * 60 * 60 * 1000
  const defaultTime = [startTime, endTime]

  export default {
    mixins: [tableWidth, scrollTop],
    name: 'distribute-order-list',
    components: { LazyLoadSelect },
    data() {
      return {
        limitNum: 100,
        pageSizes: [500, 300, 200, 100],
        totalNum: 0, // 总数
        sortType: 0, // 排序类型
        sortOrder: 0, // 排序顺序
        searchTime: defaultTime,
        searchStartTime: '',
        searchEndTime: '',
        searchStatus: '0',
        searchTestPaperId: '',
        searchShareUserId: '',
        editForm: {},
        dataList: [], // 列表
        // 加载信息
        tableColWidthConfig: {
          订单号: 180,
          测评名称: 200,
          支付金额: 120,
          收益金额: 120,
          分享账号: 120,
          分销商: 120,
          支付状态: 100,
          支付渠道: 100,
          支付时间: 110,
          测试时间: 160,
        },
        pickerOptions: {
          shortcuts: [
            {
              text: '最近一周',
              onClick(picker) {
                const end = new Date()
                const start = new Date()
                start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
                picker.$emit('pick', [start, end])
              }
            },
            {
              text: '最近一个月',
              onClick(picker) {
                const end = new Date()
                const start = new Date()
                start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
                picker.$emit('pick', [start, end])
              }
            },
            {
              text: '最近三个月',
              onClick(picker) {
                const end = new Date()
                const start = new Date()
                start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
                picker.$emit('pick', [start, end])
              }
            }
          ]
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
        const list = this.selectItems.option_userList || []
        if (this.currentUser.user.shareUsers && this.currentUser.user.shareUsers.length) {
          return this.currentUser.user.shareUsers
        } else {
          return list
        }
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
      // 获取列表
      getDatas() {
        const formatDate = this.$root.$options.filters['formatDate']

        var self = this
        this.isLoading = true
        this.loadingText = '网络请求中'
        common.request({
          op: 'Backstage.distributeOrderList',
          param: {
            userId: self.currentUser.userId,
            sortType: self.sortType, // 排序类型
            sortOrder: self.sortOrder, // 次序 1 由大到小 2 由小到大
            loginKey: self.currentUser.loginKey,
            pageNum: self.currentPage, // 页码
            pageLimit: self.limitNum, // 每页数量限制
            searchTestPaperId: self.searchTestPaperId ? self.searchTestPaperId : '',
            searchShareUserId: self.searchShareUserId ? self.searchShareUserId : '',
            searchStartTime: self.searchTime ? formatDate(self.searchTime[0], '') : '',
            searchEndTime: self.searchTime ? formatDate(self.searchTime[1], '') : '',
            searchStatus: self.searchStatus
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
        this.searchTime = defaultTime
        this.searchStatus = '0'
        this.searchStartTime = ''
        this.searchEndTime = ''
        this.searchTestPaperId = ''
        this.searchShareUserId = ''
        this.doSearch()
        this.$notify({
          message: '清空搜索条件',
          type: 'success'
        })
      },
      // 导出
      doExport() {
        const formatDate = this.$root.$options.filters['formatDate']
        var self = this
        this.isLoading = true
        this.loadingText = '网络请求中'
        common.request({
          op: 'Backstage.distributeOrderExport',
          param: {
            userId: self.currentUser.userId,
            sortType: self.sortType, // 排序类型
            sortOrder: self.sortOrder, // 次序 1 由大到小 2 由小到大
            loginKey: self.currentUser.loginKey,
            pageNum: self.currentPage, // 页码
            pageLimit: self.limitNum, // 每页数量限制
            searchTestPaperId: self.searchTestPaperId ? self.searchTestPaperId : '',
            searchShareUserId: self.searchShareUserId ? self.searchShareUserId : '',
            searchStartTime: self.searchTime ? formatDate(self.searchTime[0], '') : '',
            searchEndTime: self.searchTime ? formatDate(self.searchTime[1], '') : '',
            searchStatus: self.searchStatus
          },
          success(data) {
            self.isLoading = false

            window.location.href = data.urlPath ? data.urlPath : data.fileUrl
            that.$message.success('导出成功')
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
