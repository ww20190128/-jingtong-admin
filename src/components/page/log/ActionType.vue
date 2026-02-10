<template>
  <!-- 行为类型 -->
  <div class="action">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <i class="el-icon-lx-apps"></i> 行为类型
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 内容 -->
    <div class="container">
      <div>
        <el-tooltip effect="dark" content="所属库" placement="top">
          <el-select v-model="searchModuleId" @change="getActionTypes" style="width: 150px" placeholder="所属库">
            <el-option
                v-for="item in modulesList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
            ></el-option>
          </el-select>
        </el-tooltip>
        <el-button
            :type="dataList.length && saveChange ? 'primary' : 'info'"
            class="btn"
            size="mini"
            @click="saveIndex"
        >保存顺序</el-button>
      </div>
      <!-- 搜索框 -->
      <el-table
        @header-dragend="setTableWidth"
        :data="dataList"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
        row-key="id"
      >
        <el-table-column
          class-name="drag-handle"
          width="150"
          prop="index"
          label="次序"
          align="center"
        >
          <template slot-scope="scope">
            <span v-text="scope.row.index"></span>
            <!-- <el-input
              size="mini"
              class="small-input"
              v-model="scope.row.index"
              :min="1"
              :max="999"
              @change="scope.row.index != scope.row.oldIndex ? saveChange = 1 : ''"
            ></el-input>-->
            <el-tag
              align="center"
              type="danger"
              v-if="scope.row.oldIndex && scope.row.index != scope.row.oldIndex"
              :key="scope.row.id"
            >{{scope.row.oldIndex}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column class-name="drag-handle" width="300" prop="name" label="类型" align="center"></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import common from "../../../utils/common.js";
import { mapState, mapGetters } from "vuex";
import { tableWidth, scrollTop } from "../../../mixins/base";
import Sortable from "sortablejs";
export default {
  name: "log-actionType",
  mixins: [tableWidth, scrollTop],
  components: {},
  data() {
    return {
      saveChange: false, // 题序是否修改
      // ---搜索项
      dataList: [], // 列表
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
      searchModuleId: 1,
    };
  },
  created() {},
  watch: {},
  computed: {
    ...mapState({}),
    ...mapGetters(["currentUser", "selectItems"])
  },
  mounted() {
    // 初始化列表数据
    this.getActionTypes();
  },
  methods: {
    // 保存题序
    saveIndex() {
      var self = this;
      if (!this.saveChange) {
        return false;
      }
      var indexs = [];
      this.dataList.forEach(item => {
        indexs.push(item.id + "_" + item.index);
      });
      if (indexs.length <= 0) {
        return false;
      }
      common.request({
        op: "Log.saveActionTypeIndex",
        param: {
          loginKey: self.currentUser.loginKey,
          userId: self.currentUser.userId,
          indexs: indexs.join(",")
        },
        success(data) {
          self.getActionTypes()
          self.$message.success("调整顺序成功");
        },
        error(errorCode) {
          self.$message({
            message: "" + errorCode,
            type: "warning"
          });
        }
      });
    },
    //行拖拽
    rowDrop() {
      const tbody = document.querySelector(".el-table__body-wrapper tbody");
      const self = this;
      Sortable.create(tbody, {
        handle: ".drag-handle",
        onEnd({ newIndex, oldIndex }) {
          const indexes = [];
          for (let i = 0; i < self.dataList.length; i++) {
            indexes.push(self.dataList[i].index);
          }
          const targetRow = self.dataList.splice(oldIndex, 1)[0];
          self.dataList.splice(newIndex, 0, targetRow);
          for (let i = 0; i < self.dataList.length; i++) {
            self.dataList[i].index = indexes[i];
          }
          if (newIndex != oldIndex) {
            self.saveChange = true;
          }
        }
      });
    },
    // 获取列表信息
    getActionTypes() {
      var self = this;
      // 请求参数
      var param = {
        moduleId: self.searchModuleId
      };
      common.request({
        op: "Log.getActionTypes",
        param: param,
        success(data) {
          self.dataList = data.list; // 列表
          self.dataList.forEach(element => {
            element.oldIndex = element.index;
            element.name = (element.classify ? element.classify + '-' : '') + element.name
          });
          self.rowDrop();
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
.common-table-wrapper {
  margin-top: 10px;
  /deep/ .el-table__body-wrapper {
    overflow-x: auto;
  }
}
</style>
