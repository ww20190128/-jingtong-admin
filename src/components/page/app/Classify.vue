<template>
  <!-- 测评 -->
  <div class="classify-list-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 分类维护 </el-breadcrumb-item>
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
        <el-table-column align="center" label="分类名称" sortable prop="name"></el-table-column>
        <!-- <el-table-column align="center" label="次序" sortable prop="index"></el-table-column> -->
        <el-table-column align="center" label="是否在首页显示" sortable prop="showHomePage"
          ><template slot-scope="scope">
            <el-tag v-if="scope.row.showHomePage == 0" type="danger" disable-transitions>不显示在首页</el-tag>
            <el-tag v-else type="success" disable-transitions>显示</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="测评数量" sortable prop="testPaperNum"></el-table-column>
        <!-- 操作 -->
        <el-table-column label="操作" width="80" align="center" v-if="currentUser.user.type == 666">
          <template slot-scope="scope">
            <el-button
              class="op-btn"
              type="primary"
              plain
              size="mini"
              @click="gotoClassfyInfo(scope.row.id)"
              >维护
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
    
 <script>
import common from '../../../utils/common.js'
import { mapState, mapGetters } from 'vuex'
import { tableWidth, scrollTop } from '../../../mixins/base'
import LazyLoadSelect from '../../common/LazyLoadSelect'
export default {
  mixins: [tableWidth, scrollTop],
  name: 'classify',
  components: { LazyLoadSelect },
  data() {
    return {
      dataList: [], // 列表
      // 加载信息
      tableColWidthConfig: {
        分类ID: 100,
        分类名称: 150,
        次序: 200,
        题目数量: 100,
        作答时间限制: 150,
       
        已测数量: 120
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
    // 获取列表
    getDatas() {
      var self = this
      this.isLoading = true
      this.loadingText = '网络请求中'
      common.request({
        op: 'App.getClassifyList',
        param: {
          getTestPaperNum: 1,
          userId: self.currentUser.userId,
          loginKey: self.currentUser.loginKey
        },
        success(data) {
          self.isLoading = false
          self.dataList = data.list // 列表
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

    // 跳转到分类
    gotoClassfyInfo(id) {
      this.$router.push({
        path: '/app/classifyInfo',
        query: {
          classifyId: id
        }
      })
    }
  }
}
</script>
    <style lang="scss" scoped>
</style>
    