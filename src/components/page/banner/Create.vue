<template>
  <div class="create">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-people"></i> 创建轮播图 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-form class="banner-info" label-position="left" label-width="100px" ref="editForm" :model="editForm">
        <el-form-item label="轮播图:">
          <file-upload
            v-if="editForm.id == 0"
            class="upload-wrapper"
            ref="uploader"
            v-on:files="saveFiles"
            :maxSize="maxImageSize"
          ></file-upload>
          <el-image v-else style="width: auto; height: 300px" :src="editForm.url" :fit="fit"></el-image>
        </el-form-item>

        <el-form-item label="跳转链接:">
          <el-input v-model="editForm.goto" maxlength="20" clearable></el-input>
        </el-form-item>
        <div class="common-footer">
          <el-button type="primary" @click="saveEdit('editForm')">{{ editForm.id ? '修改' : '创建' }}</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
  import common from '../../../utils/common.js'
  import axios from 'axios'
  import { mapState, mapGetters } from 'vuex'
  import fileUpload from '../../common/FileUpload'
  export default {
    name: 'banner-create',
    components: {
      fileUpload
    },
    data() {
      return {
        imgList: [],
        editForm: {
          id: 0,
          goto: '',
          url: ''
        },
        maxImageSize: 100 // 图片最大限制100M
      }
    },
    computed: {
      ...mapState({}),
      ...mapGetters(['currentUser', 'selectItems']),
      id() {
        return this.$route.query.id || 0
      }
    },
    mounted() {},
    created() {},
    activated() {
      if (this.$route.query.refresh) {
        if (this.id != 0) {
          this.getBannerInfo(this.id)
          this.$router.replace({
            path: '/banner/create',
            query: {
              refresh: false,
              id: this.id
            }
          })
        } else {
          this.imgList = {}
          this.editForm = {
            id: 0,
            goto: '',
            url: ''
          }
        }
      } else {
        if (this.id == 0) {
          this.imgList = {}
          this.editForm = {
            id: 0,
            goto: '',
            url: ''
          }
        }
      }
    },
    methods: {
      // 从子组件获取图片
      saveFiles: function (files) {
        this.imgList = files
      },

      // 轮播图信息
      getBannerInfo(id) {
        var self = this
        common.request({
          op: 'Banner.bannerInfo',
          param: {
            id: id
          },
          success(data) {
            self.editForm.id = data.id
            self.editForm.goto = data.goto
            self.editForm.url = data.url || ''
          },
          error(errorCode) {}
        })
      },
      // 保存编辑
      saveEdit(formName) {
        var self = this
        if (!this.editForm.goto.trim()) {
          this.$message({
            message: '请输入跳转链接',
            type: 'warning'
          })
          return
        }
        if (this.id != 0) {
          common.request({
            op: 'Banner.reviseBanner',
            type: 'post',
            param: {
              loginKey: self.currentUser.loginKey,
              userId: self.currentUser.userId,
              id: self.editForm.id,
              goto: self.editForm.goto
            },
            success(data) {
              self.$message.success(`修改轮播图成功`)
              self.$router.push({
                path: '/banner/list',
                query: {
                  refresh: true
                }
              })
            },
            error(errorCode) {
              self.$message({
                message: '' + errorCode,
                type: 'warning'
              })
            }
          })
        } else {
          // 创建
          if (this.imgList.length == 0) {
            this.$message.warning('请选择轮播图图片')
            return false
          }
          var formdata = new FormData() //创建form对象
          for (let i = 0; i < this.imgList.length; i++) {
            if (this.imgList[i] && this.imgList[i].file) {
              formdata.append('file' + i, this.imgList[i].file, this.imgList[i].file.name)
            }
          }
          formdata.append('op', 'Banner.createBanner')
          formdata.append('loginKey', this.currentUser.loginKey)
          formdata.append('userId', this.currentUser.userId)
          formdata.append('goto', this.editForm.goto)
          axios
            .post(common.urls.server, formdata, {
              'Content-Type': 'multipart/form-data'
            })
            .then(response => {
              var res = response.data
              if (res.status == 0) {
                this.$message.success('创建轮播图成功')
                this.$router.push({
                  path: '/banner/list',
                  query: {
                    refresh: true
                  }
                })
                this.$refs.uploader.clearAll()
              } else {
                this.$message({
                  message: res.errorCode + '',
                  type: 'warning'
                })
              }
            })
        }
      }
    }
  }
</script>
<style lang="scss" scoped>
  .banner-info {
    width: 50%;
    .el-input {
      width: 100%;
    }
  }
  .edit-btn {
    text-align: center;
    line-height: 25px;
    position: absolute;
    width: 25px;
    height: 25px;
    z-index: 5;
    top: 5px;
    left: 30px;
    background: #dae1e9;
    border-radius: 50%;
    color: #fff;
    font-size: 15px;
  }
  /deep/ .el-form-item {
    margin-bottom: 12px;
  }
  .upload-wrapper {
    width: 300px;
  }
</style>
