import Mock from 'mockjs'

const data = Mock.mock({
  "data|1-20": [], // 随机生成1-20条
  "boolean": '@boolean', // 布尔值
  'natural': '@natural(1, 100)', // 自然数
  'integer': '@integer(-100, 100)', // 整数
  'float': '@float(1, 10, 1, 3)', // 浮点数
  'character': '@character("number")', // 字符，参数为字符池, 可选
  'string': '@string', // 字符串
  'range': '@range(1,10,2)', // 整型数组
  'date': '@date', // 日期字符串
  'time': '@time', // 时间字符串
  'datetime': '@datetime', // 日期和时间字符串
  'now': '@now', // 当前日期和时间字符串
  'image': '@image', // 图片地址
  'dataImage': '@dataImage', // Base64图片编码
  'color': '@color', // 颜色，格式为#RRGGBB
  'hex': '@hex', // 颜色，格式为#RRGGBB
  'rgb': '@rgb', // 颜色，格式为rgb(r, g, b)
  'rgba': '@rgba', // 颜色，格式为rgba(r, g, b, a)
  'hsl': '@hsl', // 颜色，格式为hsl(h, s, l)
  'paragraph': '@paragraph', // 英文段落
  'cparagraph': '@cparagraph', // 中文段落
  'sentence': '@sentence', // 英文句子
  'csentence': '@csentence', // 中文句子
  'word': '@word', // 英语单词
  'cword': '@cword', // 一个汉字
  'title': '@title', // 英文标题
  'ctitle': '@ctitle', // 中文标题
  'name': '@name', // 英文姓名
  'cname': '@cname', // 中文姓名
  'url': '@url(http)', // URL
  'ip': '@ip', //IP
  'region': '@region', // 中国大区
  'province': '@province', // 省份、直辖市、自治区、特别行政区
  'city': '@city', // 市
  'county': '@county', // 县
  'zip': '@zip', // 邮政编码
  'guid': '@guid', // GUID
  'id': '@id', // 18位身份证
  'increment': '@increment', // 生成一个全局的自增整数
})

export default Mock;