<template>
  <!-- 日志列表 -->
  <div class="list">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <i class="el-icon-lx-apps"></i> 日志列表
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 内容 -->
    <div class="container">
      <!-- 搜索框 -->
      <el-collapse class="base-search-wrapper" value="1">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="20">
            <el-col :span="4">
              <el-tooltip effect="dark" content="操作者" placement="top">
                <lazy-load-select
                  v-model="searchUserId"
                  placeholder="操作者"
                  clearable
                  filterable
                  :options="selectItems.option_userList"
                  :props="{
                    label: 'userName',
                    value: 'userId'
                  }"
                />
              </el-tooltip>
            </el-col>
            <el-col :span="4">
              <el-tooltip effect="dark" content="所属库" placement="top">
                <el-select
                  v-model="searchModuleId"
                  @change="getActionTypes"
                  placeholder="所属库"
                >
                  <el-option
                    v-for="item in modulesList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  ></el-option>
                </el-select>
              </el-tooltip>
            </el-col>
            <el-col :span="4">
              <el-tooltip effect="dark" content="操作类型" placement="top">
                <el-select
                  v-model="searchType"
                  placeholder="操作类型"
                  class="input-wrapper"
                  clearable
                  filterable
                  multiple
                >
                  <el-option key="0" label="全部" value="0"></el-option>
                  <el-option
                    v-for="item in logTypeList"
                    :key="item.id"
                    :label="
                      (item.classify ? item.classify + '-' : '') + item.name
                    "
                    :value="item.id"
                  ></el-option>
                </el-select>
              </el-tooltip>
            </el-col>
            <el-col :span="4">
              <el-tooltip effect="dark" content="操作内容" placement="top">
                <el-input
                  clearable
                  placeholder="操作内容"
                  v-model="searchRefer"
                />
              </el-tooltip>
            </el-col>
            <el-col :span="6">
              <el-tooltip effect="dark" content="时间范围" placement="top">
                <el-date-picker
                  v-model="searchTime"
                  type="daterange"
                  align="center"
                  range-separator="-"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  :clearable="false"
                  :picker-options="pickerOptions"
                ></el-date-picker>
              </el-tooltip>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
      <div class="base-left-right-wrapper border-bottom">
        <div class="left">
          <el-button
            :type="isLoading ? 'info' : 'primary'"
            class="search-btn"
            @click="doSearch()"
            >{{ isLoading ? loadingText : "查询" }}</el-button
          >
          <el-tooltip effect="dark" content="清空搜索条件" placement="right">
            <el-button
              type="danger"
              plain
              icon="el-icon-close"
              round
              size="mini"
              @click="clearSearch"
            ></el-button>
          </el-tooltip>
        </div>
        <div class="right">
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
      <el-table
        :data="data"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
      >
        <el-table-column
          align="center"
          prop="id"
          label="ID"
          width="100"
          sortable
        ></el-table-column>
        <el-table-column align="left" label="操作账号" width="150">
          <template slot-scope="scope">
            <span>{{ scope.row.userInfo.userName }}</span>
          </template>
        </el-table-column>
        <el-table-column align="left" label="操作类型" width="300">
          <template slot-scope="scope">
            <span>{{
              (scope.row.classify ? scope.row.classify + "-" : "") +
              scope.row.typeName
            }}</span>
          </template>
        </el-table-column>
        <el-table-column align="left" label="操作内容">
          <template slot-scope="scope">
            <span>{{ scope.row.refer }}</span>
          </template>
        </el-table-column>
        <el-table-column
          width="170"
          prop="createTime"
          :formatter="timeStr"
          label="操作时间"
          sortable
        ></el-table-column>
        <!-- 操作 -->
        <el-table-column
          width="100"
          label="操作"
          align="center"
          v-if="currentUser.accountPrivilege"
        >
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.recover"
              class="op-btn"
              type="success"
              plain
              size="mini"
              @click="showRecover(scope.row)"
              >回滚</el-button
            >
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
    <!-- 恢复提示框-->

    <el-dialog title="提示" :visible.sync="recoverVisible" width="50%" center>
      <div style="text-align: center">
        是否恢复
        <el-tag type="primary">{{ editForm.userName }}</el-tag
        >于
        <el-tag type="danger" plain>{{
          timeStr("", "", editForm.createTime)
        }}</el-tag
        >进行的 <el-tag type="success">{{ editForm.typeName }}</el-tag
        >操作？ 确认后数据将恢复至该操作之前
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="recoverVisible = false">取 消</el-button>
        <el-button type="primary" @click="doRecover">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import common from "../../../utils/common.js";
import ImageCut from "../../common/ImageCut"; // 裁剪图片
import { mapState, mapGetters } from "vuex";
import { tableWidth, scrollTop } from "../../../mixins/base";
import merge from "webpack-merge";
import LazyLoadSelect from '../../common/LazyLoadSelect'

const defaultTime = [
  new Date().getTime() - 3600 * 1000 * 24 * 7,
  new Date().getTime(),
];
export default {
  name: "log-list",
  mixins: [tableWidth, scrollTop],
  components: {
    ImageCut,
    LazyLoadSelect,
  },
  data() {
    return {
      // ---搜索项
      logTypeList: [],
      dataList: [], // 列表
      totalNum: 0, // 总数
      sortType: 0, // 排序类型
      sortOrder: 0, // 排序顺序
      searchType: "",
      searchUserId: "",
      currentPage: 1, // 当前页码
      searchTime: defaultTime,
      searchRefer: '',  // 操作内容
      // 编辑框
      recoverVisible: false,
      editForm: {},
      searchModuleId: 1,
      modulesList: [
        {
          id: 1,
          name: "题库管理",
        },
        {
          id: 2,
          name: "课件管理",
        },
        {
          id: 3,
          name: "短视频管理",
        },
        {
          id: 4,
          name: "素材库管理",
        },
        {
          id: 5,
          name: "职位库管理",
        },
        {
          id: 6,
          name: "问答库管理",
        },
        {
          id: 7,
          name: "导出记录管理",
        },
      ],
    };
  },
  created() {},
  watch: {
    limitNum: function () {
      this.getDatas();
    },
    currentPage: function () {
      this.getDatas();
    },
  },
  computed: {
    data() {
      // 数据过滤
      return this.dataList.filter((d) => {
        return d;
      });
    },
    export() {
      return this.$route.query.export || "";
    },
    ...mapState({}),
    ...mapGetters(["currentUser", "selectItems"]),
  },
  mounted() {
    if (this.export) {
      this.searchUserId = this.currentUser.userId;
      this.searchModuleId = 7;
      this.searchType = "";
      this.$router.push({
        query: merge({}, {}),
      });
    }
    // 初始化列表数据
    this.getActionTypes();
    // this.getDatas();
  },
  activated() {
    if (this.export) {
      this.searchUserId = this.currentUser.userId;
      this.searchModuleId = 7;
      this.searchType = "";
      this.$router.push({
        query: merge({}, {}),
      });
      this.getActionTypes();
      this.getDatas();
    }
  },
  methods: {
    // 获取列表信息
    getActionTypes() {
      var self = this;
      // 请求参数
      var param = {
        moduleId: self.searchModuleId,
      };
      common.request({
        op: "Log.getActionTypes",
        param: param,
        success(data) {
          self.searchType = "";
          self.logTypeList = data.list; // 列表
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning",
          });
        },
      });
    },
    // 执行搜索操作
    doSearch() {
      if (this.isLoading) {
        return false;
      }
      this.currentPage = 1;
      this.getDatas(true);
    },
    // 清空搜索条件
    clearSearch() {
      this.searchUserId = "";
      this.searchType = "";
      this.searchModuleId = 1;
      this.searchTime = defaultTime;
      this.searchRefer = ''
      this.getDatas();
      this.$notify({
        message: "清空搜索条件",
        type: "success",
      });
    },
    // 取消对话框
    cancelEdit(formName) {
      this.editVisible = false;
    },

    // 改变每页数量
    handleSizeChange(value) {
      this.limitNum = value;
    },
    // 改变当前页码
    handleCurrentChange(value) {
      this.currentPage = value;
    },

    // 获取列表信息
    getDatas(doLoading = false) {
      const self = this;
      const formatDate = this.$root.$options.filters['formatDate']
      const param = {
        searchStartTime: formatDate(this.searchTime[0], ''),
        searchEndTime: formatDate(this.searchTime[1], ''),
        searchRefer: encodeURIComponent(this.searchRefer.trim()),
        searchUserId: this.searchUserId,
        searchType: this.searchType,
        searchModuleId: this.searchModuleId,
        pageNum: this.currentPage, // 页码
        pageLimit: this.limitNum, // 每页数量限制
        sortType: this.sortType, // 排序类型
        sortOrder: this.sortOrder, // 次序 1 由大到小 2 由小到大
      };
      if (doLoading) {
        this.loadingText = "网络请求中";
        this.isLoading = true;
      }
      common.request({
        op: "Log.getLogs",
        param: param,
        success(data) {
          self.dataList = data.list; // 列表
          self.totalNum = data.totalNum; // 总数量
          self.isLoading = false;
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning",
          });
          self.isLoading = false;
        },
      });
    },
    // 将时间Y-m-d 格式显示
    timeStr(row, column, timestamp) {
      const formatTime = this.$root.$options.filters['formatTime']
      return formatTime(timestamp * 1000)
    },

    // 恢复提醒
    showRecover(item) {
      if (!item.recover) {
        return false;
      }
      this.editForm = {
        id: item.id,
        typeName: item.typeName,
        createTime: item.createTime,
        userName: item.userInfo ? item.userInfo.userName : "",
      };
      this.recoverVisible = true;
    }, // 恢复数据
    doRecover() {
      var self = this;
      common.request({
        op: "Log.recover",
        param: {
          loginKey: self.currentUser.loginKey,
          userId: self.currentUser.userId,
          id: self.editForm.id,
        },
        success(data) {
          self.$message.success("数据回滚成功");
          self.recoverVisible = false;
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning",
          });
        },
      });
      self.recoverVisible = false;
    },
  },
};
</script>
<style lang="scss" scoped>
</style>
