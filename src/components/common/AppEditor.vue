<template>
  <div class="app-editor">
    <div class="app-editor-header">
      <span class="editor-btn" v-for="(btn, index) in buttons" :key="index" @click="clickBtn(btn)">
        <img :src="btn.icon" :alt="btn.name" :title="btn.name">
      </span>
    </div>
    <div class="app-editor-content">
      <el-input type="textarea" v-model="content" ref="textarea"
                @change="handleChange"
                @keyup.space.native="handleSpace"
                @keydown.native="handleKeyDown"
                :placeholder="placeholder" :autosize="{ minRows: minRows, maxRows: maxRows}"></el-input>
    </div>
    <el-dialog
      title="上传图片"
      :center="true"
      :close-on-click-modal="false"
      :append-to-body="true"
      :visible.sync="isShowUpload"
      width="50%"
    >
      <file-upload class="upload-wrapper upload-center" ref="uploader"
                   v-on:files="saveFiles" :maxSize="maxImageSize"></file-upload>
      <span slot="footer" class="dialogFooter">
        <el-button @click="cancelUpload">取 消</el-button>
        <el-button
          :type="imgList && imgList.length > 0 ? 'primary' : 'info'"
          @click="uploadFile"
        >上 传</el-button>
      </span>
    </el-dialog>
    <el-dialog
      title="插入数学公式"
      :center="true"
      :close-on-click-modal="false"
      :append-to-body="true"
      :visible.sync="isShowFormula" width="900px">
      <div class="formula-zoom">
        <el-slider v-if="isShowFormula" v-model="formulaPercent"
                   size="mini" :min="60" :max="100" :format-tooltip="formatTooltip"></el-slider>
      </div>
      <iframe ref="iframe" src="/static/kityformula/ed.html"
              width="100%" height="310px" style="margin-bottom: -30px" frameborder="0"></iframe>
      <span slot="footer" class="dialogFooter">
        <el-button type="primary" @click="buildFormula('latex')">插入公式</el-button>
        <el-button type="primary" @click="buildFormula('img')">插入图片</el-button>
        <el-button @click="cancelFormula">取消</el-button>
      </span>
    </el-dialog>
    <el-dialog
      title="图片库"
      :center="true"
      :close-on-click-modal="false"
      :append-to-body="true"
      :visible.sync="isShowLibrary"
      width="860px">
      <div class="library-wrapper">
        <div class="library-item" v-for="(item, index) in libraryList" :key="index">
          <img :src="item.src"/>
          <span class="library-btn" @click="saveInsert(item.src)">添加至编辑器</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
  import axios from "axios";
  import fileUpload from "./FileUpload";
  import common from "../../utils/common";
  import { mapGetters } from "vuex";
  import fileUtils from '../../utils/file'
  export default {
    name: "app-editor",
    props: {
      value: {
        // type: String,
        default: ''
      },
      placeholder: {
        type: String,
        default: ''
      },
      toolbar: {
        type: Array,
        default: function() {
          return [
            'dot',  // 加点
            'line', // 加下划线
            'red',  // 标红
            'tcenter',  // 居中
            'image', // 插入图片
            'formula', // 插入数学公式
            'library', // 图片库
          ]
        }
      },
      minRows: {
        type: Number,
        default: 5
      },
      maxRows: {
        type: Number,
        default: 10
      },
      maxImageSize: {
        type: Number,
        default: 100,
      },
      change: {
        type: Function,
        default: () => (() => {})
      }
    },
    components: {
      fileUpload,
    },
    data() {
      return {
        content: '',
        isShowUpload: false,
        imgList: [],
        isShowFormula: false,
        cursorPosition: null,
        currentRange: '',
        isShowLibrary: false,
        libraryList: [{
          src: require('../../assets/images/library01.jpg')
        }, {
          src: require('../../assets/images/library02.jpg')
        }, {
          src: require('../../assets/images/library03.jpg')
        }, {
          src: require('../../assets/images/library04.jpg')
        }, {
          src: require('../../assets/images/library05.jpg')
        }, {
          src: require('../../assets/images/library06.jpg')
        }, {
          src: require('../../assets/images/library07.jpg')
        }, {
          src: require('../../assets/images/library08.jpg')
        }, {
          src: require('../../assets/images/library09.jpg')
        }, {
          src: require('../../assets/images/library10.jpg')
        }, {
          src: require('../../assets/images/library11.jpg')
        }, {
          src: require('../../assets/images/library12.jpg')
        }, {
          src: require('../../assets/images/library13.jpg')
        }, {
          src: require('../../assets/images/library14.jpg')
        }, {
          src: require('../../assets/images/library15.jpg')
        }, {
          src: require('../../assets/images/library16.jpg')
        }, {
          src: require('../../assets/images/library17.jpg')
        }, {
          src: require('../../assets/images/library18.jpg')
        }, {
          src: require('../../assets/images/library19.jpg')
        }, {
          src: require('../../assets/images/library20.jpg')
        }, {
          src: require('../../assets/images/library21.jpg')
        }, {
          src: require('../../assets/images/library22.jpg')
        }, {
          src: require('../../assets/images/library23.jpg')
        }, {
          src: require('../../assets/images/library24.jpg')
        }, {
          src: require('../../assets/images/library25.jpg')
        }, {
          src: require('../../assets/images/library26.jpg')
        }, {
          src: require('../../assets/images/library27.jpg')
        }],
        formulaPercent: 60,
      }
    },
    methods: {
      handleChange() {
        this.$emit('update:value', this.filterToBr(this.content))
        this.change()
      },

      // 监听按键
      handleKeyDown(e) {
        // ctrl+U 触发下划线
        if (e.ctrlKey && e.keyCode == 85) {
          this.clickBtn({ tag: 'line' })
          e.preventDefault()
        }

        // ctrl+B 触发标红
        if (e.ctrlKey && e.keyCode == 66) {
          this.clickBtn({ tag: 'red' })
          e.preventDefault()
        }
      },

      // 处理空格
      handleSpace() {
        const elInput = this.$refs.textarea.$el.firstElementChild
        const cursorPos = elInput.selectionStart
        this.handleChange()
        setTimeout(() => {
          this.setCursorPosition(elInput, cursorPos)
        })
      },

      // 过滤数据，将其中p、style、span等标签去掉，br标签替换为\n, 空格替换为\u00a0
      filterData(str) {
        const reg1 = /(<\/?p.*?>)/gi;
        const reg2 = /(<\/?span.*?>)/gi;
        const reg3 = /(<\/?a.*?>)/gi;
        const reg4 = /(<\/?p.*?>)|(<\/?span.*?>)|(<\/?a.*?>)/gi;
        const reg5 = /(<br\/?>)/gi
        const reg6 = /&nbsp;/gi
        str = str.replace(reg1, "").replace(reg2, "").replace(reg3, "").replace(reg4, "").replace(reg5, "\n").replace(reg6, "\u00a0")
        return str
      },

      // 将\n替换为<br>
      filterToBr(str) {
        const reg1 = /\n/gi;
        str = str.replace(reg1, "<br>")
        return str
      },

      // 点击按钮
      clickBtn(btn) {
        // 阻止编辑器失焦
        this.$refs.textarea.focus()
        // 添加自定义标签
        if(btn.tag == 'dot' || btn.tag == 'line' || btn.tag == 'red' || btn.tag == 'tcenter') {
          this.insertText(btn.tag)
          this.handleChange()
        }
        // 上传并插入图片
        if(btn.tag == 'image'){
          this.getCurrentRange()
          this.showUpload()
        }
        // 插入公式
        if(btn.tag == 'formula'){
          this.getCurrentRange()
          this.showFormula()
        }
        // 选择已有图片
        if(btn.tag == 'library'){
          this.getCurrentRange()
          this.showLibrary()
        }
      },

      // 插入标签
      insertText(tag) {
        const elInput = this.$refs.textarea.$el.firstElementChild
        const tagLeft = '<' + tag + '>'
        const tagRight = '</' + tag + '>'
        if (document.selection) {
          var sel = document.selection.createRange();
          sel.text = tagLeft + tagRight;
        } else if (typeof elInput.selectionStart === 'number' && typeof elInput.selectionEnd === 'number') {
          var startPos = elInput.selectionStart,
            endPos = elInput.selectionEnd,
            cursorPos = startPos,
            tmpStr = this.content,
            addStr = tagLeft + tmpStr.substring(startPos, endPos) + tagRight
          this.content = tmpStr.substring(0, startPos) + addStr + tmpStr.substring(endPos, tmpStr.length);
          cursorPos += addStr.length;
          setTimeout(() => {
            this.setCursorPosition(elInput, cursorPos)
          })
        } else {
          this.content += tagLeft + tagRight;
        }
      },

      // 上传图片
      showUpload() {
        this.isShowUpload = true
        this.imgList = []
      },

      // 取消上传
      cancelUpload() {
        this.isShowUpload = false
        this.imgList = []
      },
      // 从子组件获取图片
      saveFiles: function(files) {
        this.imgList = files;
      },

      uploadFile() {
        if (this.imgList.length == 0) {
          this.$message.warning('请选择上传的图片')
          return false;
        }
        var formdata = new FormData(); //创建form对象
        for (let i = 0; i < this.imgList.length; i++) {
          if (this.imgList[i] && this.imgList[i].file) {
            formdata.append(
              "file" + i,
              this.imgList[i].file,
              this.imgList[i].file.name
            );
          }
        }
        formdata.append("op", "Upload.questionPicture");
        formdata.append("loginKey", this.currentUser.loginKey);
        formdata.append("userId", this.currentUser.userId);
        axios.post(common.urls.server, formdata, {
          "Content-Type": "multipart/form-data"
        }).then(response => {
          var res = response.data;
          if (res.status == 0) {
            this.$message.success('图片上传成功');
            let _resultList = res.data.list;
            if (_resultList && _resultList.length > 0) {
              let str = ''
              _resultList.forEach(element => {
                str += element.imgTag
              });
              this.replaceToRange(str)
            }
            this.$refs.uploader.clearAll();
            this.isShowUpload = false;
          } else {
            this.$message({
              message: res.errorCode + "",
              type: "warning"
            });
          }
        });
      },

      // 显示公式弹窗
      showFormula() {
        // 获取图片
        let formulaImg = ''
        let formulaLatex = ''
        this.currentRange.replace(/\<\!--\[img\](.*?)\[\/img\]--\>/, function (str, group) {
          formulaImg = group
        })
        this.currentRange.replace(/\<formula.*?\>(.*?)\<\/formula\>/, function (str, group) {
          formulaLatex = group
        })

        // 清除缓存
        sessionStorage.removeItem('formulaImg')

        // 获取当前选取文本对应的公式
        if(formulaImg){
          this.getFormulaLatex(formulaImg, (data) => {
            const code = data.code || ''
            sessionStorage.setItem('formulaLatex', code)
            this.isShowFormula = true
          })
        } else if (formulaLatex) {
          sessionStorage.setItem('formulaLatex', formulaLatex)
          this.isShowFormula = true
        }else {
          sessionStorage.removeItem('formulaLatex')
          this.isShowFormula = true
        }
      },

      // 开始生成公式
      buildFormula(type = 'img') {
        sessionStorage.removeItem('formulaImg')
        this.$refs.iframe.contentWindow.getFormula()
        this.getIFrameFormula((formulaImg, formulaLatex) => {

          // 插入latex公式时，需校验
          if (type == 'latex') {

            // 前端不支持渲染的符号
            const unSupportArray = [
              {
                reg: /[\u4e00-\u9fa5]/,
                name: '汉字'
              }, {
                // 。 ？ ！ ， 、 ； ： “ ” ‘ ' （ ） 《 》 〈 〉 【 】 『 』 「 」 ﹃ ﹄ 〔 〕 … — ～ ﹏ ￥
                reg: /\u3002|\uff1f|\uff01|\uff0c|\u3001|\uff1b|\uff1a|\u201c|\u201d|\u2018|\u2019|\uff08|\uff09|\u300a|\u300b|\u3008|\u3009|\u3010|\u3011|\u300e|\u300f|\u300c|\u300d|\ufe43|\ufe44|\u3014|\u3015|\u2026|\u2014|\uff5e|\ufe4f|\uffe5/,
                name: '中文符号'
              }, {
                reg: /displaydtype|placeholder|frac /,
                name: '不支持的符号'
              }
            ]

            const notAllow = unSupportArray.some(item => {
              if (item.reg.test(formulaLatex)) {
                console.log(item.reg.exec(formulaLatex))
                this.$message.warning('公式中包含' + item.name + '，仅支持以图片的形式插入')
                return true
              } else {
                return false
              }
            })

            if (notAllow) { return }
          }

          // 根据用户选择改变图片尺寸，默认50%
          const zoom = this.formulaPercent / 100
          fileUtils.loadImageByUrl(formulaImg).then(image => {
            const size = {
              width: (image.width) * zoom,
              height: (image.height) * zoom
            }
            const base64 = fileUtils.getImageBase64(image, size)
            const file = fileUtils.getBlobByBase64(base64)
            this.saveFormula(file, formulaLatex, type)
          })
        },() => {
          this.cancelFormula()
        })
      },

      // 获取公式图片的base64格式
      getIFrameFormula(success, cancel) {
        const formulaImg = sessionStorage.getItem('formulaImg')
        const formulaLatex = sessionStorage.getItem('formulaLatex')
        if(formulaImg === null){
          setTimeout(() => {
            this.getIFrameFormula(success, cancel)
          }, 100)
        }else if(formulaImg === ''){
          cancel()
        } else {
          success(formulaImg, formulaLatex)
        }
      },

      // 生成公式图片并填入编辑区域
      saveFormula(file, latex, type = 'img') {
        const formdata = new FormData(); //创建form对象
        formdata.append("file1", file, Date.now() + '.png');
        formdata.append("op", "Upload.questionPicture");
        formdata.append("loginKey", this.currentUser.loginKey);
        formdata.append("userId", this.currentUser.userId);
        axios.post(common.urls.server, formdata, {
          "Content-Type": "multipart/form-data"
        }).then(response => {
          const res = response.data
          const data = res.data
          if (res.status == 0) {
            if (data.list && data.list[0]) {
              const imgTag = data.list[0].imgTag
              const imgSrc = imgTag.match(/^\<\!--\[img\](.*?)\[\/img\]--\>$/)[1]

              // 存储图片对应的公式
              this.postFormulaLatex(imgTag, latex)

              // 根据类型，插入相应的标签
              const str = type == 'img' ? imgTag : `<formula src=${imgSrc}>${latex}</formula>`
              this.replaceToRange(str)
              this.isShowFormula = false
              this.$message.success('公式插入成功')
            } else {
              this.$message.warning('公式插入失败')
            }
          } else {
            this.$message({
              message: res.errorCode + "",
              type: "warning"
            });
          }
        });
      },

      cancelFormula() {
        this.isShowFormula = false
      },

      // 获取图片对应的公式并写入缓存
      getFormulaLatex(formulaImg, callback) {
        const self = this;
        common.request({
          op: "Upload.getFormula",
          param: {
            loginKey: self.currentUser.loginKey,
            userId: self.currentUser.userId,
            imgKey: formulaImg,
          },
          success(data) {
            console.log('获取图片公式')
            callback(data)
          },
          error(errorCode) {
            self.$message({
              message: "" + errorCode,
              type: "warning"
            })
          }
        }, false)
      },

      // 存储图片公式
      postFormulaLatex(img, formulaLatex) {
        const self = this;
        // 获取图片
        let formulaImg = ''
        img.replace(/\<\!--\[img\](.*?)\[\/img\]--\>/, function (str, group) {
          formulaImg = group
        })
        common.request({
          op: "Upload.setFormula",
          param: {
            loginKey: self.currentUser.loginKey,
            userId: self.currentUser.userId,
            imgKey: formulaImg,
            code: encodeURIComponent(formulaLatex),
          },
          success(data) {
            console.log('存储图片公式')
          },
          error(errorCode) {
            self.$message({
              message: "" + errorCode,
              type: "warning"
            })
          }
        }, false)
      },

      // 显示图片库弹窗
      showLibrary() {
        this.isShowLibrary = true
      },

      // 插入图片库中图片
      saveInsert(url) {
        const file = fileUtils.getBlobByBase64(url)
        const formdata = new FormData(); //创建form对象
        formdata.append("file1", file, Date.now() + '.jpg')
        formdata.append("op", "Upload.questionPicture");
        formdata.append("loginKey", this.currentUser.loginKey);
        formdata.append("userId", this.currentUser.userId);
        axios.post(common.urls.server, formdata, {
          "Content-Type": "multipart/form-data"
        }).then(response => {
          const res = response.data;
          if (res.status == 0) {
            let _resultList = res.data.list;
            if (_resultList && _resultList.length > 0) {
              let str = ''
              _resultList.forEach(element => {
                str += element.imgTag
              });
              this.replaceToRange(str)
            }
            this.isShowLibrary = false
          } else {
            this.$message({
              message: res.errorCode + "",
              type: "warning"
            });
          }
        });
      },

      // 设置鼠标位置
      setCursorPosition(elem, pos){
        if(elem.setSelectionRange) {
          elem.focus();
          elem.setSelectionRange(pos, pos);
        } else if (elem.createTextRange) {
          var range = elem.createTextRange();
          range.collapse(true);
          range.moveEnd('character', pos);
          range.moveStart('character', pos);
          range.select();
        }
      },

      // 获取选取区域
      getCurrentRange() {
        const elInput = this.$refs.textarea.$el.firstElementChild
        if (document.selection) {
          const sel = document.selection.createRange();
          this.currentRange = sel
        } else if (typeof elInput.selectionStart === 'number' && typeof elInput.selectionEnd === 'number') {
          const startPos = elInput.selectionStart,
            endPos = elInput.selectionEnd,
            tmpStr = this.content,
            addStr = tmpStr.substring(startPos, endPos)
          this.cursorPosition = startPos || null
          this.currentRange = addStr
        }
      },

      // 替换图片到选取区域
      replaceToRange(str) {
        let cursorPos = this.cursorPosition
        const tmpStr = this.content
        const elInput = this.$refs.textarea.$el.firstElementChild
        if(this.currentRange){
          const endPos = cursorPos + this.currentRange.length
          this.content = tmpStr.substring(0, cursorPos) + str + tmpStr.substring(endPos, tmpStr.length);
        }else {
          this.content = tmpStr.substring(0, cursorPos) + str + tmpStr.substring(cursorPos, tmpStr.length);
        }
        cursorPos += str.length;
        setTimeout(() => {
          this.setCursorPosition(elInput, cursorPos)
        })
        this.handleChange()
      },

      formatTooltip(val) {
        return '生成比例:' + val + '%'
      }
    },
    computed: {
      buttons() {
        const allButtons = [
          {
            tag: 'dot',
            icon: require('../../assets/images/editor-dot.png'),
            name: '文字加点',
          },{
            tag: 'line',
            icon: require('../../assets/images/editor-line.png'),
            name: '下划线(Ctrl+U)'
          },{
            tag: 'red',
            icon: require('../../assets/images/editor-red.png'),
            name: '文字标红(Ctrl+B)'
          },{
            tag: 'tcenter',
            icon: require('../../assets/images/editor-tcenter.png'),
            name: '文字居中'
          },{
            tag: 'image',
            icon: require('../../assets/images/editor-image.png'),
            name: '添加图片'
          },{
            tag: 'formula',
            icon: require('../../assets/images/editor-formula.png'),
            name: '插入数学公式'
          },{
            tag: 'library',
            icon: require('../../assets/images/editor-library.png'),
            name: '图片库'
          }
        ]
        return allButtons.filter(button => {
          return this.toolbar.includes(button.tag)
        })
      },
      ...mapGetters(["currentUser"])
    },
    watch: {
      value(newValue) {
        this.content = this.filterData(newValue + '')
      }
    },
    mounted () {
      this.content = this.filterData(this.value + '')
    },
    created() {

    }
  }
</script>

<style lang="scss">
  .app-editor {
    .app-editor-content {
      .el-textarea {
        .el-textarea__inner {
          border-top-left-radius: 0;
          border-top-right-radius: 0;
          border: 1px solid #DCDFE6;
          padding: 5px;
          color: #333;
          &:focus {
            border:1px solid #DCDFE6;
          }
          &:hover {
            border: 1px solid #DCDFE6;
          }
        }
      }
    }
  }

</style>
<style lang="scss" scoped>
  .app-editor {
    width: 100%;
    border-radius: 4px;
    box-sizing: border-box;
    overflow: hidden;
    .app-editor-header {
      display: flex;
      flex-wrap: wrap;
      width: 100%;
      padding: 0 10px;
      border: 1px solid #DCDFE6;
      border-bottom: none;
      box-sizing: border-box;
      background: #f1f1f1;
      .editor-btn {
        margin-right: 10px;
        cursor: pointer;
        width: 18px;
        height: 30px;
        line-height: 30px;
        margin-top: 0!important;
        img {
          width: 18px;
          height: 18px;
          vertical-align: middle;
        }
      }
    }
  }
  .library-wrapper {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    margin-top: -20px;
    height: 400px;
    overflow: auto;
    .library-item {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      border: 1px solid #ebeef5;
      width: 250px;
      height: 140px;
      margin: 10px;
      cursor: pointer;
      img {
        max-height: 55px;
      }
      .library-btn {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, .9);
        transition: all .5s ease-out;
        color: #409EFF;
        &:hover {
          opacity: 100;
          transition: all .5s ease-out;
        }
      }
    }
  }
  .formula-zoom {
    position: absolute;
    width: 100px;
    right: 45px;
    top: 180px;
  }
</style>
