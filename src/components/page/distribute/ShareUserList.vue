<template>
  <!-- 推广账号列表 -->
  <div class="share-user-list">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-apps"></i> 绑定的推广角色 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <div class="base-left-right-wrapper border-bottom" v-if="currentUser.user.type != 0">
        <div class="left"></div>
        <div class="right">
          <el-button type="success" class="search-btn" @click="showAdd">绑定推广角色 </el-button>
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
        <el-table-column align="center" prop="userId" label="用户ID" width="120" sortable></el-table-column>
        <el-table-column align="center" prop="userName" label="用户名" width="150"></el-table-column>
        <el-table-column align="center" prop="type" label="类型" width="150">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.type == 1" type="success" disable-transitions>特邀推广</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" prop="commissionRate" label="分享收益分成" width="150"
          ><template slot-scope="scope">
            <el-tag type="success" disable-transitions>{{ scope.row.commissionRate }} %</el-tag>
          </template></el-table-column
        >
        <el-table-column align="center" prop="shareYield" label="累积分享收益（元）" width="150"></el-table-column>
        <el-table-column align="center" prop="withdrawAmount" label="已提现金额（元）" width="150"></el-table-column>
        <el-table-column align="center" prop="residueAmount" label="可提现金额（元）" width="150"></el-table-column>
        <el-table-column align="center" prop="status" width="100" label="状态" filter-placement="bottom-end">
          <template slot-scope="scope">
            <el-tag v-show="scope.row.status == 0" type="success" disable-transitions>正常</el-tag>
            <el-tag v-show="scope.row.status == 1" type="info" disable-transitions>封禁</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="updateTime"
          width="200"
          :formatter="timeStr"
          label="最近登录时间"
          align="center"
          sortable
        ></el-table-column>
        <!-- 操作 -->
        <el-table-column label="操作" width="200" align="center" v-if="currentUser.user.type != 0">
          <template slot-scope="scope">
            <el-button class="op-btn" type="primary" plain size="mini" @click="showEdit(scope.row)"
              >调整分比比例
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog title="调整收益占比" :visible.sync="editVisible" width="30%" center>
      <el-form class="user-info" label-position="left" label-width="120px" ref="editForm">
        <el-form-item label="用户:">
          <p v-text="editForm.userName"></p>
        </el-form-item>
        <el-form-item label="收益占比:">
          <!-- 设置只能输入整数 -->
          <el-input-number v-model="editForm.commissionRate" :min="1" :max="100" label="收益占比"> </el-input-number>%
        </el-form-item>
      </el-form>
      <span slot="footer" class="common-footer">
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog title="绑定推广角色" :visible.sync="addVisible" width="30%" center>
      <el-form class="user-info" label-position="left" label-width="120px" ref="editForm">
        <el-form-item label="绑定的分享角色:">
          <el-select filterable clearable multiple v-model="editForm.shareUserIds" placeholder="请选择绑定的分享的角色">
            <el-option
              v-for="item in selectItems.option_userList"
              :key="item.userId"
              :label="item.userName"
              :value="item.userId"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="common-footer">
        <el-button @click="addVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit2">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import { mapGetters } from 'vuex'
  import { tableWidth, scrollTop } from '../../../mixins/base.js'
  export default {
    name: 'share-user-list',
    mixins: [tableWidth, scrollTop],
    data() {
      return {
        dataList: [],
        editVisible: false,
        editForm: {},
        addVisible: false
      }
    },

    methods: {
      // 获取用户信息
      getDatas() {
        var self = this
        common.request({
          op: 'BackstageUser.userInfo',
          param: {
            userId: self.currentUser.user.userId,
            loginKey: self.currentUser.loginKey
          },
          success(data) {
            self.dataList = data.user.shareUsers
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
      // 显示修改弹窗
      showEdit(user) {
        this.editForm = {
          userId: user.userId,
          userName: user.userName,
          commissionRate: user.commissionRate
        }
        this.editVisible = !this.editVisible
      },
      // 绑定推广角色
      showAdd() {
        this.editForm = {
          shareUserIds: this.dataList.map(user => user.userId)
        }
        this.addVisible = !this.addVisible
      },
      // 保存编辑
      saveEdit() {
        var self = this
        if (!this.editForm.commissionRate) {
          this.$message({
            message: '请输入收益占比',
            type: 'warning'
          })
          return
        }
        // 修改
        common.request({
          op: 'BackstageUser.reviseShareUser',
          type: 'post',
          param: {
            userId: self.currentUser.user.userId,
            loginKey: self.currentUser.loginKey,
            shareUserId: self.editForm.userId,
            commissionRate: self.editForm.commissionRate
          },
          success(data) {
            self.getDatas()
            self.$message.success(`调整 ${self.editForm.userName} 收益占比成功`)
            self.editVisible = false
          },
          error(errorCode) {
            self.$message({
              message: '' + errorCode,
              type: 'warning'
            })
          }
        })
      },
      // 保存编辑
      saveEdit2() {
        var self = this
        if (this.editForm.shareUserIds.length <= 0) {
          this.$message({
            message: '请指定推广的角色',
            type: 'warning'
          })
          return
        }
        common.request({
          op: 'BackstageUser.reviseUser',
          type: 'get',
          param: {
            id: self.currentUser.user.userId,
            loginKey: self.currentUser.loginKey,
            userId: self.currentUser.userId,
            shareUserIds: self.editForm.shareUserIds
          },
          success(data) {
            self.$message.success(`绑定成功`)
            self.addVisible = false
            self.getDatas()
          },
          error(errorCode) {
            self.$message({
              message: '' + errorCode,
              type: 'warning'
            })
          }
        })
      }
    },

    watch: {},
    computed: {
      data() {
        // 数据过滤
        return this.dataList.filter(d => {
          return d
        })
      },
      ...mapGetters(['currentUser', 'selectItems'])
    },
    mounted() {
      this.getDatas()
    }
  }
</script>
<style lang="scss" scoped></style>
