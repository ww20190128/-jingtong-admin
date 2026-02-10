<template>
  <el-form
      label-position="left"
      label-width="120px"
      :model="editInfo"
      id="formula-container"
  >
    <!--start 插槽-->
    <slot name="start"></slot>
    <el-form-item label="题目ID:" v-if="info.id">
      <span v-text="info.id"></span>
    </el-form-item>

    <!--beforeType 插槽-->
    <slot name="beforeType"></slot>
    <el-form-item label="题目所属题型:">
      <el-select
          filterable
          v-if="isEdit"
          v-model="editInfo.type"
          placeholder="请选择题型"
      >
        <el-option
            v-for="item in selectItems.option_questionTypeList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
        ></el-option>
      </el-select>
      <span v-else>
        {{ info.typeInfo ? info.typeInfo.name : "" }}
        <el-tag
            align="center"
            :type="info.typeInfo && info.typeInfo.subjectiveType == 2 ? 'success' : 'primary'"
        >
          {{ info.typeInfo && info.typeInfo.subjective ? info.typeInfo.subjective : "" }}
        </el-tag>
      </span>
    </el-form-item>

    <!--beforeMaterial 插槽-->
    <slot name="beforeMaterial"></slot>

    <template v-if="info.materialInfo && info.materialInfo.id && typeof material == 'string'">
      <el-form-item label="材料:" >
        <app-editor
            v-show="isEdit"
            :value.sync="editMaterial"
        ></app-editor>
        <div v-if="!isEdit">
          <div class="pre-wrap" v-html="decodeTag(info.materialInfo.material, baseUrl, false)"></div>
        </div>
      </el-form-item>
    </template>

    <template v-else-if="info.materialInfo && info.materialInfo.id">
      <el-form-item
        v-for="(it, index) in material"
        :key="index"
        :label="'材料' + (index + 1) + ':'"
        v-show="isEdit || !editMaterialIndexes[index]"
      >
        <div class="material-item" v-show="isEdit">
          <app-editor
            v-show="isEdit"
            :value.sync="editMaterial[index]"
          ></app-editor>
          <div class="material-hide-btn">
            <el-switch
              v-model="editMaterialIndexes[index]"
              active-text="隐藏"
            >
            </el-switch>
          </div>
          <div class="material-op-btn">
            <el-button type="text" size="mini" class="red" @click="removeMaterial(index)" v-show="material.length > 1">删除</el-button>
            <el-button type="text" size="mini" @click="addMaterial" v-show="index == material.length - 1">新增</el-button>
          </div>
        </div>
        <div v-if="!isEdit">
          <div class="pre-wrap" v-html="decodeTag(it, baseUrl, false)"></div>
        </div>
      </el-form-item>
    </template>


    <!--beforeMatter 插槽-->
    <slot name="beforeMatter"></slot>
    <el-form-item label="题干:">
      <app-editor
          v-show="isEdit"
          :value.sync="editMatter"
          :maxImageSize="10"
      ></app-editor>
      <div v-if="!isEdit">
        <div class="pre-wrap" v-html="decodeTag(info.matter, baseUrl, false)"></div>
      </div>
    </el-form-item>

    <!--beforeSelection 插槽-->
    <slot name="beforeSelection"></slot>

    <!--单选题-->
    <single-question
        v-if="isSingleQuestion"
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></single-question>

    <!--多选题-->
    <multiple-question
        v-else-if="isMultipleQuestion"
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></multiple-question>

    <!--连线题-->
    <line-question
        v-else-if="isLineQuestion"
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></line-question>

    <!--填空题-->
    <fill-question
        v-else-if="isFillQuestion"
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></fill-question>

    <!--简答题-->
    <short-answer-question
        v-else-if="isShortAnswerQuestion"
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></short-answer-question>

    <!--主观题-->
    <subjective-question
        v-else-if="isSubjectiveQuestion"
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></subjective-question>

    <!--其他题型-->
    <default-question
        v-else
        :isEdit="isEdit"
        :baseUrl="baseUrl"
        :editInfo="editInfo"
        :info="info"
    ></default-question>

    <!--beforeAnalysis 插槽-->
    <slot name="beforeAnalysis"></slot>
    <el-form-item label="题目解析:">
      <el-radio-group v-if="isShowBookAnalysis" v-model="analysisType" style="margin-bottom: 10px;">
        <el-radio-button :label="1">{{ 'App(V' + (info.version || 0) + ')' }}</el-radio-button>
        <el-radio-button :label="2">{{ '图书(V' + (info.analyzeBookVersion || 0) + ')' }}</el-radio-button>
      </el-radio-group>
      <!--App解析-->
      <app-editor
          v-show="isEdit && analysisType == 1"
          :value.sync="editAnalysis"
      ></app-editor>
      <div v-if="!isEdit && analysisType == 1">
        <div class="pre-wrap" v-html="decodeTag(info.analyze, baseUrl, false)"></div>
      </div>
      <app-editor
          v-show="isEdit && analysisType == 2"
          :value.sync="editAnalysisBook"
      ></app-editor>
      <div v-if="!isEdit && analysisType == 2">
        <div class="pre-wrap" v-html="decodeTag(info.analyzeBook, baseUrl, false)"></div>
      </div>
    </el-form-item>

    <!--beforeAnalysisExtra 插槽-->
    <slot name="beforeAnalysisExtra"></slot>
    <el-form-item label="扩展解析:">
      <el-input
          v-if="isEdit"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          v-model="editInfo.analyzeExtra"
      ></el-input>
      <div v-else>
        <div class="pre-wrap" v-html="decodeTag(info.analyzeExtra, baseUrl, false)"></div>
      </div>
    </el-form-item>
    <el-form-item label="解析视频:" v-if="info.id">
      <div v-if="info.analyzeVideoInfo">
        <el-link :underline="false" @click="goVideoList(info.analyzeVideoId)">
          {{ info.analyzeVideoId || '' }}
          {{ info.analyzeVideoInfo.videoName || '' }}
        </el-link>
      </div>
    </el-form-item>

    <!--end 插槽-->
    <slot name="end"></slot>
  </el-form>
</template>

<script>
  import { mapGetters } from "vuex"
  import appEditor from "./AppEditor"
  import singleQuestion from "./question/SingleQuestion"
  import multipleQuestion from "./question/MultipleQuestion"
  import lineQuestion from "./question/LineQuestion"
  import fillQuestion from "./question/FillQuestion"
  import shortAnswerQuestion from "./question/ShortAnswerQuestion"
  import subjectiveQuestion from "./question/SubjectiveQuestion"
  import defaultQuestion from "./question/DefaultQuestion"

  export default {
    name: "app-question",
    props: [
      "isEdit",
      "isShowPicture",
      "isShowBookAnalysis",
      "info",
      "editInfo",
      "material",
      "matter",
      "analysis",
      "analysisBook"
    ],
    components: {
      appEditor,
      singleQuestion,
      multipleQuestion,
      lineQuestion,
      fillQuestion,
      shortAnswerQuestion,
      subjectiveQuestion,
      defaultQuestion,
    },
    data() {
      return {
        editMatter: '',
        editMaterial: '',
        editAnalysis: '',
        editAnalysisBook: '',
        editMaterialIndexes: [],
        analysisType: '',  // 解析类型
        subjectConfig: {
          2: '客观题',
          3: '主观题'
        },
        classifyConfig: {
          1: '单选题',
          2: '多选题',
          3: '主观题',
          4: '连线题',
          5: '填空题',
          6: '简答题'
        },
        isLoad: false
      }
    },

    methods: {
      checkQuestionInfo() {
        if (this.isShortAnswerQuestion) {
          if (!this.editInfo.answer.trim()) {
            this.$message.warning('请编辑题目答案')
            return false
          }

          let errorMessage = []
          let hasKeyword = false  // 至少有一个关键词
          const answer = this.editInfo.answer ? JSON.parse(this.editInfo.answer) : ''
          const illegalIndexes = {
            empty: [],
            oversize: [],  // 长度超过10
            word: [],  // 包含非文字或非数字
            repeat: [],  // 关键词与别词重复
          }
          answer.forEach((item, index) => {
            if (item.keywords && item.keywords.length) {

              // 关键词是否存在空(别词为空时会自动过滤)
              const hasEmpty = item.keywords.some(keyword => !keyword[0])

              // 关键词和别词是否超过10个字
              const hasIllegalLength = item.keywords.some(keyword => {
                return keyword.some(i => i.length > 10)
              })

              // 关键词和别词是否含有除中文、字母和数字之外的符号
              const hasIllegalWord = item.keywords.some(keyword => {
                return keyword.some(i => /[^A-Za-z0-9\u4e00-\u9fa5]/.test(i))
              })

              // 关键词与别词不能相同
              const hasRepeat = item.keywords.some(keyword => {
                const set = new Set(keyword)
                return set.size != keyword.length
              })

              // 记录错误的答案索引
              if (hasEmpty) {
                illegalIndexes.empty.push(index + 1)
              }
              if (hasIllegalLength) {
                illegalIndexes.oversize.push(index + 1)
              }
              if (hasIllegalWord) {
                illegalIndexes.word.push(index + 1)
              }
              if (hasRepeat) {
                illegalIndexes.repeat.push(index + 1)
              }

              // 答案中有关键词
              hasKeyword = true
            }
          })

          // 根据索引添加错误信息
          if (illegalIndexes.empty.length) {
            errorMessage.push('关键词和别词不能为空，请检查答案' + illegalIndexes.empty.join('、'))
          }
          if (illegalIndexes.oversize.length) {
            errorMessage.push('关键词和别词不能超过10个字，请检查答案' + illegalIndexes.oversize.join('、'))
          }
          if (illegalIndexes.word.length) {
            errorMessage.push('关键词和别词只能包含文字或数字，请检查答案' + illegalIndexes.word.join('、'))
          }
          if (illegalIndexes.repeat.length) {
            errorMessage.push('别词、关键词不能一样，请检查答案' + illegalIndexes.repeat.join('、'))
          }
          if (!hasKeyword) {
            errorMessage.push('请标注至少一个关键词')
          }

          if (errorMessage.length) {
            const h = this.$createElement
            const message = []
            errorMessage.forEach(item => {
              message.push(h('p', { style: 'margin-bottom: 10px' }, item))
            })
            this.$alert('', '答案格式不正确', {
              message: h('p', null, message),
              confirmButtonText: '确定',
              customClass: 'errorAlert'
            }).catch(res => {});
            return false
          }
        }
        return true
      },

      updateQuestionInfo() {
        this.isLoad = true
        this.analysisType = 1
        setTimeout(() => {
          this.isLoad = false
          this.updateMaterialIndexes()
        })
      },

      updateMaterialIndexes() {
        if (typeof this.material == 'string') { return [] }
        const result = new Array(this.material.length).fill(false)
        this.editInfo.hideMaterialIndex.forEach(it => {
          result[it - 1] = true
        })
        this.editMaterialIndexes = result
      },

      goVideoList(id) {
        this.$router.push({
          path: '/video/video/list',
          query: {
            ids: id
          }
        })
      },

      addMaterial() {
        this.editMaterial.push('')
      },

      removeMaterial(index) {
        this.editMaterial.splice(index, 1)
      }
    },

    computed: {
      ...mapGetters(["selectItems"]),

      // 基础图片url
      baseUrl() {
        return this.isShowPicture ? this.info.imgUrlBase : ''
      },

      // 类型信息
      typeInfo() {
        const typeId = this.editInfo.type
        const options = this.selectItems.option_questionTypeList || []
        const result = options.filter(item => item.id == typeId)
        return result[0] || {}
      },

      // 单选题
      isSingleQuestion() {
        const typeInfo = this.typeInfo
        const subject = typeInfo.subjectiveType || ''
        const classify = typeInfo.classifyType || ''
        const includeIds = [1]

        // 客观题下面的单选题
        return !this.isLoad && subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 多选题
      isMultipleQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ''
        const classify = typeInfo.classifyType || ''
        const includeIds = [2]

        // 客观题下面的多选题
        return !this.isLoad && subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 填空题
      isFillQuestion() {
        const typeInfo = this.typeInfo
        const subject = typeInfo.subjectiveType || ''
        const classify = typeInfo.classifyType || ''
        const includeIds = [5]

        // 客观题下面的填空题
        return !this.isLoad && subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 连线题
      isLineQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ''
        const classify = typeInfo.classifyType || ''
        const includeIds = [4]

        // 客观题下面的连线题
        return !this.isLoad && subject == 2 && includeIds.includes(parseInt(classify))
      },

      // 简答填空题
      isShortAnswerQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ''
        const classify = typeInfo.classifyType || ''
        const includeIds = [6]

        // 主观题下面的简答题
        return !this.isLoad && subject == 3 && includeIds.includes(parseInt(classify))
      },


      // 主观题
      isSubjectiveQuestion() {
        const typeInfo = this.typeInfo || {}
        const subject = typeInfo.subjectiveType || ''

        return !this.isLoad && subject == 3
      },
    },

    watch: {
      material(newValue) {
        this.editMaterial = newValue
      },

      editMaterial(newValue) {
        this.$emit('update:material', newValue)
      },

      editMaterialIndexes(newValue) {
        this.editInfo.hideMaterialIndex = newValue.reduce((result, current, index) => {
          if (current) {
            result.push(index + 1)
          }
          return result
        }, [])
      },

      matter(newValue) {
        this.editMatter = newValue
      },

      editMatter(newValue) {
        this.$emit('update:matter', newValue)
      },

      analysis(newValue) {
        this.editAnalysis = newValue
      },

      editAnalysis(newValue) {
        this.$emit('update:analysis', newValue)
      },

      analysisBook(newValue) {
        this.editAnalysisBook = newValue
      },

      editAnalysisBook(newValue) {
        this.$emit('update:analysisBook', newValue)
      },

      'info.id': {
        handler: function() {
          this.updateQuestionInfo()
        }
      },

      isEdit() {
        this.updateMaterialIndexes()
      },
    },

    updated() {
      this.$nextTick(function() {
        this.mathJax.MathQueue('formula-container')
      })
    },

    activated() {

    },

    mounted() {
    },
  }
</script>

<style lang="scss" scoped>
  /deep/ .selections-wrapper {
    .selection-item {
      display: flex;
      align-items: center;
      margin-bottom: 5px;
      .selection-key {
        width: 50px;
        margin-right: 10px;
      }
      .selection-value {
        width: 80%;
      }
    }
    i {
      cursor: pointer;
      margin-left: 10px;
    }
  }
  .pre-wrap,
  /deep/ .pre-wrap {
    white-space: pre-wrap;
  }

  .material-item {
    position: relative;
    display: flex;
    align-items: flex-end;
    .material-hide-btn {
      position: absolute;
      left: -120px;
      top: 36px;
      /deep/ * {
        font-weight: 400;
      }
    }
    .material-op-btn {
      flex: 0 0 85px;
      padding-left: 5px;
      .el-button {
        margin-left: 5px;
      }
    }
  }

</style>
