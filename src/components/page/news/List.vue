<template>
  <!-- 代理 -->
  <div class="news-list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 代理列表 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <div class="base-left-right-wrapper border-bottom">
        <div class="left"></div>
        <div class="right">
          <el-button type="success" class="search-btn" @click="gotoCreate(0)">创建资讯</el-button>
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
        <el-table-column align="center" label="商铺名字" sortable prop="coverURL">
          <template slot-scope="scope">
            <el-image :src="scope.row.coverURL" fit="fill">
              <div slot="error" class="image-slot">
                <i class="el-icon-picture-outline"></i>
              </div>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column align="center" label="账号" sortable prop="title"></el-table-column>
        <el-table-column align="center" label="分成比例" sortable prop="source"></el-table-column>
        <el-table-column :resizable="false" align="center" label="余额" sortable prop="userName">
          <template slot-scope="scope">
            <span v-text="scope.row.userInfo ? scope.row.userInfo.userName : '系统'"></span>
          </template>
        </el-table-column>
        <el-table-column
          width="170"
          prop="createTime"
          :formatter="timeStr"
          label="体验账号数量"
          sortable
        ></el-table-column>
        <el-table-column width="170" prop="updateTime" :formatter="timeStr" label="备注" sortable></el-table-column>
        <el-table-column width="170" prop="updateTime" :formatter="timeStr" label="注册时间" sortable></el-table-column>
        <el-table-column width="170" prop="updateTime" :formatter="timeStr" label="状态" sortable></el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" width="80" align="center">
          <template slot-scope="scope">
            <el-button class="op-btn" type="primary" plain size="mini" @click="gotoCreate(scope.row.id)"
              >充值
            </el-button>
            <el-button class="op-btn" size="mini" plain type="danger" @click="showDelete(scope.$index, scope.row)"
              >修改密码
            </el-button>
          </template>
        </el-table-column>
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

import VueQr from 'vue-qr/src/packages/vue-qr'
export default {
  mixins: [tableWidth, scrollTop],
  name: 'news-list',
  components: { LazyLoadSelect, VueQr },
  data() {
    return {
      dataList: [], // 列表
      // 加载信息
      tableColWidthConfig: {},
      totalNum: 0,
      currentPage: 1,
      limitNum: 20,
      editForm: [],
      idx: -1,
      deleteVisible: false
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
    deleteData() {
      var self = this
      common.request({
        op: 'News.deleteNews',
        param: {
          ids: self.editForm.id,
          userId: self.currentUser.userId,
          loginKey: self.currentUser.loginKey
        },
        success(data) {
          self.deleteVisible = false
          self.$message({
            message: '删除成功',
            type: 'success'
          })
          self.dataList.splice(self.idx, 1)
        },
        error(errorCode) {
          self.$message({
            message: '' + errorCode,
            type: 'warning'
          })
        }
      })
    },
    // 将时间Y-m-d 格式显示
    timeStr(row, column, timestamp) {
      const formatTime = this.$root.$options.filters['formatTime']
      return formatTime(timestamp * 1000)
    },
    // 显示删除提示框
    showDelete(index, obj) {
      this.editForm = {
        id: obj.id
      }
      this.idx = index
      this.deleteVisible = true
    },
    // 改变每页数量
    handleSizeChange(value) {
      this.limitNum = value
    },
    // 改变当前页码
    handleCurrentChange(value) {
      this.currentPage = value
    },
    // 跳转到轮播图创建
    gotoCreate(id) {
      this.$router.push({
        path: '/news/create',
        query: {
          refresh: true,
          id: id
        }
      })
    },
    // 显示删除提示框
    showDelete(index, obj) {
      this.editForm = {
        id: obj.id
      }
      this.idx = index
      this.deleteVisible = true
    },
    // 获取列表
    getDatas() {
      var self = this
      this.isLoading = true
      this.loadingText = '网络请求中'
      common.request({
        op: 'News.getNewsList',
        param: {
          userId: self.currentUser.userId,
          loginKey: self.currentUser.loginKey,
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
    }
  }
}
</script>
<style lang="scss" scoped>
</style>