<template>
  <!-- 图片裁剪 -->
  <div class="imageCut">
    <!-- 预览图 -->
    <div class="preview">
      <div class="preImg">
        <img :src="cropImg" v-show="cropImg">
      </div>
      <div class="cropBtn">
        选择图片
        <input class="cropInput" type="file" name="image" accept="image/*" @change="setImage">
      </div>
    </div>
    <!-- <el-dialog class="dialogWrap" title="裁剪图片" :visible.sync="dialogVisible" width="20%">
      <vue-cropper
        ref="cropper"
        :src="imgSrc"
        :ready="cropImage"
        :zoom="cropImage"
        :cropmove="cropImage"
        style="width:100%;height:300px;"
      ></vue-cropper>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelCrop">取消</el-button>
        <el-button type="primary" @click="confirmCrop">确定</el-button>
      </span>
    </el-dialog>-->
    <div class="setWrap" title="裁剪图片" v-show="dialogVisible">
      <vue-cropper
        class="cropper"
        ref="cropper"
        :src="imgSrc"
        :ready="cropImage"
        :zoom="cropImage"
        :cropmove="cropImage"
      ></vue-cropper>
      <span slot="footer" class="footer">
        <el-button @click="cancelCrop">取消</el-button>
        <el-button type="primary" @click="confirmCrop">确定</el-button>
      </span>
    </div>
  </div>
</template>
<script>
import VueCropper from "vue-cropperjs";
import fileUtils from '../../utils/file'
export default {
  data: function() {
    return {
      imgSrc: "",
      cropImg: "",
      dialogVisible: false
    };
  },
  props: ["initImg"],
  components: {
    VueCropper
  },
  computed: {},
  watch: {
    initImg: function() {
      this.cropImg = this.initImg;
    }
  },
  methods: {
    // 选择照片
    setImage(e) {
      if (!window.URL) {
        return;
      }
      const file = e.target.files[0];
      if (!file) {
        return;
      }
      if (!file.type.includes("image/")) {
        this.$notify.error({
          title: "错误",
          message: "请选择正确的图片类型..."
        });
        return;
      }
      if (!file) {
        this.$notify.error({
          title: "提示",
          message: "请选择要上传的图片...",
          type: "warning"
        });
        return;
      } else if (!/image/gi.test(file.type)) {
        this.$notify.error({
          title: "提示",
          message: "请选择图片......",
          type: "warning"
        });
        return;
      } else if (file.size > 3 * 1024000) {
        this.$notify.error({
          title: "提示",
          message: "文件尺寸超出范围......",
          type: "warning"
        });
        return;
      }
      fileUtils.readFileByBlob(file).then(reader => {
        this.dialogVisible = true;
        this.imgSrc = reader.result;
        this.$refs.cropper && this.$refs.cropper.replace(reader.result);
      })
    },
    cropImage() {
      this.cropImg = this.$refs.cropper.getCroppedCanvas().toDataURL();
    },
    //  取消
    cancelCrop() {
      var self = this;
      self.dialogVisible = false;
      self.cropImg = this.initImg;
    },
    // 确定
    confirmCrop() {
      var self = this;
      self.dialogVisible = false;
      self.$emit("cropImg", self.cropImg);
    },
    handleError() {
      this.$notify.error({
        title: "上传失败",
        message: "图片上传接口上传失败，可更改为自己的服务器接口"
      });
    }
  },
  watch: {
    // 初始试图
    initImg: function() {
      this.cropImg = this.initImg;
    }
  },
  created() {
    this.cropImg = this.initImg;
  }
};
</script>
<style lang="scss" scoped>
.imageCut {
  position: relative;
  max-height: 100%;
  overflow: hidden;
  .setWrap {
    text-align: center;
    position: absolute;
    height: 100%;
    left: 130px;
    top: 0px;
    .cropper {
      position: relative;
      width: auto;
      height: 250px;
      margin-bottom: 5px;
    }
    .footer {
      text-align: center;
      width: 100%;
      bottom: 0px;
      left: 0px;
    }
  }
  .preview {
    position: relative;
    width: 500px;
    top: 0px;
    left: 0px;
    height: 100%;
    .preImg {
      position: relative;
      width: 720px;
      height: 300px;
      background: #f8f8f8;
      border: 1px solid #eee;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .cropBtn {
      text-align: center;
      position: absolute;
      bottom: 0px;
      transform: translate(-50%, 0%);
      left: 50%;
      width: 80px;
      height: 30px;
      line-height: 30px;
      background-color: #409eff;
      color: #fff;
      font-size: 14px;
      border-radius: 2px;
      box-sizing: border-box;
      .cropInput {
        position: absolute;
        width: 100%;
        height: 100%;
        left: 0;
        top: 0;
        opacity: 0;
        cursor: pointer;
      }
    }
  }
}
</style>
