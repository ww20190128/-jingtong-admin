<template>
  <!-- 账号列表 -->
  <div class="list">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 账号列表 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-collapse class="base-search-wrapper" value="1">
        <el-collapse-item title="搜索条件" name="1">
          <el-row :gutter="8">
            <el-col :span="4">
              <el-tooltip effect="dark" content="账号名称" placement="top">
                <el-input
                  clearable
                  v-model="searchUserName"
                  placeholder="名称关键字"
                  @blur="doSearch"
                  @clear="doSearch"
                  @keydown.enter.native="doSearch()"
                />
              </el-tooltip>
            </el-col>

            <el-col :span="4">
              <el-tooltip effect="dark" content="手机号" placement="top">
                <el-input
                  clearable
                  v-model="searchPhone"
                  placeholder="手机号"
                  @blur="doSearch"
                  @clear="doSearch"
                  @keydown.enter.native="doSearch()"
                />
              </el-tooltip>
            </el-col>
          </el-row>
          <el-row :gutter="8">
            <el-col :span="4">
              <el-tooltip effect="dark" content="拥有权限" placement="top">
                <el-select filterable clearable v-model="searchPrivilege" placeholder="选择权限">
                  <el-option v-for="item in privilegeList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-tooltip>
            </el-col>
            <el-col :span="4">
              <el-tooltip effect="dark" content="绑定的分享账号" placement="top">
                <lazy-load-select
                  v-model="searchShareUserId"
                  placeholder="绑定的分享账号"
                  clearable
                  filterable
                  :options="shareUserOptions"
                  :props="{
                    label: 'userName',
                    value: 'userId'
                  }"
                />
              </el-tooltip>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
      <div class="base-left-right-wrapper border-bottom">
        <div class="left">
          <el-button :type="isLoading ? 'info' : 'primary'" class="search-btn" @click="doSearch()"
            >{{ isLoading ? loadingText : '查询' }}
          </el-button>
          <el-tooltip effect="dark" content="清空搜索条件" placement="right">
            <el-button type="danger" plain icon="el-icon-close" round size="mini" @click="clearSearch" />
          </el-tooltip>
        </div>
        <div class="right">
          <el-button v-show="currentUser.user.type != 0" type="success" @click="gotoUserCreate()">创建账号 </el-button>
        </div>
      </div>
      <!-- 列表 -->
      <el-table
        :data="dataList"
        id="tableList"
        :border="true"
        class="common-table-wrapper"
        ref="multipleTable"
        row-key="userId"
      >
        <el-table-column align="center" prop="userId" label="账号ID" width="90" sortable></el-table-column>
        <el-table-column align="center" prop="userName" label="账号" width="90"></el-table-column>
        <el-table-column align="center" prop="phone" label="注册时间" width="110"></el-table-column>
        <el-table-column align="center" prop="phone" label="到期时间" width="110"></el-table-column>
        <el-table-column align="center" prop="phone" label="代理" width="110"></el-table-column>
        <el-table-column align="center" prop="phone" label="卡类型" width="110"></el-table-column>

        <el-table-column align="center" prop="phone" label="绑定的分享账号" width="300">
          <template slot-scope="scope">
            <div v-for="item in scope.row.shareUsers">
              <el-tag size="mini" class="common-column-tag" effect="plain" type="success">{{ item.userName }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center" label="账号类型" width="120">
          <template slot-scope="scope">
            <el-tag v-show="scope.row.type == 0" type="success" disable-transitions>特邀推广</el-tag>
            <el-tag v-show="scope.row.type == 666" type="primary" disable-transitions>超级管理员</el-tag>
            <el-tag v-show="scope.row.type == 1" type="primary" disable-transitions>管理员</el-tag>
          </template>
        </el-table-column>

        <el-table-column
          align="center"
          prop="status"
          width="70"
          label="状态"
          :filters="[
            { text: '正常', value: 0 },
            { text: '封禁', value: 2 }
          ]"
          :filter-method="filterStatus"
          filter-placement="bottom-end"
        >
          <template slot-scope="scope">
            <el-tag v-show="scope.row.status == 0" type="success" disable-transitions>正常</el-tag>
            <el-tag v-show="scope.row.status == 1" type="info" disable-transitions>封禁</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="创建者" width="90">
          <template slot-scope="scope">
            <span>
              {{ (scope.row.createUserInfo && scope.row.createUserInfo.userName) || '系统' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          prop="lastLoginTime"
          width="160"
          :formatter="timeStr"
          label="最近登录时间"
          align="center"
          sortable
        ></el-table-column>
        <el-table-column prop="createTime" width="160" :formatter="timeStr" label="创建时间" sortable></el-table-column>
        <!-- 操作 -->
        <el-table-column label="操作" width="80" align="center" v-if="currentUser.user.type != 0">
          <template slot-scope="scope">
            <el-button
              class="op-btn"
              v-if="scope.row.userId != currentUser.user.userId && scope.row.type == 0"
              type="primary"
              plain
              size="mini"
              @click="gotoUserInfo(scope.row.userId)"
              >方案
            </el-button>
            <el-button
              class="op-btn"
              v-if="scope.row.type != 666 && scope.row.userId != currentUser.user.userId && scope.row.userId && (currentUser.user.type == 666 || currentUser.user.type == 1)"
              size="mini"
              plain
              type="danger"
              @click="showDelete(scope.$index, scope.row)"
              >档案
            </el-button>
            <el-button
              class="op-btn"
              v-if="scope.row.type != 666 && scope.row.userId != currentUser.user.userId && scope.row.userId && (currentUser.user.type == 666 || currentUser.user.type == 1)"
              size="mini"
              plain
              type="danger"
              @click="showDelete(scope.$index, scope.row)"
              >详情
            </el-button>
            <el-button
              class="op-btn"
              v-if="scope.row.type != 666 && scope.row.userId != currentUser.user.userId && scope.row.userId && (currentUser.user.type == 666 || currentUser.user.type == 1)"
              size="mini"
              plain
              type="danger"
              @click="showDelete(scope.$index, scope.row)"
              >卡操作
            </el-button>
            <el-button
              class="op-btn"
              v-if="scope.row.userId == currentUser.user.userId"
              size="mini"
              plain
              type="warning"
              @click="gotoUserInfo(scope.row.userId)"
              >自己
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
      />
    </div>
    <!-- 删除提示框-->
    <el-dialog title="提示" :visible.sync="deleteVisible" width="50%" center>
      <div style="text-align: center">
        删除不可恢复，是否确定删除账号：
        <strong class="red" v-text="editForm.userName"></strong>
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
import { tableWidth, scrollTop } from '../../../mixins/base'
import LazyLoadSelect from '../../common/LazyLoadSelect'
import { mapState, mapGetters } from 'vuex'
export default {
  name: 'user-list',
  mixins: [tableWidth, scrollTop],
  components: { LazyLoadSelect },
  data() {
    return {
      privilegeList: [], // 权限列表
      editRules: {
        userName: [
          {
            required: true,
            message: '请输入账户名',
            trigger: 'blur'
          }
        ],
        password: [
          {
            required: true,
            message: '请输入密码',
            trigger: 'blur'
          }
        ]
      },
      editForm: [],
      idx: -1,
      dataList: [], // 列表
      limitNum: 100,
      pageSizes: [500, 300, 200, 100],
      totalNum: 0, // 总数
      sortType: 0, // 排序类型
      sortOrder: 0, // 排序顺序
      searchUserName: '', // 搜索的关键字
      searchUserIds: '',
      currentPage: 1, // 当前页码
      deleteVisible: false, // 删除框显示
      knowledgeTreeList: [],

      searchShareUserId: '',
      searchPhone: '',
      searchPrivilege: '', // 选择的权限
      enableActivated: false // 是否激活 activated, 防止初次进入页面时重复请求接口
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

    shareUserOptions() {
      const list = this.selectItems.option_userList || []
      if (this.currentUser.user.shareUsers && this.currentUser.user.shareUsers.length) {
        return this.currentUser.user.shareUsers
      } else {
        return list
      }
    }
  },
  methods: {
    // 获取账号列表
    getDatas() {
      const self = this
      common.request({
        op: 'BackstageUser.getUsers',
        param: {
          searchUserName: this.searchUserName,
          pageNum: this.currentPage, // 页码
          pageLimit: this.limitNum, // 每页数量限制
          sortType: this.sortType, // 排序类型
          sortOrder: this.sortOrder, // 次序 1 由大到小 2 由小到大
          loginKey: this.currentUser.loginKey,
          userId: this.currentUser.userId,
          searchShareUserId: this.searchShareUserId,
          searchUserIds: this.searchUserIds,
          searchPhone: this.searchPhone,
          searchPrivilege: this.searchPrivilege
        },
        success(data) {
          self.dataList = data.list // 列表
          self.totalNum = data.totalNum // 总数量
        },
        error(errorCode) {
          self.$message.warning('' + errorCode)
        }
      })
    },

    // 获取权限列表
    getPrivileges() {
      const self = this
      const exportPrivileges = []
      common.request({
        op: 'Backstage.getPrivileges',
        param: {},
        success(data) {
          self.privilegeList = [...exportPrivileges, ...data.list]
        },
        error(errorCode) {
          self.$message.warning('' + errorCode)
        }
      })
    },

    // 跳转到账号管理页面
    gotoUserInfo(userId) {
      this.$router.push({
        path: '/user/info',
        query: {
          userId: userId,
          refresh: true,
          openEdit: 0
        }
      })
    },

    // 跳转到账号创建页面
    gotoUserCreate() {
      this.$router.push({
        path: '/user/create',
        query: {}
      })
    },

    // 删除数据
    deleteData() {
      const self = this
      if (self.currentUser.userId == self.editForm.id) {
        return false
      }
      common.request({
        op: 'BackstageUser.deleteUser',
        param: {
          loginKey: self.currentUser.loginKey,
          userId: self.currentUser.userId,
          id: self.editForm.id
        },
        success(data) {
          self.dataList.splice(self.idx, 1)
          self.$message.success(`删除 ${self.editForm.userName} 成功`)
        },
        error(errorCode) {
          self.$message.warning('' + errorCode)
        }
      })
      self.deleteVisible = false
    },

    // 显示删除提示框
    showDelete(index, obj) {
      if (this.currentUser.userId == obj.userId) {
        return false
      }
      this.editForm = {
        id: obj.userId,
        userName: obj.userName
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

    // 搜索
    doSearch() {
      this.currentPage = 1
      this.pageNum = 1
      this.getDatas()
    },

    // 清空搜索条件
    clearSearch() {
      this.searchUserName = ''
      this.searchShareUserId = ''
      this.searchUserIds = ''
      this.searchPhone = ''
      this.searchPrivilege = ''
      this.searchPartTimeUser = ''
      this.doSearch()
      this.$notify.success('清空搜索条件')
    },

    // 将时间Y-m-d 格式显示
    timeStr(row, column, timestamp) {
      const formatTime = this.$root.$options.filters['formatTime']
      return formatTime(timestamp * 1000)
    },

    // 根据状态匹配
    filterStatus(value, row) {
      return row.status == value
    }
  },

  watch: {
    limitNum: function () {
      this.getDatas()
    },
    currentPage: function () {
      this.getDatas()
    },
    searchDdUser: function () {
      if (this.searchDdUser) {
        this.searchPartTimeUser = false
      }
    },
    searchPartTimeUser: function () {
      if (this.searchPartTimeUser) {
        this.searchDdUser = false
      }
    }
  },

  activated() {
    if (!this.enableActivated) {
      return
    }
    this.getDatas()
  },

  deactivated() {
    this.enableActivated = true
  },

  mounted() {
    this.getPrivileges()

    this.getDatas()
  }
}
</script>
<style lang="scss" scoped></style>
