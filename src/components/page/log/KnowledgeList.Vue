<template>
  <!-- 按学科统计 -->
  <div class="list">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <i class="el-icon-lx-apps"></i> 按学科统计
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
              <el-tooltip effect="dark" content="所属学科" placement="top">
                <el-select filterable clearable v-model="searchKnowledgeTreeId" placeholder="所属学科">
                  <el-option key="0" label="全部" value="0"></el-option>
                  <el-option
                    v-for="item in selectItems.option_knowledgeTreeList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  ></el-option>
                </el-select>
              </el-tooltip>
            </el-col>
            <el-col :span="4">
              <el-tooltip effect="dark" content="所属库" placement="top">
                <el-select v-model="searchModuleId" @change="getActionTypes" placeholder="所属库">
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
                    :label="(item.classify ? item.classify + '-' : '') + item.name"
                    :value="item.id"
                  ></el-option>
                </el-select>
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
            :type="isLoading ? 'info' :'primary'"
            class="search-btn"
            @click="doSearch()"
          >{{isLoading ? loadingText : '查询'}}</el-button>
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
        <div class="right"></div>
      </div>
      <el-table :data="dataList" :border="true" class="common-table-wrapper" ref="multipleTable">
        <el-table-column align="left" label="操作" width="300" sortable prop="type">
          <template slot-scope="scope">
            <span>{{ (scope.row.classify ? scope.row.classify + '-' : '') + scope.row.typeName}}</span>
          </template>
        </el-table-column>
        <el-table-column align="left" label="累计次数" sortable prop="num"></el-table-column>
      </el-table>
    </div>
    <!-- 恢复提示框-->
  </div>
</template>

<script>
import common from "../../../utils/common.js";

import { mapState, mapGetters } from "vuex";
import { tableWidth, scrollTop } from "../../../mixins/base";
const defaultTime = [
  new Date().getTime() - 3600 * 1000 * 24 * 7,
  new Date().getTime()
];
export default {
  name: "knowledge-list",
  mixins: [tableWidth, scrollTop],
  components: {},
  data() {
    return {
      // ---搜索项
      logTypeList: [],
      dataList: [], // 列表
      searchType: "",
      searchKnowledgeTreeId: "",
      searchTime: defaultTime,
      searchModuleId: 1,
      modulesList: [
        {
          id: 1,
          name: '题库管理'
        },
        {
          id: 2,
          name: '课件管理'
        },
        {
          id: 3,
          name: '短视频管理'
        },
        {
          id: 4,
          name: '素材库管理'
        },
        {
          id: 5,
          name: '职位库管理'
        },
        {
          id: 6,
          name: '问答库管理'
        }
      ],
    };
  },
  created() {},
  watch: {},
  computed: {
    ...mapState({}),
    ...mapGetters(["currentUser", "selectItems"])
  },
  mounted() {
    this.getActionTypes();
    // 初始化列表数据
    this.getDatas();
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
          self.logTypeList = data.list; // 列表
          self.searchType = "";
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning"
          });
        }
      });
    },
    // 执行搜索操作
    doSearch() {
      if (this.isLoading) {
        return false;
      }

      this.getDatas(true);
    },
    // 清空搜索条件
    clearSearch() {
      this.searchKnowledgeTreeId = "";
      this.searchType = "";
      this.searchTime = defaultTime;
      this.searchModuleId = 1
      this.getDatas();
      this.$notify({
        message: "清空搜索条件",
        type: "success"
      });
    },
    // 获取列表信息
    getDatas(doLoading = false) {
      const self = this
      const formatDate = this.$root.$options.filters['formatDate']
      const param = {
        searchStartTime: formatDate(this.searchTime[0], ''),
        searchEndTime: formatDate(this.searchTime[1], ''),
        searchKnowledgeTreeId: this.searchKnowledgeTreeId,
        searchType: this.searchType,
        searchModuleId: this.searchModuleId,
      };
      if (doLoading) {
        this.loadingText = "网络请求中";
        this.isLoading = true;
      }
      common.request({
        op: "Log.getKnowledgeTreeList",
        param: param,
        success(data) {
          self.dataList = data.list; // 列表
          self.isLoading = false;
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning"
          });
          self.isLoading = false;
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
</style>
