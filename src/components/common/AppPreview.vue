<template>
  <div class="app-preview">
    <div class="preview-tips">
      <el-tooltip
          class="item"
          effect="dark"
          content="此为模拟效果，并非APP真实页面，仅供预览题目数据、公式、图片是否完整，实际效果以APP端显示为准！"
          placement="top-start"
      >
        <div class="tips"><i class="el-icon-info"></i>预览说明</div>
      </el-tooltip>
    </div>
    <div class="preview-info">
      <!--材料-->
      <material-layer
          v-if="isMaterialQuestion"
          :hideIndexes="editInfo.hideMaterialIndex"
          :material="material"
          :baseUrl="baseUrl"
          :height="materialHeight"
          :changeHeight="changeMaterialHeight"
      ></material-layer>

      <div
          class="preview-inner"
          :style="{
          height: isMaterialQuestion ? 437 - materialHeight + 'px' : '437px',
        }"
      >
        <!--题型+题干-->
        <div class="item matter-wrapper">
          <span class="green" v-if="editInfo.type">({{ typeInfo.name }})</span>
          <span class="pre-wrap" v-html="decodeTag(previewMatter, baseUrl, false)"></span>
          <span class="pre-image" v-html="decodeTag(previewMatterImage, baseUrl, false)"></span>
        </div>

        <!--选择题-答案+选项-->
        <single-and-multiple-question
            v-if="isSingleQuestion || isMultipleQuestion"
            :info="editInfo"
            :baseUrl="baseUrl"
            :isMultipleQuestion="isMultipleQuestion"
        ></single-and-multiple-question>

        <!--填空题（客观）-答案+选项-->
        <fill-question
            v-else-if="isFillQuestion"
            :info="editInfo"
            :baseUrl="baseUrl"
        ></fill-question>

        <!--连线题-->
        <line-question
            v-else-if="isLineQuestion"
            :info="editInfo"
            :baseUrl="baseUrl"
        ></line-question>

        <!--简答题-->
        <short-answer-question
            v-else-if="isShortAnswerQuestion"
            :info="editInfo"
            :baseUrl="baseUrl"
        ></short-answer-question>

        <!--主观题-->
        <subjective-question
            v-else-if="isSubjectiveQuestion"
            :info="editInfo"
            :baseUrl="baseUrl"
        ></subjective-question>

        <!--解析-->
        <div class="box">
          <div class="inner">
            <div class="name">解析</div>
            <div
                class="value pre-wrap"
                v-if="analyze"
                v-html="decodeTag(analyze, baseUrl, false)"
            ></div>
            <div class="value" v-else>暂无解析</div>
          </div>
        </div>

        

        <!--知识点和来源-->
        <div class="box">
          <div class="inner">
            <div class="name">考点</div>
            <div class="value" v-if="knowledgeName">{{ knowledgeName }}</div>
            <div class="value" v-else>暂无考点</div>
          </div>
          <!--接口不返回此字段，隐藏-->
          <div class="inner" v-if="false">
            <div class="name">来源</div>
            <div
                class="value"
                v-for="(source, index) in sourceList"
                :key="index"
            >
              {{ source }}
            </div>
            <div v-if="!info.source">模拟题</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import materialLayer from "./preview/MaterialLayer"
  import singleAndMultipleQuestion from "./preview/SingleAndMultipleQuestion"
  import fillQuestion from "./preview/FillQuestion"
  import lineQuestion from "./preview/LineQuestion"
  import shortAnswerQuestion from "./preview/ShortAnswerQuestion"
  import subjectiveQuestion from "./preview/SubjectiveQuestion"
  import { mapGetters } from "vuex"

  export default {
    name: "app-preview",
    props: ["info", "editInfo", "material", "matter", "analyze", "analyzeAI", "type"],
    components: {
      materialLayer,
      singleAndMultipleQuestion,
      fillQuestion,
      lineQuestion,
      shortAnswerQuestion,
      subjectiveQuestion,
    },
    data() {
      return {
        materialHeight: 120,
        previewMatterImage: '',  // 题干分离出来的图片文本
      }
    },

    methods: {
      changeMaterialHeight() {
        this.materialHeight = this.materialHeight == 120 ? 300 : 120
      },
    },

    computed: {
      ...mapGetters(["selectItems"]),

      previewMatter() {
        let result = this.matter
        const images = []
        // 处理简答题题干，将题干中图片分离出来
        if (this.isShortAnswerQuestion) {
          result = result.replace(/\<\!--\[img\](.*?)\[\/img\]--\>/g, function (str) {
            images.push(str)
            return ''
          })
        }
        this.previewMatterImage = images.join('')
        return result
      },

      // 获取题型名称
      typeInfo() {
        const options = this.selectItems.option_questionTypeList || []
        for (let index = 0; index < options.length; index++) {
          const element = options[index]
          if (element.id == this.editInfo.type) {
            return element
          }
        }
        return {}
      },

      // 获取知识点名称
      knowledgeName() {
        const options = this.selectItems.option_knowledgeList || []
        for (let index = 0; index < options.length; index++) {
          const element = options[index]
          if (element.id == this.editInfo.knowledgeId) {
            return element.name
          }
        }
        return ""
      },

      // 来源列表
      sourceList() {
        const source = this.info && this.info.source ? this.info.source : ""
        const result = source.split(",") || []
        return result
      },

      // 材料题
      isMaterialQuestion() {
        return this.info.materialInfo && this.info.materialInfo.id
      },

      // 单选题
      isSingleQuestion() {
        const typeInfo = this.typeInfo
        const subject = typeInfo.subjectiveType || ""
        const classify = typeInfo.classifyType || ""
        const includeIds = [1]

        // 客观题下面的单选题
        return (subject == 2 && includeIds.includes(parseInt(classify))) || this.type == 'singleQuestion'
      },

      // 多选题
      isMultipleQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ""
        const classify = typeInfo.classifyType || ""
        const includeIds = [2]

        // 客观题下面的多选题
        return subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 填空题
      isFillQuestion() {
        const typeInfo = this.typeInfo
        const subject = typeInfo.subjectiveType || ""
        const classify = typeInfo.classifyType || ""
        const includeIds = [5]

        // 客观题下面的填空题
        return subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 连线题
      isLineQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ""
        const classify = typeInfo.classifyType || ""
        const includeIds = [4]

        // 客观题下面的连线题
        return subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 简答填空题
      isShortAnswerQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ""
        const classify = typeInfo.classifyType || ""
        const includeIds = [6]

        // 主观题下面的简答题
        return subject == 3 && includeIds.includes(parseInt(classify))
      },

      // 主观题
      isSubjectiveQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ""

        return subject == 3
      },

      // 图片基础url
      baseUrl() {
        return this.info.imgUrlBase
      },
    },

    updated() {
      this.$nextTick(function() {
        this.mathJax.MathQueue("app-preview")
      })
    },

    mounted() {

    },
  }
</script>

<style lang="scss" scoped>
  .app-preview {
    position: relative;
    width: 300px;
    height: 615px;
    background-image: url("../../assets/images/preview.png");
    .preview-tips {
      position: absolute;
      left: 25px;
      top: 58px;
      color: #333;
      .tips {
        font-size: 13px;
        font-weight: bold;
        display: flex;
        align-items: center;
        cursor: pointer;
      }
      .el-icon-info {
        margin-right: 5px;
        font-size: 16px;
      }
    }
    .preview-info {
      position: absolute;
      font-size: 13px;
      left: 26px;
      right: 24px;
      top: 82px;
      bottom: 86px;
      border-radius: 3px;
      line-height: 24px;
      width: 250px;
      box-sizing: border-box;
      padding: 8px;
      color: #666;
      word-wrap: break-word;
      overflow-x: hidden;
      overflow-y: hidden;
      background: #f6f7f8;

      .preview-inner {
        overflow-y: auto;
        overflow-x: hidden;
        &::-webkit-scrollbar {
          display: none; /*隐藏滚动条*/
        }
      }

      /deep/ {
        .item {
          margin-bottom: 25px;
          .value {
            text-indent: 10px;
          }
          .green {
            color: #4bcabd;
          }
        }
        .box {
          padding: 12px;
          border-radius: 5px;
          box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
          color: #8e8e8e;
          margin-bottom: 15px;
          background: #fff;
          .inner {
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #eaecef;
            &:last-child {
              border-bottom: none;
              margin-bottom: 0;
              padding-bottom: 0;
            }
            .name {
              position: relative;
              padding-left: 10px;
              font-weight: bold;
              color: #333;
              margin-bottom: 5px;
              &::before {
                position: absolute;
                content: "";
                left: 0;
                top: 50%;
                width: 3px;
                height: 14px;
                margin-top: -7px;
                border-radius: 10px;
                background: #70d5cb;
              }
            }
          }
        }
      }
    }

    .pre-wrap,
    /deep/ .pre-wrap {
      white-space: pre-wrap;
    }

    /deep/ img {
      vertical-align: middle!important;
    }

    .pre-image,
    /deep/ .pre-image {
      display: block;
      margin-top: 6px;
      img {
        display: block;
        margin-bottom: 6px;
        border-radius: 6px;
        max-height: 224px;
        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
</style>
