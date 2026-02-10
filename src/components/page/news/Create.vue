<template>
  <div class="create">
    <div class="crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item> <i class="el-icon-lx-people"></i> 创建资讯 </el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <!-- 内容 -->
    <div class="container">
      <el-form class="news-info" label-position="left" label-width="50px" ref="editForm" :model="editForm">
        <el-form-item label="标题:">
          <el-input v-model="editForm.title" maxlength="50" clearable></el-input>
        </el-form-item>
        <el-form-item label="封面:">
          <el-image
            v-if="editForm.coverURL && imgList.length == 0"
            style="width: auto; height: 500px"
            :src="editForm.coverURL"
            :fit="fit"
          ></el-image>
          <file-upload
            class="upload-wrapper"
            ref="uploader"
            v-on:files="saveFiles"
            :maxSize="maxImageSize"
          ></file-upload>
        </el-form-item>
        <el-form-item label="来源:">
          <el-input v-model="editForm.source" maxlength="80" clearable></el-input>
        </el-form-item>
        <el-form-item label="内容:">
          <el-input type="textarea" :rows="20" v-model="editForm.content" clearable></el-input>
        </el-form-item>
        <div class="common-footer">
          <el-button type="primary" @click="saveEdit('editForm')">{{ editForm.id ? '修改' : '创建' }}</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
  import axios from 'axios'
  import common from '../../../utils/common.js'
  import { mapState, mapGetters } from 'vuex'
  import fileUpload from '../../common/FileUpload'
  export default {
    name: 'news-create',
    components: {
      fileUpload
    },
    data() {
      return {
        imgList: [],
        editForm: {
          id: 0,
          title: '',
          source: '',
          coverURL: '',
          content: ''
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
          this.getNewsInfo(this.id)
          this.$router.replace({
            path: '/news/create',
            query: {
              refresh: false,
              id: this.id
            }
          })
        } else {
          this.imgList = {}
          this.editForm = {
            id: 0,
            title: '',
            source: '',
            coverURL: '',
            content: ''
          }
        }
      } else {
        if (this.id == 0) {
          this.imgList = {}
          this.editForm = {
            id: 0,
            title: '',
            source: '',
            coverURL: '',
            content: ''
          }
        }
      }
    },
    methods: {
      // 从子组件获取图片
      saveFiles: function (files) {
        this.imgList = files
      },
      // 新闻信息
      getNewsInfo(id) {
        var self = this
        common.request({
          op: 'News.newsInfo',
          param: {
            id: id
          },
          success(data) {
            self.editForm.id = data.id
            self.editForm.content = data.content
            self.editForm.coverURL = data.coverURL || ''
            self.editForm.source = data.source || ''
            self.editForm.title = data.title || ''
          },
          error(errorCode) {}
        })
      },
      // 保存编辑
      saveEdit(formName) {
        var self = this
        if (!this.editForm.title.trim()) {
          this.$message({
            message: '请输入标题',
            type: 'warning'
          })
          return
        }
        if (!this.editForm.content.trim()) {
          this.$message({
            message: '请输入内容',
            type: 'warning'
          })
          return
        }
        if (this.id != 0) {
          var formdata = new FormData() //创建form对象
          for (let i = 0; i < this.imgList.length; i++) {
            if (this.imgList[i] && this.imgList[i].file) {
              formdata.append('file' + i, this.imgList[i].file, this.imgList[i].file.name)
            }
          }
          formdata.append('op', 'News.reviseNews')
          formdata.append('loginKey', this.currentUser.loginKey)
          formdata.append('userId', this.currentUser.userId)
          formdata.append('id', this.editForm.id)
          formdata.append('title', this.editForm.title)
          formdata.append('source', this.editForm.source)
          formdata.append('content', this.editForm.content)
          axios
            .post(common.urls.server, formdata, {
              'Content-Type': 'multipart/form-data'
            })
            .then(response => {
              var res = response.data
              if (res.status == 0) {
                this.$message.success('修改资讯成功')
                this.$router.push({
                  path: '/news/list',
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
        } else {
          // 创建
          if (this.imgList.length == 0) {
            this.$message.warning('请选择封面图片')
            return false
          }
          var formdata = new FormData() //创建form对象
          for (let i = 0; i < this.imgList.length; i++) {
            if (this.imgList[i] && this.imgList[i].file) {
              formdata.append('file' + i, this.imgList[i].file, this.imgList[i].file.name)
            }
          }
          formdata.append('op', 'News.createNews')
          formdata.append('loginKey', this.currentUser.loginKey)
          formdata.append('userId', this.currentUser.userId)
          formdata.append('title', this.editForm.title)
          formdata.append('source', this.editForm.source)
          formdata.append('content', this.editForm.content)
          axios
            .post(common.urls.server, formdata, {
              'Content-Type': 'multipart/form-data'
            })
            .then(response => {
              var res = response.data
              if (res.status == 0) {
                this.$message.success('创建资讯成功')
                this.$router.push({
                  path: '/news/list',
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
  .news-info {
    width: 100%;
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
</style>
