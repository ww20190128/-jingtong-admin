<template>
  <!-- 模板 -->
  <div class="list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 用户剪辑工程列表 </el-breadcrumb-item>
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
        <el-table-column align="center" prop="id" label="ID" sortable></el-table-column>
        <el-table-column align="center" label="名称" sortable prop="name"></el-table-column>
        <el-table-column :resizable="false" align="center" label="创建用户" sortable prop="userName">
          <template slot-scope="scope">
            <span v-text="scope.row.userInfo ? scope.row.userInfo.userName : '系统'"></span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="状态" sortable prop="status"
          ><template slot-scope="scope">
            <el-tag v-if="scope.row.status == -1" align="center" type="info" disable-transitions>已删除</el-tag>
            <el-tag v-else align="center" type="info" disable-transitions>正常</el-tag>
          </template></el-table-column
        >
        <el-table-column align="center" label="视频数量" sortable prop="projectClipNum"
          ><template slot-scope="scope">
            <el-button
              size="mini"
              plain
              v-if="scope.row.projectClipNum > 0"
              align="center"
              type="success"
              @click="gotoProjectClipList(scope.row.userId, scope.row.id)"
              >{{ scope.row.projectClipNum }}</el-button
            >
            <el-tag v-else align="center" type="info" disable-transitions>0</el-tag>
          </template></el-table-column
        >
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
    name: 'project-list',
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
      ...mapGetters(['currentUser', 'selectItems']),
      userId() {
        return this.$route.query.userId || 0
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
      // 跳转到成品列表
      gotoProjectClipList(userId, id) {
        this.$router.push({
          path: '/appUser/projectClipList',
          query: {
            userId: userId,
            projectId: id,
            refresh: true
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
        common.request({
          op: 'Project.getProjectList',
          param: {
            userId: self.userId,
            pageNum: self.currentPage, // 页码
            pageLimit: self.limitNum // 每页数量限制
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
