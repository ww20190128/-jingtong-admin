<template>
  <!-- 图片上传 -->
  <div class="fileUpload">
    <div class="img-wrapper">
      <div class="imgItem" v-for="(item, index) in imgList" :key="index">
        <img :src="item.file.src" />
        <i class="el-icon-delete" @click="fileDel(index)"></i>
      </div>
      
      <el-upload
        class="upload-drag imgItem"
        action
        :auto-upload="false"
        :multiple="false"
        :show-file-list="false"
        :on-change="handleChange"
        accept=".jpg, .png, .jpeg, .gif, .bmp"
        drag
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">
          拖拽文件
          <br />或
          <em>点击选择</em>
        </div>
      </el-upload>
    </div>
  </div>
</template>
<script>
import fileUtils from '../../utils/file'
export default {
  props: {
    maxSize: {
      type: Number,
      default: 100,
    },
  },
  data: function() {
    return {
      imgList: [],
      limit: 1, // 数量限制
      size: 0, // 总大小,
      currentFileUrl: "",
      currentFileObj: ""
    };
  },
  computed: {},
  watch: {
    imgList() {
      if (this.imgList.length > this.limit) {
        this.$message({
          message: "最多只能上传" + this.limit + "张",
          type: "warning"
        });
      }
      this.$emit("files", this.imgList);
    }
  },
  created() {},
  methods: {
    handleChange(event) {
      let file = event.raw;
      const fileSuffix = file.name.substring(file.name.lastIndexOf(".") + 1);
      const isLimitSize = file.size / 1024 / 1024 < this.maxSize;
      if (
        fileSuffix !== "jpeg" &&
        fileSuffix !== "jpg" &&
        fileSuffix !== "png" &&
        fileSuffix !== "bmp" &&
        fileSuffix !== "gif"
      ) {
        this.$message.error("只能上传图片");
        return false;
      }
      if (!isLimitSize) {
        this.$message.error(`文件大小不能超过${ this.maxSize }M`);
        return false;
      }
      this.fileAdd(file);
    },

    // 清空所有图片
    clearAll() {
      if (this.imgList && this.imgList.length > 0) {
        this.imgList = [];
      }
    },
    fileChange(el) {
      if (!el.target.files[0].size) return;
      this.fileList(el.target);
      el.target.value = "";
    },
    fileList(fileList) {
      let files = fileList.files;
      for (let i = 0; i < files.length; i++) {
        // 判断是否为文件夹
        if (files[i].type != "") {
          this.fileAdd(files[i]);
        } else {
          //文件夹处理
          this.folders(fileList.items[i]);
        }
      }
    },
    //文件夹处理
    folders(files) {
      let _this = this;
      //判断是否为原生file
      if (files.kind) {
        files = files.webkitGetAsEntry();
      }
      files.createReader().readEntries(function(file) {
        for (let i = 0; i < file.length; i++) {
          if (file[i].isFile) {
            _this.foldersAdd(file[i]);
          } else {
            _this.folders(file[i]);
          }
        }
      });
    },
    foldersAdd(entry) {
      let _this = this;
      entry.file(function(file) {
        _this.fileAdd(file);
      });
    },
    // 添加
    async fileAdd(file) {
      if (this.imgList.length >= this.limit) {
        this.$message({
          message: "最多只能上传" + this.limit + "张",
          type: "warning"
        });
        return;
      }
      // 总大小
      this.size = this.size + file.size;
      // 判断是否为图片文件
      if (file.type.indexOf("image") == -1) {
        file.src = "wenjian.png";
        this.imgList.push({
          file
        });
      } else {
        fileUtils.readFileByBlob(file).then(reader => {
          file.src = reader.result
          fileUtils.loadImageByUrl(file.src).then(image=> {
            file.width = image.width
            file.height = image.height
            this.imgList.push({ file })
          })
        })
      }
    },
    fileDel(index) {
      this.size = this.size - this.imgList[index].file.size; // 总大小
      this.imgList.splice(index, 1);
    },
    bytesToSize(bytes) {
      if (bytes === 0) return "0 B";
      let k = 1000, // or 1024
        sizes = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"],
        i = Math.floor(Math.log(bytes) / Math.log(k));
      return (bytes / Math.pow(k, i)).toPrecision(3) + " " + sizes[i];
    },
    fileClick() {
      document.getElementById("uploadFile").click();
    },
    dragenter(el) {
      el.stopPropagation();
      el.preventDefault();
    },
    dragover(el) {
      el.stopPropagation();
      el.preventDefault();
    },
    drop(el) {
      el.stopPropagation();
      el.preventDefault();
      this.fileList(el.dataTransfer);
    }
  }
};
</script>
<style lang="scss" scoped>
.fileUpload {
  position: relative;
  overflow: hidden;
  &.upload-center {
    .img-wrapper {
      .upload-drag:first-child {
        margin: 0 auto!important;
      }
    }
  }
  .img-wrapper {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  .imgItem {
    margin: 5px;
    display: inline-block;
    position: relative;
    width: 120px;
    height: auto;
    img {
      width: 100%;
      height: 120px;
      object-fit: scale-down;
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
    }
    &.upload-drag {
      width: 120px;
      height: 120px;
      margin-left: 10px;
      &:first-child {
        margin-left: 0;
      }
    }
    .delete {
      display: none;
    }
    .el-icon-delete {
      cursor: pointer;
    }
    &:hover {
      .delete {
        display: block;
        font-size: 25px;
        color: #409eff;
        position: absolute;
        bottom: 30px;
        right: 5px;
        font-weight: 400;
      }
    }
  }
}
</style>
