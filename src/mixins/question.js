// 题库系统 mixins，单个功能在多个页面使用
const jsDiff = require('diff')

// 文本比对
export const diffMix = {
  methods: {
    // 替换标签, 方便正则匹配到图片结束位置，防止标签比对时错乱
    replaceTag(text, revert = false, tag = ['hr', 'br', 'img', 'table']) {
      const regHr = revert ? new RegExp("₰₰", "g") : new RegExp("(\<hr\/?>)", "g")
      const regBr = revert ? new RegExp("₯₯", "g") : new RegExp("(\<br\/?>)", "g")
      const regImg = revert ? new RegExp("↞(.*?)↠", "g") : new RegExp("\<img(.*?)\>", "g")
      const regTable = revert ? new RegExp("↤([\\s\\S]*?)↦", "g") : new RegExp("\<table([\\s\\S]*?)\<\/table\>", "g")
      let result = text

      if (tag.includes('hr')) {
        result = result.replace(regHr, function (str, group) {
          return revert ? "<hr/>" : "₰₰"
        })
      }
      if (tag.includes('br')) {
        result = result.replace(regBr, function (str, group) {
          return revert ? "<br/>" : "₯₯"
        })
      }
      if (tag.includes('img')) {
        result = result.replace(regImg, function (str, group) {
          return revert ? "<img" + group + ">" : "↞" + group + "↠"
        })
      }
      if (tag.includes('table')) {
        result = result.replace(regTable, function (str, group) {
          return revert ? "<table" + group + "</table>" : "↤" + group + "↦"
        })
      }

      return result
    },
    //比对文本
    handleText(oldText, newText) {
      const diff = jsDiff.diffChars(oldText, newText);
      let newResult = '';
      let oldResult = '';
      diff.forEach(item => {
        if (item.added) {
          newResult += '<span class="text-add">' + item.value + '</span>'
        } else if (item.removed) {
          oldResult += '<span class="text-remove">' + item.value + '</span>'
        } else {
          newResult += item.value
          oldResult += item.value
        }
      })

      return [oldResult, newResult]
    },
    // 处理比对后的图片
    handleImg(text, type = 'add') {
      const self = this
      const textClass = 'text-' + type
      const regText = "\<span class=\"" + textClass + "\"\>(.*?)\<\/span\>"
      const regTag = new RegExp("(\<span class=\"" + textClass + "\"\>)↠", "g")
      const regTag2 = new RegExp("↞(\<\/span\>)", "g")
      const regClass = new RegExp(regText, "g")
      const regLeft = new RegExp("(\<span class=\"" + textClass + "\"\>)", "g")
      const regRight = new RegExp("(\<\/span\>)", "g")
      const regImg = new RegExp("↞(.*?)↠", "g")
      const regSrc = new RegExp("src=[\',\"](.*?)[\',\"]", "g")
      return text.replace(regTag, function (str, group) {
        return '↠' + group
      }).replace(regTag2, function (str, group) {
        return group + '↞'
      }).replace(regImg, function (img) {
        let isChange = false
        let left = ''
        let right = ''
        let currentSrc = ''

        // 获取对比后图片的src
        img.replace(regSrc, function (str) {
          currentSrc = str
          return str
        })
        // 去掉差异标记
        let result = img.replace(regClass, function (str, group) {
          return group
        })

        // 获取并比较原始图片
        result = result.replace(regSrc, function (str) {
          if (str != currentSrc) {
            isChange = true
          }
          return str
        })
        // 处理标签中未成对的标记
        result = result.replace(regLeft, function (str, group) {
          left = group
          return ''
        }).replace(regRight, function (str, group) {
          right = group
          return ''
        })

        result = self.replaceTag(result, true, ['img'])
        result = isChange ? '<div class="tag-' + type + '">' + result + '</div>' : result
        return (left || '') + result + (right || '')
      })
    },
    // 图片解码
    decodeImg(html, imgUrlBase) {
      if (imgUrlBase) {
        let str = html.replace(/\</g, "&lt;").replace(/\>/g, "&gt;")
        str = str.replace(/&lt;\!--\[img\](.*?)\[\/img\]--&gt;/g, function (str, group) {
          let fileName = group.split('.')[0];
          // 图片的存储地址
          let subFolder =
            (fileName.substr(0, 1).charCodeAt() +
              fileName.substr(1, 1).charCodeAt()) %
            8;

          // 图片的url
          let url = imgUrlBase + subFolder + "/" + group;
          return "<img src='" + url + "'/>"
        });
        return str
      }
      return html
    },
  }
}
