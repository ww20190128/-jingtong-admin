import checkUtils from '../../../src/utils/check'
import filterUtils from '../../../src/utils/filters'
import performanceUtils from '../../../src/utils/performance'
import fileUtils from '../../../src/utils/file'
import commonUtils from '../../../src/utils/common'

describe('utils', () => {
  describe('test check utils', () => {
    test('isPhone function returns correctly', () => {
      expect(checkUtils.isPhone(13657268396)).toBeTruthy()
      expect(checkUtils.isPhone(18901827883)).toBeTruthy()
      expect(checkUtils.isPhone(11111111111)).toBeFalsy()
      expect(checkUtils.isPhone(1365726839)).toBeFalsy()
      expect(checkUtils.isPhone(false)).toBeFalsy()
      expect(checkUtils.isPhone(true)).toBeFalsy()
    })

    test('isUrl function returns correctly', () => {
      expect(checkUtils.isUrl('http://localhost:8080/#/position/notice/list')).toBeTruthy()
      expect(checkUtils.isUrl('https://github.com/tc39/proposal-class-fields')).toBeTruthy()
      expect(checkUtils.isUrl('file://Users/fan/Desktop/public-admin-vue/package.json')).toBeFalsy()
      expect(checkUtils.isUrl(123)).toBeFalsy()
    })

    test('isEmail function returns correctly', () => {
      expect(checkUtils.isEmail('shifan@gmail.com')).toBeTruthy()
      expect(checkUtils.isEmail('qys@163.com')).toBeTruthy()
      expect(checkUtils.isEmail('shifan@163com')).toBeFalsy()
      expect(checkUtils.isEmail('@shifan.com')).toBeFalsy()
      expect(checkUtils.isEmail('qys163.com')).toBeFalsy()
    })
  })

  describe('test filter utils', () => {
    test('formatDate function returns correctly', () => {
      expect(filterUtils.formatDate(1650779785489)).toBe('2022-04-24')
      expect(filterUtils.formatDate(1650779785489, '/')).toBe('2022/04/24')
      expect(filterUtils.formatDate(800000000000)).toBe('1995-05-09')
      expect(filterUtils.formatDate(0)).toBe('')
      expect(filterUtils.formatDate(NaN)).toBe('')
      expect(filterUtils.formatDate(undefined)).toBe('')
      expect(filterUtils.formatDate('null')).toBe('')
    })

    test('formatTime function returns correctly', () => {
      expect(filterUtils.formatTime(1650780250291)).toBe('2022-04-24 14:04:10')
      expect(filterUtils.formatTime(800000000000)).toBe('1995-05-09 14:13:20')
      expect(filterUtils.formatTime(800000000000, 'second')).toBe('1995-05-09 14:13:20')
      expect(filterUtils.formatTime(800000000000, 'minute')).toBe('1995-05-09 14:13')
      expect(filterUtils.formatTime(0)).toBe('')
      expect(filterUtils.formatTime(NaN)).toBe('')
      expect(filterUtils.formatTime(undefined)).toBe('')
      expect(filterUtils.formatTime('null')).toBe('')
    })

    test('formatClock function returns correctly', () => {
      expect(filterUtils.formatClock(1650780250291)).toBe('14:04:10')
      expect(filterUtils.formatClock(800000000000)).toBe('14:13:20')
      expect(filterUtils.formatClock(1650780250291, 'second')).toBe('14:04:10')
      expect(filterUtils.formatClock(1650780250291, 'minute')).toBe('14:04')
      expect(filterUtils.formatClock(0)).toBe('')
      expect(filterUtils.formatClock(NaN)).toBe('')
      expect(filterUtils.formatClock(undefined)).toBe('')
      expect(filterUtils.formatClock('null')).toBe('')
    })

    test('formatLength function returns correctly', () => {
      expect(filterUtils.formatLength(100)).toBe('00:01:40')
      expect(filterUtils.formatLength(30000)).toBe('08:20:00')
      expect(filterUtils.formatLength(1000000)).toBe('277:46:40')
      expect(filterUtils.formatLength(0)).toBe('')
      expect(filterUtils.formatLength(NaN)).toBe('')
      expect(filterUtils.formatLength(undefined)).toBe('')
      expect(filterUtils.formatLength('null')).toBe('')
    })

    test('formatSecond function returns correctly', () => {
      expect(filterUtils.formatSecond(100)).toBe('1分40秒')
      expect(filterUtils.formatSecond(30000)).toBe('8小时20分0秒')
      expect(filterUtils.formatSecond(1000000)).toBe('277小时46分40秒')
      expect(filterUtils.formatSecond(0)).toBe('')
      expect(filterUtils.formatSecond(NaN)).toBe('')
      expect(filterUtils.formatSecond(undefined)).toBe('')
      expect(filterUtils.formatSecond('null')).toBe('')
    })

    test('percent function returns correctly', () => {
      expect(filterUtils.percent(1)).toBe('100.00%')
      expect(filterUtils.percent(0)).toBe('0.00%')
      expect(filterUtils.percent(0.9837475)).toBe('98.37%')
      expect(filterUtils.percent(0.62789)).toBe('62.79%')
      expect(filterUtils.percent(undefined)).toBe('0.00%')
    })

    test('formatNumber function returns correctly', () => {
      expect(filterUtils.formatNumber(92.783495)).toBe(92.78)
      expect(filterUtils.formatNumber(3.1)).toBe(3.1)
      expect(filterUtils.formatNumber(65.998)).toBe(66)
      expect(filterUtils.formatNumber(0)).toBe(0)
      expect(filterUtils.formatNumber(undefined)).toBe(undefined)
    })
  })

  describe('test performance utils', () => {
    test('debounce function works', () => {
      const mockFn = jest.fn()
      const debounce = performanceUtils.debounce(mockFn, 1000)
      jest.useFakeTimers()

      debounce('first')
      jest.runAllTimers()
      expect(mockFn).toBeCalled()
      expect(mockFn).toBeCalledWith('first')
      expect(mockFn).toHaveBeenCalledTimes(1)

      debounce('second')
      debounce('third')
      jest.runAllTimers()
      expect(mockFn).toBeCalledWith('third')
      expect(mockFn).toHaveBeenCalledTimes(2)
    })

    test('throttle function works', () => {
      const mockFn = jest.fn()
      const throttle = performanceUtils.throttle(mockFn, 1000)
      jest.useFakeTimers('modern')

      throttle('first')
      jest.runAllTimers()
      expect(mockFn).toBeCalled()
      expect(mockFn).toBeCalledWith('first')
      expect(mockFn).toHaveBeenCalledTimes(1)

      jest.advanceTimersByTime(1200)
      throttle('second')
      throttle('third')
      jest.runAllTimers()
      expect(mockFn).toBeCalledWith('second')
      expect(mockFn).toHaveBeenCalledTimes(2)
    })
  })

  describe('test file utils', () => {
    test('getBlobByUrl function works', async () => {
      const result = await fileUtils.getBlobByUrl('http://cdn-test.17kjs.com/questions/0/a75b72a4e94acc90cca69899f3580fe0.jpg')
      expect(result).toBeInstanceOf(Blob)
    })

    test('getBlobByBase64 function works', async () => {
      const result = await fileUtils.getBlobByBase64('data:image/jpeg;base64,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')
      expect(result).toBeInstanceOf(Blob)
    })

    test('readFileByBlob function works', async () => {
      const blob = await fileUtils.getBlobByUrl('http://cdn-test.17kjs.com/file/helpCenter/package/a301b83575d2ea2abd045125cb62763e.zip')
      const result = await fileUtils.readFileByBlob(blob)
      expect(result).toBeInstanceOf(FileReader)
    })

    test('loadImageByUrl function works', async () => {
      const result = await fileUtils.loadImageByUrl('http://cdn-test.17kjs.com/questions/0/a75b72a4e94acc90cca69899f3580fe0.jpg')
      expect(result).toBeInstanceOf(HTMLImageElement)
      expect(result.width).toBe(176)
      expect(result.height).toBe(49)
    })

    test('getImageBase64 function works', async () => {
      const image = await fileUtils.loadImageByUrl('http://cdn-test.17kjs.com/questions/0/a75b72a4e94acc90cca69899f3580fe0.jpg')
      const result = await fileUtils.getImageBase64(image, {
        width: image.width,
        height: image.height
      })
      expect(result).toEqual(expect.stringMatching(/^data:image\/png/))
    })

    test('getImageByBlob function works', async () => {
      const blob = await fileUtils.getBlobByUrl('http://cdn-test.17kjs.com/questions/0/a75b72a4e94acc90cca69899f3580fe0.jpg')
      const result = await fileUtils.getImageByBlob(blob)
      expect(result).toBeInstanceOf(HTMLImageElement)
    })
  })

  describe('test common utils', () => {
    test('paramToStr function works', () => {
      expect(commonUtils.paramToStr({}, true)).toBe('')
      expect(commonUtils.paramToStr({ collectionType: '', doUser: '', ids: '', name: '', page: 1, remark: '', size: 20 }, true)).toBe('page=1&size=20')
      expect(commonUtils.paramToStr({ userId: 331, loginKey: 'MzMxLVVDNWYxZjkyOGRjNzUyYQ==.43b2b48129171e7616509830556268008f', isRead: 0, pageLimit: 3 })).toBe('userId=331&loginKey=MzMxLVVDNWYxZjkyOGRjNzUyYQ==.43b2b48129171e7616509830556268008f&isRead=0&pageLimit=3')
      expect(commonUtils.paramToStr({ page: 1, size: 20, ids: '1', name: '测试', remark: '?23456rertY?$56=-40596)$(%^&_', doUser: 1, collectionType: '1' }, true)).toBe('page=1&size=20&ids=1&name=%E6%B5%8B%E8%AF%95&remark=%3F23456rertY%3F%2456%3D-40596)%24(%25%5E%26_&doUser=1&collectionType=1')
    })

    test('filterEmptyParam function works', () => {
      expect(commonUtils.filterEmptyParam({})).toEqual({})
      expect(commonUtils.filterEmptyParam({ collectionType: null, doUser: '', ids: [], name: undefined, page: 1, remark: '', size: 20 })).toEqual({ page: 1, size: 20 })
      expect(commonUtils.filterEmptyParam({ collectionType: 1, ids: [1, 2], name: '', page: 1, remark: '', size: 20 })).toEqual({ collectionType: 1, ids: [1, 2], page: 1, size: 20 })
    })
  })
})

