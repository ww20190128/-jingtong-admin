import { mount, shallowMount, config, createLocalVue } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Vuex from 'vuex'
import FileUpload2 from '../../../src/components/common/FileUpload2'

const localVue = createLocalVue()

// 添加插件和过滤器
localVue.use(ElementUI)
localVue.use(Vuex)

config.stubs.transition = false

describe('FileUpload2.vue', () => {
  describe('test render', () => {
    const wrapper = mount(FileUpload2, {
      localVue,
      propsData: {
        value: ''
      }
    })

    test('render DOM', () => {
      expect(wrapper.is(FileUpload2)).toBe(true)
    })

    afterEach(() => {
      wrapper.destroy()
    })
  })

  describe('test prop', () => {
    const wrapper = shallowMount(FileUpload2, {
      localVue,
      propsData: {
        fileList: []
      },
    })

    const { fileList, accept, multiple, preview, maxSize, limit } = wrapper.vm.$options.props

    test('fileList is type of array', () => {
      expect(fileList.type).toBe(Array)
    })

    test('fileList is not required', () => {
      expect(fileList.required).toBeFalsy()
      expect(fileList.default).toBeDefined()
    })

    test('accept is type of string', () => {
      expect(accept.type).toBe(String)
    })

    test('accept is not required', () => {
      expect(accept.required).toBeFalsy()
      expect(accept.default).toBeDefined()
    })

    test('multiple is type of boolean', () => {
      expect(multiple.type).toBe(Boolean)
    })

    test('multiple is not required', () => {
      expect(multiple.required).toBeFalsy()
      expect(multiple.default).toBeDefined()
    })

    test('preview is type of boolean', () => {
      expect(preview.type).toBe(Boolean)
    })

    test('preview is not required', () => {
      expect(preview.required).toBeFalsy()
      expect(preview.default).toBeDefined()
    })

    test('maxSize is type of number', () => {
      expect(maxSize.type).toBe(Number)
    })

    test('maxSize is not required', () => {
      expect(maxSize.required).toBeFalsy()
      expect(maxSize.default).toBeDefined()
    })

    test('limit is type of boolean', () => {
      expect(limit.type).toBe(Number)
    })

    test('limit is not required', () => {
      expect(limit.required).toBeFalsy()
      expect(limit.default).toBeDefined()
    })

    afterAll(() => {
      wrapper.destroy()
    })
  })
})
