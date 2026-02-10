<template>
  <!-- 行为统计 -->
  <div class="action">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <i class="el-icon-lx-apps"></i> 行为统计
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 内容 -->
    <div class="container" ref="container">
      <!-- 搜索框 -->
      <el-collapse class="base-search-wrapper" value="1" ref="search">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="20">
            <!-- <el-col :span="4">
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
            </el-col>-->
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
                  multiple
                  v-model="searchTypes"
                  placeholder="操作类型"
                  clearable
                  filterable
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
      <div class="base-left-right-wrapper border-bottom" ref="base">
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
          <el-button type="warning" @click="gotoActionType()"
            >行为类型</el-button
          >
        </div>
      </div>
      <el-table
        :data="dataList"
        style="width: 100%"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
        row-key="knowledgeTreeId"
        @expand-change="expandSelect"
        :expand-row-keys="expandRowKeys"
      >
        <el-table-column type="expand" width="30" :resizable="false">
          <template slot-scope="scope">
            <el-table :border="true" :data="scope.row.userDatas">
              <el-table-column
                width="100"
                prop="userName"
                label="姓名"
                align="center"
              ></el-table-column>
              <el-table-column
                v-for="(item, index) in userTitle"
                :key="index"
                :prop="item.prop"
                :label="item.label"
                align="center"
              >
                <el-table-column
                  v-for="module in item.children"
                  :key="module.id"
                  :label="module.label"
                  align="center"
                >
                  <el-table-column
                    v-for="(type, ind) in module.children"
                    :key="ind"
                    :prop="type.prop"
                    :label="type.label"
                    align="center"
                    :width="item.children.length > 10 ? 50 : ''"
                  >
                  </el-table-column>
                </el-table-column>
              </el-table-column>
            </el-table>
          </template>
        </el-table-column>
        <el-table-column
          width="100"
          prop="knowledgeTreeName"
          label="学科"
          align="center"
        ></el-table-column>
        <el-table-column
          v-for="(item, index) in tableTitle"
          :key="index"
          :label="item.label"
          align="center"
        >
          <el-table-column
            v-for="module in item.children"
            :key="module.id"
            :label="module.label"
            align="center"
          >
            <el-table-column
              v-for="(type, ind) in module.children"
              :key="ind"
              :prop="type.prop"
              :label="type.label"
              align="center"
              :width="item.children.length > 10 ? 50 : ''"
            >
            </el-table-column>
          </el-table-column>
        </el-table-column>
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
  name: "log-action",
  mixins: [tableWidth, scrollTop],
  components: {},
  data() {
    return {
      // ---搜索项
      dataList: [], // 列表
      searchTypes: "",
      searchKnowledgeTreeId: "",
      searchTime: defaultTime,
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
      ],
      logTypeList: [],
      tableTitle: [
        // {
        //   label: "学科",
        //   prop: "knowledgeTreeName"
        // },
        {
          label: "行为",
          children: [],
        },
      ], //表头
      userTitle: [
        // {
        //   label: "用户名",
        //   prop: "userName"
        // },
        {
          label: "行为",
          children: [],
        },
      ],
      expandRowKeys: [],
      tableMaxHeight: 0, //表格的最大高度
    };
  },
  created() {},
  watch: {},
  computed: {
    ...mapState({}),
    ...mapGetters(["currentUser", "selectItems"]),
  },
  mounted() {
    // this.getTableHeight();
    this.getActionTypes();
    // 初始化列表数据
    // this.getDatas();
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
          self.searchTypes = "";
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning",
          });
        },
      });
    },
    // 跳转到行为列表页面
    gotoActionType() {
      this.$router.push({
        path: "/log/ActionType",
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
      this.searchTypes = "";
      this.searchTime = defaultTime;
      this.searchModuleId = 1;
      this.getDatas();
      this.$notify({
        message: "清空搜索条件",
        type: "success",
      });
    },
    // 获取列表信息
    getDatas(doLoading = false) {
      this.expandRowKeys = [];
      const self = this
      const formatDate = this.$root.$options.filters['formatDate']
      const param = {
        searchStartTime: formatDate(this.searchTime[0], ''),
        searchEndTime: formatDate(this.searchTime[1], ''),
        searchKnowledgeTreeId: this.searchKnowledgeTreeId,
        searchTypes: this.searchTypes,
        searchModuleId: this.searchModuleId,
      };
      if (doLoading) {
        this.loadingText = "网络请求中";
        this.isLoading = true;
      }
      common.request({
        op: "Log.getActionStatistics",
        param: param,
        success(data) {
          self.dataList = data.list; // 列表
          self.isLoading = false;
          self.setTableTitle();
          self.setTableData();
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
    // 修改表头
    setTableTitle() {
      const modules = {};
      const columns = [];
      const types = this.dataList[0] ? this.dataList[0].types : [];

      types.map((item) => {
        const moduleIndex = modules[item.moduleName];
        if (typeof moduleIndex != "number") {
          modules[item.moduleName] = columns.length;
          columns.push({
            label: item.moduleName,
            id: item.moduleId,
            children: [
              {
                prop: "type" + item.type,
                label:
                  (item.classify ? item.classify + "-" : "") + item.typeName,
              },
            ],
          });
        } else {
          columns[moduleIndex].children.push({
            prop: "type" + item.type,
            label: (item.classify ? item.classify + "-" : "") + item.typeName,
          });
        }
      });

      this.tableTitle[0].children = columns;
      this.userTitle[0].children = columns;
    },
    // 修改数据
    setTableData() {
      this.dataList.map((item, index) => {
        item.types.map((ite, ind) => {
          let label = "type" + ite.type;
          item[label] = ite.num;
        });
      });
    },
    //展开行
    expandSelect(row, expandedRows) {
      let that = this;
      if (expandedRows.length) {
        //展开
        if (!row.userDatas) {
          that.setUsersetData(row);
        }
      }
    },
    //修改展开行的数据
    setUsersetData(row) {
      row.userDatas = [];
      row.users.map((item, index) => {
        row.userDatas.push({
          userId: item.userId,
          userName: item.userInfo.userName,
        });
        item.userTypes.map((ite, ind) => {
          let label = "type" + ite.type;
          row.userDatas[index][label] = ite.num;
        });
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.big-input-wrapper {
  width: 70%;
}
.container {
}
</style>
