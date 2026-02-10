<template>
  <!-- 内容统计 -->
  <div class="resource">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <i class="el-icon-lx-apps"></i> 内容统计
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 内容 -->
    <div class="container">
      <!-- 搜索框 -->
      <el-collapse class="base-search-wrapper" value="1">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="15">
            <el-col :span="6">
              <el-tooltip effect="dark" content="所属学科" placement="top">
                <el-select
                  multiple
                  filterable
                  clearable
                  v-model="searchKnowledgeTreeIds"
                  placeholder="所属学科"
                >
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
            <el-col :span="5">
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
        <div class="right"></div>
      </div>
      <el-table
        :data="dataList"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
      >
        <el-table-column
          align="left"
          width="40"
          type="expand"
          sortable
          prop="knowledgeTreeId"
        >
          <template slot-scope="scope">
            <el-table :border="true" :data="scope.row.users">
              <el-table-column
                align="left"
                width="80"
                label="用户ID"
                sortable
                prop="userId"
              ></el-table-column>
              <el-table-column align="left" width="100" label="用户名">
                <template slot-scope="scope1">
                  <span>{{ scope1.row.userInfo.userName }}</span>
                </template>
              </el-table-column>
              <el-table-column
                align="left"
                label="题组"
                sortable
                prop="questionGroup"
              ></el-table-column>
              <el-table-column
                align="left"
                label="试卷"
                sortable
                prop="examPaper"
              ></el-table-column>
              <el-table-column
                align="left"
                label="标签树"
                sortable
                prop="questionTagTree"
              ></el-table-column>
           
            </el-table>
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="学科"
          sortable
          prop="knowledgeTreeName"
        ></el-table-column>
        <el-table-column
          align="left"
          label="题目"
          sortable
          prop="question"
        ></el-table-column>
        <!-- <el-table-column
          align="left"
          label="错误不懂率平均值"
          sortable
          prop="errorNotUnderstandRateAvg"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.errorNotUnderstandRateAvg | selfPercent }}</span>
          </template>
        </el-table-column> -->
        <el-table-column
          align="left"
          label="题组"
          sortable
          prop="questionGroup"
        ></el-table-column>
        <el-table-column
          align="left"
          label="试卷"
          sortable
          prop="examPaper"
        ></el-table-column>
        <el-table-column
          align="left"
          label="标签树"
          sortable
          prop="questionTagTree"
        ></el-table-column>
        <el-table-column
          align="left"
          label="知识点"
          sortable
          prop="knowledge"
        ></el-table-column>
        <!-- <el-table-column
          align="left"
          label="课件组"
          sortable
          prop="courseGroup"
        ></el-table-column> -->
        <!-- <el-table-column
          align="left"
          label="素材组"
          sortable
          prop="sourceGroup"
        ></el-table-column>
        <el-table-column
          align="left"
          label="素材"
          sortable
          prop="source"
        ></el-table-column>
        <el-table-column
          align="left"
          label="视频集合"
          sortable
          prop="videoGroup"
        ></el-table-column>
        <el-table-column
          align="left"
          label="视频"
          sortable
          prop="video"
        ></el-table-column> -->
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
  new Date().getTime() - 3600 * 1000 * 24 * 365,
  new Date().getTime(),
];
export default {
  name: "knowledge-list",
  mixins: [tableWidth, scrollTop],
  components: {},
  data() {
    return {
      // ---搜索项
      dataList: [], // 列表
      searchType: "",
      searchKnowledgeTreeIds: "",
      searchTime: defaultTime,
    };
  },
  created() {},
  watch: {},
  computed: {
    ...mapState({}),
    ...mapGetters(["currentUser", "selectItems"]),
  },
  filters: {
    selfPercent(number) {
      number = Number(number * 1000).toFixed(2);
      number += "‰";
      return number;
    },
  },
  mounted() {
    // 初始化列表数据
    //this.getDatas();
  },
  methods: {
    // 执行搜索操作
    doSearch() {
      if (this.isLoading) {
        return false;
      }
      this.getDatas(true);
    },
    // 清空搜索条件
    clearSearch() {
      this.searchKnowledgeTreeIds = "";
      this.searchTime = defaultTime;
      this.getDatas();
      this.$notify({
        message: "清空搜索条件",
        type: "success",
      });
    },
    // 获取列表信息
    getDatas(doLoading = false) {
      const self = this
      const formatDate = this.$root.$options.filters['formatDate']
      const param = {
        searchStartTime: formatDate(this.searchTime[0], ''),
        searchEndTime: formatDate(this.searchTime[1], ''),
        searchKnowledgeTreeIds: this.searchKnowledgeTreeIds,
      };
      if (doLoading) {
        this.loadingText = "网络请求中";
        this.isLoading = true;
      }
      common.request({
        op: "Log.getResourceStatistics",
        param: param,
        success(data) {
          self.dataList = data.list; // 列表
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
  },
};
</script>
