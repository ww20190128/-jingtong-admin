a
<template>
  <!-- 测评 -->
  <div class="classify-info-wrap">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 分类维护 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <div class="base-left-right-wrapper border-bottom">
        <div class="left">
          分类名称：<el-tag type="success" disable-transitions>{{ classifyName }}</el-tag> 已添加测评：<el-tag
            type="success"
            disable-transitions
            >{{ totalNum }}</el-tag
          >
          个
        </div>
        <div class="right" v-if="currentUser.user.type != 0">
          <el-button
            class="op-btn"
            v-if="multipleRemoveSelection.length > 0"
            type="danger"
            plain
            size="mini"
            @click="showRemove()"
            >移除
          </el-button>
          <el-button type="success" @click="showAdd()">添加 </el-button>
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
        @selection-change="handleSelectionRemoveChange"
      >
        <el-table-column
          v-if="currentUser.user.type != 0"
          :resizable="false"
          :reserve-selection="true"
          width="30"
          type="selection"
          align="center"
        ></el-table-column>
        <el-table-column prop="id" sortable align="center" label="测评ID" :resizable="false"></el-table-column>
        <el-table-column align="center" label="测评名称" sortable prop="name"></el-table-column>
        <el-table-column align="center" label="测评副标题" sortable prop="subhead"></el-table-column>
        <el-table-column align="center" label="版本数" sortable prop="ageSet"
          ><template slot-scope="scope">
            <el-tag v-if="scope.row.ageSet.length == 0" type="primary" disable-transitions>1个版本</el-tag>
            <el-tag v-else type="success" disable-transitions>2个版本</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="题目数量" sortable prop="questionNum"></el-table-column>
        <el-table-column :resizable="false" align="center" label="现价" sortable prop="price"></el-table-column>
        <el-table-column :resizable="false" align="center" label="原价" sortable prop="originalPrice"></el-table-column>
        <!-- 操作 -->
        <!-- <el-table-column label="操作" width="80" align="center">
          <template slot-scope="scope">
            <el-button class="op-btn" type="danger" plain size="mini" @click="showRemove(scope.row)">移除 </el-button>
          </template>
        </el-table-column> -->
      </el-table>
    </div>

    <!-- 添加弹框 -->
    <el-dialog title="添加测评到分类" center :visible.sync="addVisible" width="50%">
      <el-table
        id="tableList"
        @header-dragend="setTableWidth"
        :data="addVisibleDataList"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
        @selection-change="handleSelectionAddChange"
      >
        <el-table-column
          :resizable="false"
          :reserve-selection="true"
          width="30"
          type="selection"
          align="center"
        ></el-table-column>
        <el-table-column prop="id" sortable align="center" label="测评ID" :resizable="false"></el-table-column>
        <el-table-column align="center" label="测评名称" sortable prop="name"></el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="addVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmAdd">加入分类</el-button>
      </span>
    </el-dialog>

    <el-dialog title="确定移除？" center :visible.sync="removeVisible" width="50%">
      <el-table
        id="tableList"
        :data="multipleRemoveSelection"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
      >
        <el-table-column prop="id" sortable align="center" label="测评ID" :resizable="false"></el-table-column>
        <el-table-column align="center" label="测评名称" sortable prop="name"></el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelRemove">取 消</el-button>
        <el-button type="primary" @click="confirmRemove">确定移除</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import { mapState, mapGetters } from 'vuex'
  import { tableWidth, scrollTop } from '../../../mixins/base'

  export default {
    mixins: [tableWidth, scrollTop],
    name: 'classify-info',
    components: {},
    data() {
      return {
        dataList: [], // 列表
        // 加载信息
        tableColWidthConfig: {
          测评ID: 100,
          测评名称: 150,
          副标题: 200,
          题目数量: 100,
          作答时间限制: 150,
          现价: 120,
          原价: 120,
          已测数量: 120
        },
        totalNum: 0,
        addVisible: false,
        addVisibleDataList: [],
        multipleAddSelection: [], // 选中的-添加
        multipleRemoveSelection: [], // 选中的-移除
        removeVisible: false,
        classifyName: '',
        editForm: {}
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
      // 分类ID
      classifyId() {
        return this.$route.query.classifyId || 0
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
      handleSelectionRemoveChange(val) {
        this.multipleRemoveSelection = val
      },
      handleSelectionAddChange(val) {
        this.multipleAddSelection = val
      },
      showAdd() {
        var self = this
        common.request({
          op: 'App.getListByClassify',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey,
            classifyId: 0,
            pageNum: 1, // 页码
            pageLimit: 200 // 每页数量限制
          },
          success(data) {
            self.isLoading = false

            self.addVisibleDataList = data.list.filter(item => !self.dataList.some(h => h.id === item.id))
            self.addVisible = true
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
      // 获取列表
      getDatas() {
        var self = this
        this.isLoading = true
        this.loadingText = '网络请求中'
        this.multipleRemoveSelection = []
        this.multipleAddSelection = []
        common.request({
          op: 'App.getListByClassify',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey,
            classifyId: self.classifyId
          },
          success(data) {
            self.isLoading = false
            self.dataList = data.list // 列表
            self.totalNum = data.totalNum
            self.classifyName = data.classifyName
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
      // 移除提示
      showRemove(item) {
        this.removeVisible = true
      },
      // 移除提示
      cancelRemove(item) {
        this.removeVisible = false
        this.multipleRemoveSelection = []
      },
      // 加入选择
      confirmAdd() {
        var self = this
        const addIds = this.multipleAddSelection.map(item => item.id)
        if (addIds.length == 0) {
          this.$message.warning('请选择测评')
          return
        }
        this.isLoading = true
        this.loadingText = '网络请求中'
        common.request({
          op: 'App.addTestPapersToClassify',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey,
            classifyId: self.classifyId,
            testPaperIds: addIds
          },
          success(data) {
            self.isLoading = false
            self.getDatas()
            self.$message({
              message: '添加成功',
              type: 'warning'
            })
            self.addVisible = false
            self.multipleAddSelection = []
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
      // 加入选择
      confirmRemove() {
        var self = this

        this.isLoading = true
        this.loadingText = '网络请求中'
        common.request({
          op: 'App.removeTestPapersFromClassify',
          param: {
            userId: self.currentUser.userId,
            loginKey: self.currentUser.loginKey,
            classifyId: self.classifyId,
            testPaperIds: this.editForm.id
          },
          success(data) {
            self.isLoading = false
            self.getDatas()
            self.$message({
              message: '移除成功',
              type: 'warning'
            })
            self.multipleRemoveSelection = []
            self.removeVisible = false
          },
          error(errorCode) {
            self.multipleRemoveSelection = []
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
