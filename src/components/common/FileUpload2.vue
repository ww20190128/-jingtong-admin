<template>
  <div class="file-upload2" :class="{ 'multiple-preview-wrapper': preview && multiple }">
    <template v-if="multiple && preview">
      <div class="file" v-for="file in selectedFileList" :key="file.id">
        <img class="upload-preview" :src="file.url"/>
        <i
          class="el-icon-circle-close"
          @click.stop="deleteFileFromList(file.id)"
        ></i>
      </div>
    </template>
    <el-upload
      class="upload-drag"
      action
      :auto-upload="false"
      :show-file-list="false"
      :multiple="multiple"
      :accept="accept"
      :limit="limit"
      :on-change="handleFileChange"
      drag
    >
      <template v-if="!multiple && currentFileObj">
        <img v-if="preview && currentFileObj.url" class="upload-preview" :src="currentFileObj.url"/>
        <div v-else class="el-upload__text">{{ currentFileObj.name }}</div>
      </template>
      <div v-else>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">
          拖拽文件
          <br/>或
          <em>点击选择</em>
        </div>
      </div>
    </el-upload>
    <div class="multiple-upload-wrapper" v-if="multiple && !preview">
      <div class="file" v-for="file in selectedFileList" :key="file.id">
        <i class="el-icon-document"></i>
        <span class="name">{{ file.name }}</span>
        <i
          class="el-icon-circle-close"
          @click.stop="deleteFileFromList(file.id)"
        ></i>
      </div>
    </div>
  </div>
</template>

<script>
  import { fileToOss } from "../../mixins/base"

  export default {
    name: "file-upload2",
    mixins: [fileToOss],
    props: {
      accept: {
        type: String,
        default: ''
      },
      multiple: {
        type: Boolean,
        default: false,
      },
      preview: {
        type: Boolean,
        default: false
      },
      maxSize: {
        type: Number,
        default: 200
      },
      limit: {
        type: Number,
        default: 10
      },
      fileList: {
        type: Array,
        default: []
      }
    },
    data() {
      return {
        selectedFileList: [],
        currentFileObj: null,
      }
    },

    methods: {
      handleFileChange(file) {
        const self = this
        const fileSuffix = '.' + file.name.substring(file.name.lastIndexOf(".") + 1)
        const allowSuffixs = this.accept ? this.accept.split(',').map(it => it.trim()) : null
        const isAllowedSize = file.size / 1024 / 1024 <= this.maxSize

        if (allowSuffixs && !allowSuffixs.includes(fileSuffix)) {
          this.$message.error("只能上传" + allowSuffixs.join('/')  + "文件")
          return false
        }
        if (!isAllowedSize) {
          this.$message.error("文件大小不能超过" + this.maxSize + "M")
          return false
        }

        this.getUploadAuth(file.raw, function(fileInfo) {
          if (self.multiple) {
            self.selectedFileList.push({
              id: fileInfo.fileId,
              name: fileInfo.file.name,
              url: fileInfo.fileUrl
            })
            this.$emit('update:fileList', JSON.parse(JSON.stringify(self.selectedFileList)))
            this.$emit('change', JSON.parse(JSON.stringify(self.selectedFileList)))
          } else {
            self.currentFileObj = {
              id: fileInfo.fileId,
              name: fileInfo.file.name,
              url: fileInfo.fileUrl
            }
            this.$emit('update:fileList', JSON.parse(JSON.stringify([self.currentFileObj])))
            this.$emit('change', JSON.parse(JSON.stringify([self.currentFileObj])))
          }
        })
      },

      deleteFileFromList(fileId) {
        const index = this.selectedFileList.findIndex(it => it.id == fileId)
        this.selectedFileList.splice(index, 1)
        this.$emit('update:fileList', JSON.parse(JSON.stringify(this.selectedFileList)))
        this.$emit('change', JSON.parse(JSON.stringify(this.selectedFileList)))
      },
    }
  }
</script>

<style lang="scss" scoped>
  .multiple-upload-wrapper {
    margin-top: 20px;
    .file {
      position: relative;
      line-height: 20px;
      margin-top: 5px;
      display: flex;
      align-items: center;
      padding: 5px;
      .el-icon-document {
        margin-right: 5px;
      }
      .name {
        flex: 0 0 calc(100% - 50px);
        overflow: hidden;
        color: #606266;
        text-overflow: ellipsis;
        transition: color .3s;
        white-space: nowrap;
        margin-right: 10px;
        font-size: 13px;
      }
      .el-icon-circle-close {
        font-size: 16px;
        color: #f56c6c;
        cursor: pointer;
        background: #fff;
      }
    }
  }
  .multiple-preview-wrapper {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    .upload-drag {
      margin: 10px;
    }
    .file {
      position: relative;
      width: 100px;
      height: 100px;
      margin: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      border: 1px dashed #d9d9d9;
      i {
        position: absolute;
        right: -6px;
        top: -6px;
        background: #fff;
        border-radius: 50%;
        color: #f00;
        cursor: pointer;
      }
    }
  }
</style>
