<template>
  <!-- 订单 -->
  <div class="news-list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 订单列表 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <!-- 搜索框 -->
      <el-collapse class="base-search-wrapper" value="1">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="16">
            <el-col :span="8">
              <el-tooltip effect="dark" content="时间" placement="top">
                <el-date-picker
                  v-model="searchTime"
                  type="daterange"
                  align="center"
                  range-separator="-"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  :clearable="true"
                  :picker-options="pickerOptions"
                ></el-date-picker>
              </el-tooltip>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
      <div class="base-left-right-wrapper border-bottom tag-wrapper">
        <div class="left">
          <el-button :type="isLoading ? 'info' : 'primary'" class="search-btn" @click="doSearch()">{{
            isLoading ? loadingText : '查询订单'
          }}</el-button>
          <el-tooltip effect="dark" content="清空搜索条件" placement="right">
            <el-button type="danger" plain icon="el-icon-close" round size="mini" @click="clearSearch"></el-button>
          </el-tooltip>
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
        <el-table-column align="center" prop="id" label="ID" width="90" sortable></el-table-column>
        <el-table-column align="center" label="订单号" sortable prop="outTradeNo"></el-table-column>

        <el-table-column :resizable="false" align="center" label="用户" sortable prop="userName">
          <template slot-scope="scope">
            <span v-text="scope.row.userInfo ? scope.row.userInfo.userName : '系统'"></span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="用户手机号" sortable prop="phone"
          ><template slot-scope="scope">
            <span v-text="scope.row.userInfo ? scope.row.userInfo.phone : ''"></span> </template
        ></el-table-column>
        <el-table-column align="center" label="状态" sortable prop="status"
          ><template slot-scope="scope">
            <el-tag v-if="scope.row.status == 3" align="center" type="success" disable-transitions>已支付</el-tag>
            <el-tag v-else-if="scope.row.status == 0" align="center" type="success" disable-transitions>未支付</el-tag>
            <el-tag v-else align="center" type="info" disable-transitions>已取消</el-tag>
          </template></el-table-column
        >
        <el-table-column align="center" label="金额(元)" sortable prop="price"></el-table-column>
        <el-table-column width="170" prop="createTime" :formatter="timeStr" label="创建时间" sortable></el-table-column>
        <el-table-column width="170" prop="updateTime" :formatter="timeStr" label="修改时间" sortable></el-table-column>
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
    <!-- 删除提示框-->
    <el-dialog title="提示" :visible.sync="deleteVisible" width="50%" center>
      <div style="text-align: center">
        删除不可恢复，是否确定删除资讯：
        <strong class="red" v-text="editForm.id"></strong>
      </div>
      <span slot="footer" class="common-footer">
        <el-button @click="deleteVisible = false">取消</el-button>
        <el-button type="primary" @click="deleteData">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import { mapState, mapGetters } from 'vuex'
  import { tableWidth, scrollTop } from '../../../mixins/base.js'
  import LazyLoadSelect from '../../common/LazyLoadSelect'
  const defaultTime = []
  import VueQr from 'vue-qr/src/packages/vue-qr'
  export default {
    mixins: [tableWidth, scrollTop],
    name: 'order-list',
    components: { LazyLoadSelect, VueQr },
    data() {
      return {
        searchTime: defaultTime,
        dataList: [], // 列表
        // 加载信息
        tableColWidthConfig: {},
        totalNum: 0,
        currentPage: 1,
        limitNum: 20,
        editForm: [],
        idx: -1,
        deleteVisible: false,
        searchStartTime: '',
        searchEndTime: '',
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
        this.doSearch()
        this.$notify({
          message: '清空搜索条件',
          type: 'success'
        })
      },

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
        var self = this
        this.isLoading = true
        this.loadingText = '网络请求中'
        const formatDate = this.$root.$options.filters['formatDate']
        common.request({
          op: 'Order.getOrderList',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey,
            pageNum: self.currentPage, // 页码
            pageLimit: self.limitNum, // 每页数量限制
            searchStartTime: self.searchTime ? formatDate(self.searchTime[0], '') : '',
            searchEndTime: self.searchTime ? formatDate(self.searchTime[1], '') : ''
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
<style lang="scss" scoped></style>
